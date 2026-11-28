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

// Pokes da Casa, com preço fechado.
export const pokesProntos: PokePronto[] = [
  {
    id: 'makai',
    nome: 'Makai',
    etiqueta: 'Mais pedido',
    cor: '#8a5a00',
    fundo: '#f3c64a',
    preco: 48.9,
    descricao: 'Salmão, gohan, tarê, manga, sunomono, bolinho de salmão, chips de batata doce e cebola crispy.',
    selecao: {
      tamanho: ['tradicional'],
      base: ['gohan'],
      proteina: ['salmao'],
      complementos: ['manga', 'sunomono', 'bolinhoSalmao'],
      molho: ['tare'],
      chips: ['chipsDoce'],
      top: ['cebolaCrispy'],
    },
  },
  {
    id: 'makai-2',
    nome: 'Makai 2.0',
    etiqueta: 'Poke da casa',
    cor: '#146c6e',
    fundo: '#4fa6a8',
    preco: 50.9,
    descricao: 'Salmão com cream cheese, gohan e salada, tarê, sunomono, kani, bolinho de salmão, chips de batata doce e cebola crispy.',
    selecao: {
      tamanho: ['tradicional'],
      base: ['saladaGohan'],
      proteina: ['salmaoCream'],
      complementos: ['sunomono', 'kani', 'bolinhoSalmao'],
      molho: ['tare'],
      chips: ['chipsDoce'],
      top: ['cebolaCrispy'],
    },
  },
  {
    id: 'moa',
    nome: 'Moa',
    etiqueta: 'Poke da casa',
    cor: '#1d4f9c',
    fundo: '#2f6fb5',
    preco: 48.9,
    descricao: 'Frango empanado, gohan e salada, molho Kauai, tomate cereja, cebola roxa, milho crocante e crispy de batata doce.',
    selecao: {
      tamanho: ['tradicional'],
      base: ['saladaGohan'],
      proteina: ['frangoEmpanado'],
      complementos: ['tomateCereja', 'cebolaRoxa', 'milhoCrocante'],
      molho: ['kauai'],
      chips: ['chipsDoce'],
      top: ['batataCrispy'],
    },
  },
  {
    id: 'moa-2',
    nome: 'Moa 2.0',
    etiqueta: 'Poke da casa',
    cor: '#6d4fd0',
    fundo: '#8a6bbd',
    preco: 50.9,
    descricao: 'Frango empanado, gohan, tarê, tomate cereja, sunomono, milho crocante e crispy de batata doce.',
    selecao: {
      tamanho: ['tradicional'],
      base: ['gohan'],
      proteina: ['frangoEmpanado'],
      complementos: ['tomateCereja', 'sunomono', 'milhoCrocante'],
      molho: ['tare'],
      chips: ['chipsDoce'],
      top: ['batataCrispy'],
    },
  },
  {
    id: 'pupu',
    nome: 'Pupu',
    etiqueta: 'Poke da casa',
    cor: '#8a3412',
    fundo: '#c98a5a',
    preco: 48.9,
    descricao: 'Porco, gohan, molho Bilabong, compota de abacaxi, tomate cereja, sunomono, aipim e couve crispy.',
    selecao: {
      tamanho: ['tradicional'],
      base: ['gohan'],
      proteina: ['porco'],
      complementos: ['compotaAbacaxi', 'tomateCereja', 'sunomono'],
      molho: ['bilabong'],
      chips: ['chipsAipim'],
      top: ['couve'],
    },
  },
  {
    id: 'pupu-2',
    nome: 'Pupu 2.0',
    etiqueta: 'Em promoção',
    cor: '#34793f',
    fundo: '#7fb08a',
    preco: 46.9,
    descricao: 'Porco defumado, gohan e verdes, molho Bilabong, compota de abacaxi, brócolis, pururuca, aipim e couve crispy.',
    selecao: {
      tamanho: ['tradicional'],
      base: ['folhasGohan'],
      proteina: ['porco'],
      complementos: ['compotaAbacaxi', 'brocolis', 'pururuca'],
      molho: ['bilabong'],
      chips: ['chipsAipim'],
      top: ['couve'],
    },
  },
]

export const prontoPorId = (id: string | undefined) => pokesProntos.find((p) => p.id === id)
