import { etapas, limites, precoDoPoke } from './cardapio'
import { extrasValidos, precoDosExtras, textoDaFinalizacao, textoDosAdicionais, semExtras, type Extras } from './adicionais'
import { produtoPorId } from './produtos'
import { prontoPorId } from './prontos'
import { composicao } from './sushi'
import type { Camada } from './tipos'

// Os ids escolhidos em cada etapa do montador.
export type Selecao = Record<string, string[]>

export type ItemCarrinho = {
  id: string
  selecao: Selecao // vazia quando o item não é um poke
  produto?: string // id de um item do cardápio
  pronto?: string // id de um poke pronto pedido sem mudanças
  extras?: Extras // adicionais e finalização de um poke
  quantidade: number
  observacao?: string // recado para a cozinha
}

export const MAXIMO_POR_ITEM = 20
export const MAXIMO_DA_OBSERVACAO = 140

export type Recebimento = 'entrega' | 'retirada'
export type Pagamento = 'pix' | 'cartao' | 'dinheiro'

export type PedidoConfirmado = {
  numero: string
  nome: string
  recebimento: Recebimento
  pagamento: Pagamento
  troco: number
  itens: ItemCarrinho[]
  total: number
}

export const ingredientesDe = (selecao: Selecao) =>
  etapas.flatMap((etapa) =>
    etapa.opcoes.filter((opcao) => selecao[etapa.id]?.includes(opcao.id)),
  )

// O que foi escolhido em todas as etapas de uma mesma camada do pote.
export const idsDaCamada = (selecao: Selecao, camada: Camada) =>
  etapas.filter((etapa) => etapa.camada === camada).flatMap((etapa) => selecao[etapa.id] ?? [])

export const precoDoBowl = precoDoPoke

export const ehPoke = (item: ItemCarrinho) => !item.produto

export function precoDoItem(item: ItemCarrinho) {
  if (item.produto) return produtoPorId(item.produto)?.preco ?? 0
  return (prontoPorId(item.pronto)?.preco ?? precoDoBowl(item.selecao)) + precoDosExtras(item.extras)
}

export function nomeDoItem(item: ItemCarrinho) {
  if (item.produto) return produtoPorId(item.produto)?.nome ?? 'Item'
  return prontoPorId(item.pronto)?.nome ?? 'Poke'
}

export function descricaoDoItem(item: ItemCarrinho) {
  if (item.produto) {
    const produto = produtoPorId(item.produto)
    if (!produto) return ''
    return produto.descricao ?? composicao(produto)
  }
  const ingredientes = ingredientesDe(item.selecao)
    .map((ingrediente) => ingrediente.nome)
    .join(', ')
  const adicionais = textoDosAdicionais(item.extras)
  return [
    ingredientes,
    adicionais && `Adicionais: ${adicionais}`,
    textoDaFinalizacao(item.extras ?? semExtras()),
  ]
    .filter(Boolean)
    .join(' | ')
}

export const totalDoCarrinho = (itens: ItemCarrinho[]) =>
  itens.reduce((soma, item) => soma + precoDoItem(item) * item.quantidade, 0)

// Primeira etapa que ainda não tem o mínimo de escolhas.
export const etapaPendente = (selecao: Selecao) =>
  etapas.find((etapa) => (selecao[etapa.id]?.length ?? 0) < limites(etapa, selecao).minimo)

export const podeAdicionar = (selecao: Selecao) => !etapaPendente(selecao)

// Confere o que veio do navegador antes de usar.
export function itemValido(valor: unknown): valor is ItemCarrinho {
  const item = valor as ItemCarrinho | null
  const recado: unknown = item?.observacao
  if (recado !== undefined && (typeof recado !== 'string' || recado.length > MAXIMO_DA_OBSERVACAO)) {
    return false
  }
  if (
    typeof item?.id !== 'string' ||
    !Number.isInteger(item.quantidade) ||
    item.quantidade < 1 ||
    item.quantidade > MAXIMO_POR_ITEM ||
    typeof item.selecao !== 'object' ||
    item.selecao === null
  ) {
    return false
  }
  if (item.produto !== undefined) return !!produtoPorId(item.produto)
  if (item.extras !== undefined && !extrasValidos(item.extras)) return false
  if (!escolhasConhecidas(item.selecao)) return false
  if (item.pronto !== undefined) return !!prontoPorId(item.pronto)
  return podeAdicionar(item.selecao)
}

const escolhasConhecidas = (selecao: Selecao) =>
  Object.entries(selecao).every(([etapaId, ids]) => {
    const etapa = etapas.find((e) => e.id === etapaId)
    return (
      !!etapa &&
      Array.isArray(ids) &&
      ids.length <= limites(etapa, selecao).maximo &&
      ids.every((id) => etapa.opcoes.some((opcao) => opcao.id === id))
    )
  })
