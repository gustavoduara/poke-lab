import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import BowlApresentacao from '../components/BowlApresentacao'
import Capa from '../components/Capa'
import CartaoPoke from '../components/CartaoPoke'
import CartaoProduto from '../components/CartaoProduto'
import Sacola from '../components/Sacola'
import VitrinePoke from '../components/VitrinePoke'
import { etapas, precoAPartirDe } from '../data/cardapio'
import type { Produto } from '../data/catalogo'
import { moeda } from '../data/moeda'
import { ingredientesDe, totalDoCarrinho } from '../data/pedido'
import { categorias, produtoPorId } from '../data/produtos'
import { pokesProntos, type PokePronto } from '../data/prontos'
import { temPecas, type SushiProduto } from '../data/sushi'
import { useCarrinho } from '../estado/carrinho'
import CartaoSushi from '../sushi/CartaoSushi'
import VitrineSushi from '../sushi/VitrineSushi'
import { carregar } from '../carregamento/carregar'
import { loja } from '../loja'
import PedirDeNovo from '../vendas/PedirDeNovo'
// imagem tirada do próprio 3D da barca, na vitrine do sushi
import fotoDaBarca from '../assets/fotos/barca.webp'

const ID_DO_POKE = 'monte-seu-poke'

// Compara textos sem diferenciar maiúsculas nem acentos.
const simplificar = (texto: string) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export default function Inicio() {
  const [aberto, setAberto] = useState<PokePronto | null>(null)
  const [sushiAberto, setSushiAberto] = useState<SushiProduto | null>(null)
  const [busca, setBusca] = useState('')
  const [aviso, setAviso] = useState('')
  const { itens, setSelecao, adicionarProduto } = useCarrinho()
  const navegar = useNavigate()
  const unidades = itens.reduce((soma, item) => soma + item.quantidade, 0)

  function montarDoZero() {
    setSelecao({})
    navegar('/montar')
  }

  // O círculo enche enquanto o 3D do produto é baixado.
  function abrirPoke(poke: PokePronto) {
    carregar('Preparando seu poke...', {
      aguardar: import('../components/Bowl3D'),
      aoTerminar: () => setAberto(poke),
    })
  }

  function abrirSushi(sushi: SushiProduto) {
    carregar('Preparando o sushi...', {
      aguardar: import('../sushi/CenaSushi3D'),
      aoTerminar: () => setSushiAberto(sushi),
    })
  }

  function adicionar(produto: Produto) {
    carregar('Colocando na sacola...', {
      duracao: 500,
      aoTerminar: () => {
        adicionarProduto(produto.id)
        setAviso(`${produto.nome} foi para a sacola.`)
      },
    })
  }

  const termo = simplificar(busca.trim())
  const combina = (...textos: (string | undefined)[]) =>
    simplificar(textos.filter(Boolean).join(' ')).includes(termo)

  const pokes = pokesProntos.filter((poke) =>
    combina(loja.tituloDoPoke, poke.nome, ...ingredientesDe(poke.selecao).map((i) => i.nome)),
  )
  // Buscar um ingrediente também leva ao montador.
  const mostrarPoke =
    pokes.length > 0 ||
    combina(loja.tituloDoPoke, ...etapas.flatMap((etapa) => etapa.opcoes.map((opcao) => opcao.nome)))
  const barca = produtoPorId(loja.barca)
  const filtradas = categorias.map((categoria) => ({
    ...categoria,
    itens: categoria.itens.filter((p) => combina(categoria.nome, p.nome, p.descricao)),
  }))

  // A seção de poke (null) entra no meio do cardápio, na posição que a loja escolher.
  const secoes = [
    ...filtradas.slice(0, loja.posicaoDoPoke),
    null,
    ...filtradas.slice(loja.posicaoDoPoke),
  ].filter((secao) => (secao ? secao.itens.length > 0 : mostrarPoke))

  function irPara(id: string) {
    document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <Capa />

      <div className="faixa-central">
        {/* O montador é o principal do site: vem primeiro, já se montando em 3D. */}
        <section className="destaque-poke" aria-labelledby="titulo-montar">
          <div className="destaque-poke-texto">
            <p className="etiqueta">Monte do seu jeito, em 3D</p>
            <h2 id="titulo-montar">{loja.tituloDoPoke}</h2>
            <p>
              Escolha a base, a proteína, os complementos e o molho. Cada ingrediente cai na tigela na
              hora, do jeito que o seu poke vai ficar.
            </p>
            <p className="destaque-poke-preco">
              A partir de <b>{moeda(precoAPartirDe)}</b>
            </p>
            <button type="button" className="botao" data-montar onClick={montarDoZero}>
              Começar a montar
            </button>
          </div>
          <div className="destaque-poke-palco">
            <BowlApresentacao selecao={loja.pokeDaCapa} />
          </div>
        </section>

        {/* Logo abaixo, o destaque da casa: o combinado servido na barca. */}
        {barca && temPecas(barca) && (
          <section className="destaque-barca" aria-labelledby="titulo-barca">
            <button type="button" className="barca-chamada" onClick={() => abrirSushi(barca)}>
              <img src={fotoDaBarca} alt="" width={960} height={600} loading="lazy" />
              <span className="barca-texto">
                <small>Destaque da casa · servido na barca</small>
                <strong id="titulo-barca">{barca.nome}</strong>
                <span className="barca-descricao">{barca.descricao}</span>
                <span className="barca-preco">{moeda(barca.preco)}</span>
                <em>Ver a barca em 3D →</em>
              </span>
            </button>
          </section>
        )}

        <PedirDeNovo />

        <div className="barra-cardapio">
          <label className="busca">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="somente-leitor">Buscar no cardápio</span>
            <input
              type="search"
              placeholder="Buscar no cardápio"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
            />
          </label>
          <div className="abas" role="group" aria-label="Categorias">
            {secoes.map((secao) => (
              <button
                key={secao?.id ?? ID_DO_POKE}
                type="button"
                onClick={() => irPara(secao?.id ?? ID_DO_POKE)}
              >
                {secao?.nome ?? loja.tituloDoPoke}
              </button>
            ))}
          </div>
        </div>

        <div className="com-sacola">
          <div>
            {secoes.length === 0 && <p className="suave secao">Nada encontrado com essa busca.</p>}
            {secoes.map((secao) =>
              secao ? (
                <section key={secao.id} id={secao.id} className="secao">
                  <h2>{secao.nome}</h2>
                  {secao.nota && <p className="suave">{secao.nota}</p>}
                  <ul className="produtos">
                    {secao.itens.map((produto) => (
                      <li key={produto.id}>
                        {temPecas(produto) ? (
                          <CartaoSushi sushi={produto} aoAbrir={() => abrirSushi(produto)} />
                        ) : (
                          <CartaoProduto produto={produto} aoAdicionar={() => adicionar(produto)} />
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : (
                <section key={ID_DO_POKE} id={ID_DO_POKE} className="secao">
                  <h2>{loja.tituloDoPoke}</h2>
                  <ul className="produtos">
                    <li>
                      <button type="button" className="produto" data-montar onClick={montarDoZero}>
                        <span className="produto-corpo">
                          <span className="produto-texto">
                            <strong>Monte do zero</strong>
                            <span className="produto-descricao">
                              Pote vazio: escolha cada ingrediente e veja o poke aparecer em 3D.
                            </span>
                            <span className="produto-preco">
                              A partir de <b>{moeda(precoAPartirDe)}</b>
                            </span>
                          </span>
                          <span className="produto-foto vazio" aria-hidden="true">
                            +
                          </span>
                        </span>
                        <span className="produto-faixa escura">Começar a montar</span>
                      </button>
                    </li>
                    {pokes.map((poke) => (
                      <li key={poke.id}>
                        <CartaoPoke poke={poke} aoAbrir={() => abrirPoke(poke)} />
                      </li>
                    ))}
                  </ul>
                </section>
              ),
            )}
          </div>
          <Sacola />
        </div>

        <p className="somente-leitor" role="status">
          {aviso}
        </p>
      </div>

      {unidades > 0 && (
        <Link to="/carrinho" className="barra-sacola">
          <span>
            Ver sacola · {unidades} {unidades > 1 ? 'itens' : 'item'}
          </span>
          <b>{moeda(totalDoCarrinho(itens))}</b>
        </Link>
      )}

      {aberto && <VitrinePoke poke={aberto} aoFechar={() => setAberto(null)} />}
      {sushiAberto && <VitrineSushi sushi={sushiAberto} aoFechar={() => setSushiAberto(null)} />}
    </>
  )
}
