import { useEffect, useRef } from 'react'
import Marca from '../components/Marca'
import { useTela } from './carregar'

const RAIO = 54
const VOLTA = 2 * Math.PI * RAIO

// A logo no meio com o círculo em volta. Sem "progresso", o círculo fica girando.
function Anel({ progresso, tamanho }: { progresso?: number; tamanho: number }) {
  const girando = progresso === undefined
  return (
    <div className={girando ? 'anel girando' : 'anel'} style={{ width: tamanho, height: tamanho }}>
      <svg className="aro" viewBox="0 0 120 120" aria-hidden="true">
        <circle className="trilho" cx="60" cy="60" r={RAIO} />
        <circle
          className="arco"
          cx="60"
          cy="60"
          r={RAIO}
          strokeDasharray={VOLTA}
          strokeDashoffset={VOLTA * (1 - (progresso ?? 28) / 100)}
        />
      </svg>
      <Marca className="marca-no-anel" tamanho={Math.round(tamanho * 0.74)} />
    </div>
  )
}

// Usado dentro de um quadro enquanto o 3D está sendo baixado.
export function CarregandoAqui({ texto }: { texto: string }) {
  return (
    <div className="carregando-aqui" role="status">
      <Anel tamanho={96} />
      <p>{texto}</p>
    </div>
  )
}

// Tela cheia. É uma janela modal para ficar na frente até de outras janelas abertas.
export default function TelaDeCarregamento() {
  const tela = useTela()
  const janela = useRef<HTMLDialogElement>(null)
  const visivel = tela !== null

  useEffect(() => {
    const elemento = janela.current
    if (!elemento) return
    if (visivel && !elemento.open) elemento.showModal()
    if (!visivel && elemento.open) elemento.close()
  }, [visivel])

  return (
    <dialog
      ref={janela}
      className="tela-carregando"
      aria-label="Carregando"
      onCancel={(evento) => evento.preventDefault()}
    >
      {tela && (
        <div className="tela-carregando-meio">
          <div
            role="progressbar"
            aria-label={tela.texto}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={tela.progresso}
          >
            <Anel progresso={tela.progresso} tamanho={150} />
          </div>
          <p className="porcentagem" aria-hidden="true">
            {tela.progresso}%
          </p>
          {/* O foco fica no texto para a leitura de tela anunciar o que está acontecendo. */}
          <p tabIndex={-1} autoFocus>
            {tela.texto}
          </p>
        </div>
      )}
    </dialog>
  )
}
