import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import BowlApresentacao from '../components/BowlApresentacao'
import Capa from '../components/Capa'
import CartaoPoke from '../components/CartaoPoke'
import CartaoProduto from '../components/CartaoProduto'
import Sacola from '../components/Sacola'
import VitrinePoke from '../components/VitrinePoke'
import { precoAPartirDe } from '../data/cardapio'
import type { Produto } from '../data/catalogo'
import { moeda } from '../data/moeda'
import { ingredientesDe, totalDoCarrinho } from '../data/pedido'
import { categorias } from '../data/produtos'
import { pokesProntos, type PokePronto } from '../data/prontos'
import { temPecas, type SushiProduto } from '../data/sushi'
import { useCarrinho } from '../estado/carrinho'
import CartaoSushi from '../sushi/CartaoSushi'
import CartaoOniguiri from '../oniguiri/CartaoOniguiri'
import MiniaturaOniguiri from '../oniguiri/MiniaturaOniguiri'
import VitrineOniguiri, { type Oniguiri } from '../oniguiri/VitrineOniguiri'
import VitrineSushi from '../sushi/VitrineSushi'
import { carregar } from '../carregamento/carregar'
import { semExtras } from '../data/adicionais'
import { loja } from '../loja'
import PedirDeNovo from '../vendas/PedirDeNovo'

const ID_DO_POKE = 'monte-seu-poke'

// Compara textos sem diferenciar maiúsculas nem acentos.
const simplificar = (texto: string) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

const ehOniguiri = (produto: Produto): produto is Oniguiri => !!produto.oniguiri

export default function Inicio() {
  const [aberto, setAberto] = useState<PokePronto | null>(null)
  const [sushiAberto, setSushiAberto] = useState<SushiProduto | null>(null)
  const [oniguiriAberto, setOniguiriAberto] = useState<Oniguiri | null>(null)
  const [busca, setBusca] = useState('')
  const [aviso, setAviso] = useState('')
  const { itens, setSelecao, setExtras, adicionarProduto } = useCarrinho()
  const navegar = useNavigate()
  const unidades = itens.reduce((soma, item) => soma + item.quantidade, 0)

  function montarDoZero() {
    setSelecao({ tamanho: ['tradicional'] })
    setExtras(semExtras())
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

  function abrirOniguiri(produto: Oniguiri) {
    carregar('Preparando o oniguiri...', {
      aguardar: import('../oniguiri/CenaOniguiri3D'),
      aoTerminar: () => setOniguiriAberto(produto),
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
  const mostrarPoke = pokes.length > 0 || combina(loja.tituloDoPoke)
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

  // O primeiro oniguiri do cardápio ilustra a chamada.
  const vitrineDoOniguiri = categorias.flatMap((c) => c.itens).find(ehOniguiri)

  function irPara(id: string) {
    document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <Capa />

      <div className="faixa-central">
        <section className="chamadas" aria-label="Monte seu poke em 3D">
          <button type="button" className="promo" data-montar onClick={montarDoZero}>
            <span>
              <small>Monte do seu jeito e</small>
              <strong>veja seu poke em 3D</strong>
              <em>Começar com o pote vazio →</em>
            </span>
            <span className="promo-icone" aria-hidden="true">
              <svg viewBox="0 0 64 64" width="56" height="56">
                <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 32h48c0 13-10 22-24 22S8 45 8 32Z" />
                  <path d="M16 24c4-7 9-7 13 0M32 24c4-9 11-9 16 0M32 8v7" />
                </g>
              </svg>
            </span>
          </button>
          {/* Com a janela de um produto aberta, este 3D sai para aliviar o aparelho. */}
          <div className="cena">{!aberto && !sushiAberto && !oniguiriAberto && <BowlApresentacao />}</div>
        </section>

        {vitrineDoOniguiri && (
          <button type="button" className="faixa-oniguiri" onClick={() => abrirOniguiri(vitrineDoOniguiri)}>
            <MiniaturaOniguiri sabor={vitrineDoOniguiri.oniguiri} />
            <span>
              <small>Sugestão da casa</small>
              <strong>Oniguiri: veja como abrir</strong>
              <em>A alga fica separada do arroz e chega crocante →</em>
            </span>
          </button>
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
                        {ehOniguiri(produto) ? (
                          <CartaoOniguiri produto={produto} aoAbrir={() => abrirOniguiri(produto)} />
                        ) : temPecas(produto) ? (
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
      {oniguiriAberto && (
        <VitrineOniguiri produto={oniguiriAberto} aoFechar={() => setOniguiriAberto(null)} />
      )}
      {sushiAberto && <VitrineSushi sushi={sushiAberto} aoFechar={() => setSushiAberto(null)} />}
    </>
  )
}
