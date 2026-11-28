import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { disponivel, etapas, limites, rotuloDoPreco } from '../data/cardapio'
import { precoDosExtras, semExtras } from '../data/adicionais'
import PainelDeExtras from './PainelDeExtras'
import type { Etapa } from '../data/tipos'
import { etapaPendente, ingredientesDe, precoDoBowl, type Selecao } from '../data/pedido'
import { useCarrinho } from '../estado/carrinho'
import PreviaBowl from './PreviaBowl'
import { carregar } from '../carregamento/carregar'
import { moeda } from '../data/moeda'

export default function Montador() {
  const { selecao, setSelecao, extras, setExtras, adicionar } = useCarrinho()
  const [adicionado, setAdicionado] = useState(false)
  // Enquanto a tampa fecha, guarda o que fazer depois.
  const [fechando, setFechando] = useState<'continuar' | 'finalizar' | null>(null)
  const navegar = useNavigate()

  // Dá tempo de ver a tampa fechar e depois libera um pote novo.
  // A limpeza também roda se a pessoa trocar de página no meio.
  useEffect(() => {
    if (!fechando) return
    const espera = setTimeout(() => {
      if (fechando === 'finalizar') navegar('/finalizar')
      else carregar('Colocando na sacola...')
      setFechando(null)
    }, 2600)
    return () => {
      clearTimeout(espera)
      setSelecao({ tamanho: ['tradicional'] })
      setExtras(semExtras())
    }
  }, [fechando, navegar, setSelecao, setExtras])

  function alternar(etapa: Etapa, id: string) {
    setAdicionado(false)
    setSelecao((atual) => {
      const marcados = atual[etapa.id] ?? []
      const { maximo } = limites(etapa, atual)
      if (marcados.includes(id)) {
        return aparar({ ...atual, [etapa.id]: marcados.filter((item) => item !== id) })
      }
      if (maximo === 1) return aparar({ ...atual, [etapa.id]: [id] })
      if (marcados.length >= maximo) return atual
      return aparar({ ...atual, [etapa.id]: [...marcados, id] })
    })
  }

  // Se uma escolha reduzir o limite de outra etapa, o que passou do limite sai.
  function aparar(nova: Selecao) {
    for (const etapa of etapas) {
      const { maximo } = limites(etapa, nova)
      const permitidos = (nova[etapa.id] ?? []).filter((id) => disponivel(etapa, id, nova))
      if ((nova[etapa.id]?.length ?? 0) > Math.min(maximo, permitidos.length)) {
        nova = { ...nova, [etapa.id]: permitidos.slice(0, maximo) }
      }
    }
    return nova
  }

  const escolhidos = ingredientesDe(selecao)
  const total = precoDoBowl(selecao) + precoDosExtras(extras)
  const pendente = etapaPendente(selecao)
  const completo = !pendente

  function adicionarAoCarrinho(depois: 'continuar' | 'finalizar') {
    adicionar(selecao, undefined, extras)
    setFechando(depois)
    setAdicionado(depois === 'continuar')
  }

  return (
    <section className="montador">
      <h1>Monte seu poke</h1>
      <div className="etapas">
        {etapas.map((etapa) => {
          const marcados = selecao[etapa.id] ?? []
          const { minimo, maximo } = limites(etapa, selecao)
          return (
            <fieldset key={etapa.id}>
              <legend>
                {etapa.titulo}{' '}
                <small>
                  {minimo === maximo ? `escolha ${maximo}` : `até ${maximo}`}
                  {minimo > 0 && ' · obrigatório'}
                </small>
              </legend>
              <div className="opcoes">
                {etapa.opcoes.map((opcao) => {
                  const ativo = marcados.includes(opcao.id)
                  const bloqueado =
                    !!fechando ||
                    !disponivel(etapa, opcao.id, selecao) ||
                    (!ativo && maximo > 1 && marcados.length >= maximo)
                  return (
                    <button
                      key={opcao.id}
                      type="button"
                      className="opcao"
                      aria-pressed={ativo}
                      disabled={bloqueado}
                      onClick={() => alternar(etapa, opcao.id)}
                    >
                      <span className="amostra" style={{ background: opcao.cor }} />
                      {opcao.nome}
                      <small>{rotuloDoPreco(etapa, opcao, selecao)}</small>
                    </button>
                  )
                })}
              </div>
            </fieldset>
          )
        })}
        <PainelDeExtras extras={extras} aoMudar={setExtras} bloqueado={!!fechando} />
      </div>

      <aside className="resumo">
        <PreviaBowl
          pedido={selecao}
          fechado={!!fechando}
          descricao={
            escolhidos.length
              ? `Bowl em 3D com ${escolhidos.map((item) => item.nome).join(', ')}`
              : 'Bowl em 3D vazio'
          }
        />
        <ul>
          {escolhidos.map((item) => (
            <li key={item.id}>{item.nome}</li>
          ))}
        </ul>
        <p className="total">
          Total <strong>{moeda(total)}</strong>
        </p>
        <div className="botoes-pedido">
          <button
            type="button"
            className="botao"
            disabled={!completo || !!fechando}
            onClick={() => adicionarAoCarrinho('finalizar')}
          >
            Adicionar e finalizar
          </button>
          <button
            type="button"
            className="botao secundario"
            disabled={!completo || !!fechando}
            onClick={() => adicionarAoCarrinho('continuar')}
          >
            Adicionar e continuar pedindo
          </button>
        </div>
        <p className="dica" role="status">
          {fechando === 'finalizar' ? (
            'Fechando seu poke e abrindo a finalização...'
          ) : adicionado ? (
            <>
              Poke adicionado! <Link to="/carrinho">Ver carrinho</Link>
            </>
          ) : (
            pendente && `Falta escolher: ${pendente.titulo.toLowerCase()}.`
          )}
        </p>
      </aside>
    </section>
  )
}
