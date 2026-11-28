import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { moeda } from '../data/moeda'
import { composicao, contarPecas, temMacarico, totalDePecas, type SushiProduto } from '../data/sushi'
import { useCarrinho } from '../estado/carrinho'
import Protegido3D from '../components/Protegido3D'
import { suporta3D } from '../qualidade'
import MiniaturaSushi from './MiniaturaSushi'
import { CarregandoAqui } from '../carregamento/Carregando'
import { carregar } from '../carregamento/carregar'

// O 3D é carregado só quando alguém abre um sushi.
const CenaSushi3D = lazy(() => import('./CenaSushi3D'))

type Props = { sushi: SushiProduto; aoFechar: () => void }

export default function VitrineSushi({ sushi, aoFechar }: Props) {
  const janela = useRef<HTMLDialogElement>(null)
  const navegar = useNavigate()
  const { adicionarProduto } = useCarrinho()
  const [volta, setVolta] = useState(0) // muda para recriar a cena e ver de novo
  const [selado, setSelado] = useState(false)
  const [adicionado, setAdicionado] = useState(false)
  const [semTresD, setSemTresD] = useState(!suporta3D())
  // sem 3D não há maçarico para mostrar
  const fogo = temMacarico(sushi) && !semTresD

  useEffect(() => {
    const elemento = janela.current
    if (elemento && !elemento.open) elemento.showModal()
    const rolagem = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = rolagem
    }
  }, [])

  const aoMacaricar = useCallback((terminou: boolean) => setSelado(terminou), [])

  function repetir() {
    setSelado(false)
    setVolta((atual) => atual + 1)
  }

  return (
    <dialog ref={janela} className="vitrine" aria-labelledby="titulo-sushi" onClose={aoFechar}>
      <button type="button" className="fechar" aria-label="Fechar" onClick={aoFechar}>
        ×
      </button>

      <div className="vitrine-corpo vitrine-sushi">
        <div className="vitrine-palco">
          <div className="palco-sushi" role="img" aria-label={`${sushi.nome} em 3D: ${composicao(sushi)}`}>
            <Protegido3D reserva={<MiniaturaSushi sushi={sushi} />} aoMudar={setSemTresD}>
              <Suspense fallback={<CarregandoAqui texto="Preparando o sushi..." />}>
                <CenaSushi3D key={volta} sushi={sushi} aoMacaricar={aoMacaricar} />
              </Suspense>
            </Protegido3D>
          </div>
          {!semTresD && (
            <>
              <p className="dica">Arraste para girar</p>
              <button type="button" className="botao secundario separar" onClick={repetir}>
                {fogo ? 'Maçaricar de novo' : 'Montar de novo'}
              </button>
            </>
          )}
        </div>

        <div className="vitrine-texto">
          <p className="etiqueta">{sushi.destaque ?? 'Visualização em 3D'}</p>
          <h2 id="titulo-sushi">{sushi.nome}</h2>
          <p className="suave">{sushi.descricao}</p>
          {fogo && (
            <p className="fogo" role="status">
              {selado ? 'Selado na chama!' : 'O maçarico vai dourar o salmão.'}
            </p>
          )}
          <ul className="receita">
            {sushi.pecas.map((peca) => (
              <li key={peca.tipo} className="colocado">
                {composicao({ ...sushi, pecas: [peca] })}
              </li>
            ))}
          </ul>
          <p className="preco">
            {moeda(sushi.preco)} <small>{contarPecas(totalDePecas(sushi))}</small>
          </p>
          <div className="vitrine-acoes">
            <button
              type="button"
              className="botao"
              onClick={() =>
                carregar('Colocando na sacola...', {
                  duracao: 800,
                  aoTerminar: () => {
                    adicionarProduto(sushi.id)
                    navegar('/finalizar', { state: { semTela: true } })
                  },
                })
              }
            >
              Adicionar e finalizar
            </button>
            <button
              type="button"
              className="botao secundario"
              onClick={() =>
                carregar('Colocando na sacola...', {
                  duracao: 800,
                  aoTerminar: () => {
                    adicionarProduto(sushi.id)
                    setAdicionado(true)
                  },
                })
              }
            >
              Adicionar e continuar pedindo
            </button>
          </div>
          <p className="dica" role="status">
            {adicionado && (
              <>
                Adicionado ao carrinho! <Link to="/carrinho">Ver carrinho</Link>
              </>
            )}
          </p>
        </div>
      </div>
    </dialog>
  )
}
