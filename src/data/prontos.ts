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

// Exemplos de combinação com as opções da loja. Não são pratos do cardápio dela.
export const pokesProntos: PokePronto[] = [
  {
    id: 'salmao-classico',
    nome: 'Poke de Salmão',
    etiqueta: 'Sugestão de montagem',
    cor: '#b04a2a',
    fundo: '#9fc3c4',
    descricao: 'Salmão em cubos com manga e sunomono.',
    selecao: {
      base: ['gohan'],
      proteina: ['salmao'],
      complementos: ['manga', 'sunomono', 'creamCheese', 'milhoCrocante'],
      molho: ['tare'],
      cortesia: ['gergelim', 'cebolinha'],
    },
  },
  {
    id: 'atum-tropical',
    nome: 'Poke de Atum',
    etiqueta: 'Sugestão de montagem',
    cor: '#222222',
    fundo: '#d9c6a5',
    descricao: 'Atum com abacate, morango e tarê de maracujá.',
    selecao: {
      base: ['meioAMeio'],
      proteina: ['atum'],
      complementos: ['abacate', 'morango', 'tomateCereja', 'crispyAlho'],
      molho: ['tareMaracuja'],
      cortesia: ['gergelim'],
    },
  },
  {
    id: 'camarao-crocante',
    nome: 'Poke de Camarão',
    etiqueta: 'Sugestão de montagem',
    cor: '#9a6a14',
    fundo: '#b9d3d4',
    descricao: 'Camarão com abacaxi e chips de batata doce.',
    selecao: {
      base: ['gohan'],
      proteina: ['camarao'],
      complementos: ['abacaxi', 'cenoura', 'chipsBatata', 'ovoCodorna'],
      molho: ['sourCream'],
      cortesia: ['cebolinha'],
    },
  },
  {
    id: 'cogumelos',
    nome: 'Poke de Cogumelos',
    etiqueta: 'Sugestão de montagem',
    cor: '#34793f',
    fundo: '#c9d8b8',
    descricao: 'Sem peixe: shitake e shimeji sobre folhas.',
    selecao: {
      base: ['folhas'],
      proteina: ['cogumelos'],
      complementos: ['brocolis', 'tomateSeco', 'amendoas', 'manga'],
      molho: ['mostardaMel'],
      cortesia: ['gergelim'],
    },
  },
]

export const prontoPorId = (id: string | undefined) => pokesProntos.find((p) => p.id === id)
