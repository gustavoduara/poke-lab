import { disponivel, etapas, limites } from '../data/cardapio'
import { podeAdicionar, type Selecao } from '../data/pedido'

// O poke vai dentro do próprio endereço, no formato "etapa.opcao.opcao~etapa.opcao".
// Só os ingredientes entram: nada da pessoa nem do pedido.
export const codificarPoke = (selecao: Selecao) =>
  etapas
    .filter((etapa) => selecao[etapa.id]?.length)
    .map((etapa) => [etapa.id, ...selecao[etapa.id]].join('.'))
    .join('~')

// O endereço pode ter sido alterado por qualquer um, então tudo é conferido.
export function decodificarPoke(texto: string): Selecao | null {
  if (texto.length > 600) return null
  const partes = new Map(
    texto.split('~').map((parte) => {
      const [etapa, ...ids] = parte.split('.')
      return [etapa, ids] as const
    }),
  )
  if ([...partes.keys()].some((id) => !etapas.some((etapa) => etapa.id === id))) return null

  const selecao: Selecao = {}
  // Na ordem do cardápio, porque uma escolha pode mudar o limite das seguintes.
  for (const etapa of etapas) {
    const ids = partes.get(etapa.id)
    if (!ids) continue
    const validos =
      new Set(ids).size === ids.length &&
      ids.length <= limites(etapa, selecao).maximo &&
      ids.every(
        (id) => etapa.opcoes.some((opcao) => opcao.id === id) && disponivel(etapa, id, selecao),
      )
    if (!validos) return null
    selecao[etapa.id] = ids
  }
  return podeAdicionar(selecao) ? selecao : null
}

export const enderecoDoPoke = (selecao: Selecao) =>
  `${window.location.origin}${window.location.pathname}#/montar?poke=${codificarPoke(selecao)}`
