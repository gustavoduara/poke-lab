// Regras das peças de sushi, usadas pelos itens do cardápio que têm 3D.
import type { Produto, TipoPeca } from './catalogo'
import { categorias } from './produtos'

export type { TipoPeca } from './catalogo'
export type SushiProduto = Produto & Required<Pick<Produto, 'pecas'>>

export const nomesDasPecas: Record<TipoPeca, string> = {
  nigiriSalmao: 'Nigiri de salmão',
  nigiriAtum: 'Nigiri de atum',
  nigiriCamarao: 'Nigiri de camarão',
  nigiriMacaricado: 'Nigiri maçaricado',
  hossomaki: 'Hossomaki de salmão',
  uramaki: 'Uramaki Filadélfia',
  joe: 'Joe de salmão',
  sashimi: 'Sashimi de salmão',
}

export const temPecas = (produto: Produto): produto is SushiProduto => !!produto.pecas?.length

// Só as categorias com pelo menos um item em 3D.
export const gruposEm3D = () =>
  categorias
    .map((grupo) => ({ ...grupo, itens: grupo.itens.filter(temPecas) }))
    .filter((grupo) => grupo.itens.length > 0)

export const totalDePecas = (produto: Produto) =>
  (produto.pecas ?? []).reduce((soma, peca) => soma + peca.quantidade, 0)

export const composicao = (produto: Produto) =>
  (produto.pecas ?? [])
    .map((peca) => `${peca.quantidade}x ${nomesDasPecas[peca.tipo]}`)
    .join(', ')

export const temMacarico = (produto: Produto) =>
  !!produto.pecas?.some((peca) => peca.tipo === 'nigiriMacaricado')
