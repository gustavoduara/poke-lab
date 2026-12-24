// Adicionais pagos e finalização do poke, com os preços da página de pedidos.
import { moeda } from './moeda'

export type Adicional = { id: string; nome: string; preco: number }
export type GrupoDeAdicionais = { id: string; titulo: string; maximo: number; itens: Adicional[] }
export type Pergunta = { id: string; titulo: string; opcoes: Adicional[] }

export type Extras = {
  adicionais: Record<string, number> // id do adicional → quantidade
  finalizacao: Record<string, string> // id da pergunta → resposta
}

const grupo = (
  id: string,
  titulo: string,
  maximo: number,
  lista: [string, number][],
): GrupoDeAdicionais => ({
  id,
  titulo,
  maximo,
  itens: lista.map(([nome, preco]) => ({
    id: `${id}/${nome.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    nome,
    preco,
  })),
})

export const gruposDeAdicionais: GrupoDeAdicionais[] = [
  grupo('proteina-extra', 'Proteína extra', 10, [
    ['Atum (50g)', 16], ['Atum selado (50g)', 16], ['Atum spicy (50g)', 17], ['Atum trufado (50g)', 17],
    ['Atum ao molho de ostra (50g)', 17], ['Camarão ao bafo (50g)', 17], ['Camarão empanado (50g)', 20],
    ['Salmão cru (50g)', 14], ['Salmão selado (50g)', 14], ['Salmão ao molho de ostra (50g)', 17],
    ['Salmão trufado (50g)', 17], ['Salmão com cream cheese (60g)', 17], ['Frango empanado (80g)', 10],
    ['Mix de cogumelos (50g)', 12], ['Porco defumado (80g)', 14],
  ]),
  grupo('cream-cheese', 'Cream cheese extra', 10, [['Cream cheese (30g)', 5]]),
  grupo('base-extra', 'Base extra', 5, [
    ['Gohan', 5], ['Mix de salada', 5], ['Mix de folhas', 5], ['Alface', 5], ['Quinoa', 8],
  ]),
  grupo('molho-extra', 'Molho extra', 5, [
    ['Molho Kauai', 5], ['Molho Maui', 5], ['Molho Malokini', 5], ['Molho tarê', 5], ['Molho Hilo', 5],
  ]),
  grupo('acompanhamento-extra', 'Acompanhamento extra', 10, [
    ['Abacate', 3], ['Cebola roxa', 3], ['Compota de abacaxi', 5], ['Ervilha de wasabi', 3],
    ['Edamame em grãos', 5], ['Kani kama', 5], ['Manga', 3], ['Milho crocante', 3], ['Milho verde', 3],
    ['Salmão skin', 3], ['Sunomono', 3], ['Mini harumaki', 3], ['Bolinho de salmão', 3],
    ['Bolinho de salmão com cream cheese', 5], ['Tomate cereja', 5], ['Amendoim', 3], ['Brócolis', 3],
    ['Beterraba', 3], ['Cenoura', 3], ['Mix de castanhas', 5], ['Grão de bico', 3],
    ['Crocante de pururuca', 3],
  ]),
  grupo('chips-extra', 'Chips extra', 5, [
    ['Chips de aipim', 3], ['Chips de batata doce', 3], ['Chips de batata salsa', 3],
  ]),
  grupo('top-extra', 'Top extra', 5, [
    ['Alga picada', 3], ['Alho-poró crispy', 5], ['Couve crispy', 3], ['Batata doce crispy', 3],
    ['Cebola crispy', 3],
  ]),
]

const resposta = (id: string, nome: string, preco = 0): Adicional => ({ id, nome, preco })

// A primeira resposta de cada pergunta é a que já vem marcada.
export const perguntas: Pergunta[] = [
  { id: 'shoyu', titulo: 'Você gostaria de shoyu?', opcoes: [resposta('sim', 'Com shoyu'), resposta('nao', 'Sem shoyu')] },
  { id: 'hashi', titulo: 'Gostaria de hashi?', opcoes: [resposta('nao', 'Sem hashi'), resposta('sim', 'Com hashi', 0.1)] },
  {
    id: 'wasabi',
    titulo: 'Wasabi e gengibre',
    opcoes: [
      resposta('nao', 'Não, obrigado'), resposta('wasabi', 'Wasabi', 0.99),
      resposta('gengibre', 'Gengibre', 0.99), resposta('ambos', 'Wasabi e gengibre', 1.5),
    ],
  },
]

export const semExtras = (): Extras => ({ adicionais: {}, finalizacao: {} })

export const respostaDe = (extras: Extras | undefined, pergunta: Pergunta) =>
  pergunta.opcoes.find((opcao) => opcao.id === extras?.finalizacao[pergunta.id]) ?? pergunta.opcoes[0]

const porId = new Map(gruposDeAdicionais.flatMap((g) => g.itens).map((item) => [item.id, item]))

export const adicionaisEscolhidos = (extras: Extras | undefined) =>
  Object.entries(extras?.adicionais ?? {}).flatMap(([id, quantidade]) => {
    const item = porId.get(id)
    return item && quantidade > 0 ? [{ ...item, quantidade }] : []
  })

export const unidadesDoGrupo = (extras: Extras, grupoDeles: GrupoDeAdicionais) =>
  grupoDeles.itens.reduce((soma, item) => soma + (extras.adicionais[item.id] ?? 0), 0)

export const precoDosExtras = (extras: Extras | undefined) =>
  adicionaisEscolhidos(extras).reduce((soma, item) => soma + item.preco * item.quantidade, 0) +
  (extras ? perguntas.reduce((soma, p) => soma + respostaDe(extras, p).preco, 0) : 0)

export const textoDosAdicionais = (extras: Extras | undefined) =>
  adicionaisEscolhidos(extras)
    .map((item) => `${item.quantidade}x ${item.nome} (${moeda(item.preco * item.quantidade)})`)
    .join(', ')

export const textoDaFinalizacao = (extras: Extras) =>
  perguntas
    .map((pergunta) => ({ pergunta, escolha: respostaDe(extras, pergunta) }))
    .filter(({ pergunta, escolha }) => !(pergunta.id === 'wasabi' && escolha.id === 'nao'))
    .map(({ escolha }) => escolha.nome)
    .join(' · ')

// Confere o que veio guardado no navegador.
export function extrasValidos(valor: unknown): valor is Extras {
  const extras = valor as Extras | null
  if (!extras || typeof extras.adicionais !== 'object' || typeof extras.finalizacao !== 'object') return false
  const quantidades = Object.entries(extras.adicionais)
  return (
    quantidades.every(([id, q]) => porId.has(id) && Number.isInteger(q) && q > 0) &&
    gruposDeAdicionais.every((g) => unidadesDoGrupo(extras, g) <= g.maximo)
  )
}
