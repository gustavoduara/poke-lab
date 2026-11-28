import type { Selecao } from './pedido'

export type PokePronto = {
  id: string
  nome: string
  etiqueta: string
  cor: string // faixa do cartão
  fundo: string // fundo da ilustração
  descricao: string
  selecao: Selecao
  preco?: number // preço fechado; sem ele, vale a soma das escolhas
}

// A loja ainda não tem pokes prontos no cardápio. Quando o dono indicar
// combinações, elas entram nesta lista e aparecem como cartões.
export const pokesProntos: PokePronto[] = []

export const prontoPorId = (id: string | undefined) => pokesProntos.find((p) => p.id === id)
