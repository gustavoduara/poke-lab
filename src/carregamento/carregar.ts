import { useSyncExternalStore } from 'react'

// Controla a tela de carregamento que cobre o site durante as ações.
export type Tela = { texto: string; progresso: number } | null

type Opcoes = {
  duracao?: number // tempo mínimo na tela, em milissegundos
  aguardar?: Promise<unknown> // o círculo só fecha depois que isso terminar
  aoTerminar?: () => void
}

const PASSO = 40
const ESPERA_MAXIMA = 8000
const PAUSA_NO_FIM = 160 // dá tempo de ver o círculo completo

let tela: Tela = null
let encerrarAtual: ((concluir: boolean) => void) | null = null
const ouvintes = new Set<() => void>()

function publicar(nova: Tela) {
  tela = nova
  ouvintes.forEach((avisar) => avisar())
}

// Devolve uma função que cancela, para quando a pessoa sai da página no meio.
export function carregar(texto: string, { duracao = 700, aguardar, aoTerminar }: Opcoes = {}) {
  // Se já havia uma ação em andamento, ela é concluída antes de começar a próxima.
  encerrarAtual?.(true)

  const inicio = Date.now()
  let liberado = !aguardar
  const liberar = () => {
    liberado = true
  }
  aguardar?.then(liberar, liberar)

  let fim: ReturnType<typeof setTimeout> | undefined
  publicar({ texto, progresso: 0 })

  const relogio = setInterval(() => {
    const passou = Date.now() - inicio
    const pronto = passou >= duracao && (liberado || passou >= ESPERA_MAXIMA)
    if (!pronto) {
      // Enquanto não está tudo pronto, o círculo para antes de completar.
      publicar({ texto, progresso: Math.min(92, Math.round((passou / duracao) * 92)) })
      return
    }
    clearInterval(relogio)
    publicar({ texto, progresso: 100 })
    fim = setTimeout(() => encerrar(true), PAUSA_NO_FIM)
  }, PASSO)

  function encerrar(concluir: boolean) {
    if (encerrarAtual !== encerrar) return
    encerrarAtual = null
    clearInterval(relogio)
    clearTimeout(fim)
    publicar(null)
    if (concluir) aoTerminar?.()
  }

  encerrarAtual = encerrar
  return () => encerrar(false)
}

export function useTela() {
  return useSyncExternalStore(
    (avisar) => {
      ouvintes.add(avisar)
      return () => {
        ouvintes.delete(avisar)
      }
    },
    () => tela,
  )
}
