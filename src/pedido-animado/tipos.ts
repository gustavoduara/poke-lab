import { etapas } from '../data/cardapio'
import { adicionaisEscolhidos } from '../data/adicionais'
import { ehPoke, nomeDoItem, type PedidoConfirmado, type Selecao } from '../data/pedido'

export type ItemResumo = {
  quantidade: number
  nome: string
  linhas: { rotulo: string; valor: string }[] // uma por etapa preenchida
}

export type OrderSummary = {
  numero: string
  itens: ItemResumo[] // só os pokes
  outrosItens?: number // unidades além do primeiro poke, incluindo sushi
  total: number
}

export type PropsAnimacao = {
  orderSummary: OrderSummary
  pokeImageUrl?: string // imagem do poke montado; sem ela, aparece o bowl da foto
}

export const DURACAO_EM_QUADROS = 90
export const QUADROS_POR_SEGUNDO = 30

// Dados de exemplo para testar a animação sem fazer um pedido.
export const defaultProps: PropsAnimacao = {
  orderSummary: {
    numero: '1024',
    itens: [
      {
        quantidade: 1,
        nome: 'Poke',
        linhas: [
          { rotulo: 'Base', valor: 'Gohan' },
          { rotulo: 'Proteína', valor: 'Salmão' },
          { rotulo: 'Complementos', valor: 'Manga, Abacate, Pepino, Edamame' },
          { rotulo: 'Molho', valor: 'Tarê' },
        ],
      },
    ],
    total: 51.9,
  },
  pokeImageUrl: undefined,
}

const linhasDe = (selecao: Selecao) =>
  etapas
    .map((etapa) => ({
      rotulo: etapa.titulo,
      valor: etapa.opcoes
        .filter((opcao) => selecao[etapa.id]?.includes(opcao.id))
        .map((opcao) => opcao.nome)
        .join(', '),
    }))
    .filter((linha) => linha.valor)

// No quadro cabem poucos adicionais; o resto aparece como contagem.
function linhaDeAdicionais(extras: Parameters<typeof adicionaisEscolhidos>[0]) {
  const escolhidos = adicionaisEscolhidos(extras)
  if (escolhidos.length === 0) return []
  const nomes = escolhidos.slice(0, 2).map((item) => `${item.quantidade}x ${item.nome}`)
  const resto = escolhidos.length - nomes.length
  return [{ rotulo: 'Adicionais', valor: nomes.join(', ') + (resto > 0 ? ` e mais ${resto}` : '') }]
}

export function resumirPedido(pedido: PedidoConfirmado): OrderSummary {
  return {
    numero: pedido.numero,
    total: pedido.total,
    outrosItens: pedido.itens.reduce((soma, item) => soma + item.quantidade, 0) - 1,
    itens: pedido.itens.filter(ehPoke).map((item) => ({
      quantidade: item.quantidade,
      nome: nomeDoItem(item),
      linhas: [
        ...linhasDe(item.selecao),
        ...linhaDeAdicionais(item.extras),
      ],
    })),
  }
}
