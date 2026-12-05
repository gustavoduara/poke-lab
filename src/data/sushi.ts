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
  sashimiFlambado: 'Sashimi flambado',
  joeFlambado: 'Joe flambado',
  uramakiCapa: 'Uramaki com lâmina de salmão',
  uramakiFlambado: 'Uramaki flambado',
  uramakiGrelhado: 'Uramaki de salmão grelhado com lâmina e crispy de batata',
  uramakiSkin: 'Uramaki skin e maracujá',
  uramakiEmpanado: 'Uramaki de salmão empanado',
  hotRoll: 'Hot roll de salmão',
  hotRollCamarao: 'Hot roll de camarão',
  hotDoce: 'Sushi doce',
  temaki: 'Temaki de salmão',
  temakiAtum: 'Temaki de atum',
  temakiCamarao: 'Temaki de camarão',
  temakiHot: 'Temaki hot',
  temakiFlambado: 'Temaki de salmão flambado',
  temakiFlambadoCamarao: 'Temaki flambado com camarão',
  temakiChefe: 'Temaki do Chefe',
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

// Onde o maçarico trabalha em cada peça que vai ao fogo:
// "frente" é o deslocamento até a carne, "altura" a do bico e "alcance" o vai e vem.
export const focoDoFogo: Partial<Record<TipoPeca, { frente: number; altura: number; alcance: number }>> = {
  nigiriMacaricado: { frente: 0, altura: 0.87, alcance: 0.34 },
  sashimiFlambado: { frente: 0, altura: 0.72, alcance: 0.24 },
  joeFlambado: { frente: 0, altura: 0.98, alcance: 0.15 },
  uramakiFlambado: { frente: 0, altura: 0.97, alcance: 0.17 },
  temakiFlambado: { frente: 0.47, altura: 1.5, alcance: 0.16 },
  temakiFlambadoCamarao: { frente: 0.47, altura: 1.5, alcance: 0.16 },
}

export const temMacarico = (produto: Produto) =>
  !!produto.pecas?.some((peca) => focoDoFogo[peca.tipo])

export const contarPecas = (total: number) => `${total} ${total === 1 ? 'peça' : 'peças'}`
