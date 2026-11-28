import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { moeda } from '../data/moeda'
import type { Produto } from '../data/catalogo'
import { useCarrinho } from '../estado/carrinho'
import Protegido3D from '../components/Protegido3D'
import { CarregandoAqui } from '../carregamento/Carregando'
import { carregar } from '../carregamento/carregar'
import { suporta3D } from '../qualidade'
import MiniaturaOniguiri from './MiniaturaOniguiri'
import type { IdDoSabor } from './sabores'

const CenaOniguiri3D = lazy(() => import('./CenaOniguiri3D'))

const passos = [
  'Puxe a fita do meio (1).',
  'Retire um lado do plástico (2).',
  'Retire o outro lado (3).',
  'A alga envolve o arroz na hora, ainda crocante.',
]

export type Oniguiri = Produto & { oniguiri: IdDoSabor }

type Props = { produto: Oniguiri; aoFechar: () => void }

export default function VitrineOniguiri({ produto, aoFechar }: Props) {
  const janela = useRef<HTMLDialogElement>(null)
  const navegar = useNavigate()
  const { adicionarProduto } = useCarrinho()
  const [volta, setVolta] = useState(0) // muda para recriar a cena e ver de novo
  const [passo, setPasso] = useState(0)
  const [adicionado, setAdicionado] = useState(false)
  const [semTresD, setSemTresD] = useState(!suporta3D())

  useEffect(() => {
    const elemento = janela.current
    if (elemento && !elemento.open) elemento.showModal()
    const rolagem = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = rolagem
    }
  }, [])

  const aoPasso = useCallback((atual: number) => setPasso(atual), [])

  function colocar(depois: () => void) {
    carregar('Colocando na sacola...', {
      duracao: 800,
      aoTerminar: () => {
        adicionarProduto(produto.id)
        depois()
      },
    })
  }

  return (
    <dialog ref={janela} className="vitrine" aria-labelledby="titulo-oniguiri" onClose={aoFechar}>
      <button type="button" className="fechar" aria-label="Fechar" onClick={aoFechar}>
        ×
      </button>

      <div className="vitrine-corpo vitrine-sushi">
        <div className="vitrine-palco">
          <div className="palco-sushi" role="img" aria-label={`${produto.nome} sendo aberto, em 3D`}>
            <Protegido3D reserva={<MiniaturaOniguiri sabor={produto.oniguiri} />} aoMudar={setSemTresD}>
              <Suspense fallback={<CarregandoAqui texto="Preparando o oniguiri..." />}>
                <CenaOniguiri3D key={volta} sabor={produto.oniguiri} aoPasso={aoPasso} />
              </Suspense>
            </Protegido3D>
          </div>
          {!semTresD && (
            <>
              <p className="dica">Arraste para girar</p>
              <button
                type="button"
                className="botao secundario separar"
                onClick={() => {
                  setPasso(0)
                  setVolta((atual) => atual + 1)
                }}
              >
                Abrir de novo
              </button>
            </>
          )}
        </div>

        <div className="vitrine-texto">
          <p className="etiqueta">Sugestão da casa</p>
          <h2 id="titulo-oniguiri">{produto.nome}</h2>
          {produto.descricao && <p className="suave">{produto.descricao}</p>}

          <ol className="passos">
            {passos.map((texto, i) => (
              <li key={texto} aria-current={!semTresD && Math.min(passo, passos.length - 1) === i ? 'step' : undefined}>
                {texto}
              </li>
            ))}
          </ol>
          <p className="dica">Ilustração. Siga as instruções impressas na embalagem.</p>

          <p className="preco">{moeda(produto.preco)}</p>
          <div className="vitrine-acoes">
            <button
              type="button"
              className="botao"
              onClick={() => colocar(() => navegar('/finalizar', { state: { semTela: true } }))}
            >
              Adicionar e finalizar
            </button>
            <button type="button" className="botao secundario" onClick={() => colocar(() => setAdicionado(true))}>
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
