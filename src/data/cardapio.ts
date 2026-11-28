import type { Etapa, Ingrediente } from './tipos'
import type { Selecao } from './pedido'
import { moeda } from './moeda'

// Regras do poke da Oki. No tamanho tradicional o preço vem da proteína
// (terra ou mar); no Big Poke o preço é fechado e vão duas proteínas.
const PRECO_DO_BIG = 69.9

export const etapas: Etapa[] = [
  {
    id: 'tamanho',
    titulo: 'Tamanho',
    camada: 'nenhuma',
    minimo: 1,
    maximo: 1,
    opcoes: [
      { id: 'tradicional', nome: 'Tradicional (até 500g)', cor: '#c9c4b0', preco: 0 },
      { id: 'big', nome: 'Big Poke Mar e Terra (até 700g)', cor: '#161616', preco: 0 },
    ],
  },
  {
    id: 'base',
    titulo: 'Base',
    camada: 'base',
    minimo: 1,
    maximo: 1,
    opcoes: [
      { id: 'gohan', nome: 'Gohan', cor: '#f4efe2', preco: 0 },
      { id: 'salada', nome: 'Mix de salada (alface, repolho e cenoura)', cor: '#8fbf45', preco: 0 },
      { id: 'folhas', nome: 'Mix de folhas (alface e rúcula)', cor: '#6fa84f', preco: 0 },
      { id: 'alface', nome: 'Alface', cor: '#a8dc52', preco: 0 },
      { id: 'quinoa', nome: 'Quinoa', cor: '#cdb078', preco: 1.9 },
      { id: 'saladaGohan', nome: 'Mix de salada e gohan', cor: '#c2d68e', preco: 0 },
      { id: 'folhasGohan', nome: 'Mix de folhas e gohan', cor: '#cfe0a8', preco: 0 },
    ],
  },
  {
    id: 'proteina',
    titulo: 'Proteína',
    camada: 'proteina',
    minimo: 1,
    maximo: 1,
    opcoes: [
      { id: 'frangoEmpanado', nome: 'Terra · Frango empanado', cor: '#d9953a', preco: 48.9 },
      { id: 'cogumelos', nome: 'Terra · Mix de cogumelos', cor: '#8a5a36', preco: 48.9 },
      { id: 'porco', nome: 'Terra · Porco defumado', cor: '#8a4b28', preco: 48.9 },
      { id: 'frangoGrelhado', nome: 'Terra · Frango grelhado', cor: '#e6c394', preco: 50.9 },
      { id: 'salmao', nome: 'Mar · Salmão cru', cor: '#fa8a5c', preco: 56.9 },
      { id: 'salmaoSelado', nome: 'Mar · Salmão selado', cor: '#d88a5c', preco: 56.9 },
      { id: 'salmaoTrufado', nome: 'Mar · Salmão trufado', cor: '#cbb27a', preco: 60.9 },
      { id: 'salmaoCream', nome: 'Mar · Salmão com cream cheese', cor: '#f5a882', preco: 60.9 },
      { id: 'salmaoOstra', nome: 'Mar · Salmão ao molho de ostra', cor: '#b87a50', preco: 60.9 },
      { id: 'salmaoEmpanado', nome: 'Mar · Salmão empanado', cor: '#e0a04a', preco: 62.9 },
      { id: 'atum', nome: 'Mar · Atum', cor: '#b3344a', preco: 62.9 },
      { id: 'atumSelado', nome: 'Mar · Atum selado', cor: '#9d6f66', preco: 62.9 },
      { id: 'atumOstra', nome: 'Mar · Atum ao molho de ostra', cor: '#8a5248', preco: 62.9 },
      { id: 'atumSpicy', nome: 'Mar · Atum spicy', cor: '#d8603a', preco: 62.9 },
      { id: 'atumTrufado', nome: 'Mar · Atum trufado', cor: '#a8906a', preco: 64.9 },
      { id: 'camarao', nome: 'Mar · Camarão ao bafo', cor: '#f6a98b', preco: 68.9 },
      { id: 'camaraoEmpanado', nome: 'Mar · Camarão empanado', cor: '#eaa54e', preco: 70.9 },
    ],
  },
  {
    id: 'complementos',
    titulo: 'Acompanhamentos',
    camada: 'complemento',
    minimo: 0,
    maximo: 4,
    opcoes: [
      { id: 'abacate', nome: 'Abacate', cor: '#a4c46c', preco: 0 },
      { id: 'cebolaRoxa', nome: 'Cebola roxa', cor: '#8c3f7a', preco: 0 },
      { id: 'compotaAbacaxi', nome: 'Compota de abacaxi', cor: '#e8b23a', preco: 2 },
      { id: 'ervilhaWasabi', nome: 'Ervilha de wasabi', cor: '#a8c24a', preco: 0 },
      { id: 'edamame', nome: 'Edamame em grãos', cor: '#8cbf3f', preco: 3 },
      { id: 'kani', nome: 'Kani kama', cor: '#e0482f', preco: 3 },
      { id: 'manga', nome: 'Manga', cor: '#ffb627', preco: 0 },
      { id: 'milhoCrocante', nome: 'Milho crocante', cor: '#e0962a', preco: 0 },
      { id: 'milhoVerde', nome: 'Milho verde', cor: '#ffd23a', preco: 0 },
      { id: 'salmaoSkin', nome: 'Salmão skin', cor: '#8a6a4a', preco: 0 },
      { id: 'sunomono', nome: 'Sunomono', cor: '#c6dd95', preco: 0 },
      { id: 'miniHarumaki', nome: 'Mini harumaki de salmão', cor: '#dc9c42', preco: 1.5 },
      { id: 'bolinhoSalmao', nome: 'Bolinho de salmão', cor: '#d9973c', preco: 0 },
      { id: 'bolinhoRecheado', nome: 'Bolinho de salmão com cream cheese', cor: '#e3a54c', preco: 5 },
      { id: 'tomateCereja', nome: 'Tomate cereja', cor: '#d92f24', preco: 3 },
      { id: 'amendoim', nome: 'Amendoim', cor: '#c99a62', preco: 0 },
      { id: 'brocolis', nome: 'Brócolis', cor: '#3f7d33', preco: 0 },
      { id: 'broto', nome: 'Broto', cor: '#ece8d4', preco: 0 },
      { id: 'beterraba', nome: 'Beterraba', cor: '#7a1540', preco: 0 },
      { id: 'cenoura', nome: 'Cenoura', cor: '#f2711c', preco: 0 },
      { id: 'castanhas', nome: 'Mix de castanhas', cor: '#b98250', preco: 3 },
      { id: 'graoBico', nome: 'Grão de bico', cor: '#d9b878', preco: 0 },
      { id: 'pururuca', nome: 'Crocante de pururuca', cor: '#e2b368', preco: 0 },
      { id: 'uva', nome: 'Uva', cor: '#5a2a5e', preco: 0 },
    ],
  },
  {
    id: 'molho',
    titulo: 'Molho',
    camada: 'molho',
    minimo: 0,
    maximo: 1,
    opcoes: [
      { id: 'tare', nome: 'Tarê', cor: '#6e320c', preco: 0, consistencia: 'grosso' },
      { id: 'kauai', nome: 'Kauai', cor: '#8a3412', preco: 0 },
      { id: 'maui', nome: 'Maui', cor: '#9a2e0c', preco: 0 },
      { id: 'malokini', nome: 'Malokini', cor: '#4f6a1a', preco: 0 },
      { id: 'hilo', nome: 'Hilo', cor: '#e8a028', preco: 0 },
      { id: 'cocoFresh', nome: 'Coco fresh', cor: '#efe9d2', preco: 0, curto: 'Coco', consistencia: 'cremoso' },
      { id: 'okiMolho', nome: 'Oki Molho', cor: '#8a5424', preco: 0, consistencia: 'grosso' },
      { id: 'maraFresh', nome: 'Mara Fresh', cor: '#e6a814', preco: 0, curto: 'Mara', consistencia: 'grosso' },
      { id: 'bilabong', nome: 'Bilabong', cor: '#7a2418', preco: 0, consistencia: 'grosso' },
    ],
  },
  {
    id: 'chips',
    titulo: 'Chips',
    camada: 'crocante',
    minimo: 0,
    maximo: 1,
    opcoes: [
      { id: 'chipsAipim', nome: 'Aipim', cor: '#f0d68a', preco: 0 },
      { id: 'chipsDoce', nome: 'Batata doce', cor: '#e0882a', preco: 0 },
      { id: 'chipsSalsa', nome: 'Batata salsa', cor: '#f2b93a', preco: 0.99 },
    ],
  },
  {
    id: 'top',
    titulo: 'Top',
    camada: 'crocante',
    minimo: 0,
    maximo: 1,
    opcoes: [
      { id: 'algaPicada', nome: 'Alga picada', cor: '#1f4a30', preco: 0 },
      { id: 'alhoPoro', nome: 'Alho-poró crispy', cor: '#d9c26a', preco: 1.5 },
      { id: 'batataCrispy', nome: 'Batata doce crispy', cor: '#d9682a', preco: 0 },
      { id: 'cebolaCrispy', nome: 'Cebola crispy', cor: '#c8832e', preco: 0 },
      { id: 'couve', nome: 'Couve crispy', cor: '#2f5d34', preco: 0 },
      { id: 'coco', nome: 'Crisp de coco', cor: '#f4ecd8', preco: 0.8 },
    ],
  },
]

export const precoAPartirDe = 48.9

const ehBig = (selecao: Selecao) => selecao.tamanho?.[0] === 'big'

// No Big Poke são duas proteínas.
export const limites = (etapa: Etapa, selecao: Selecao) =>
  etapa.id === 'proteina' && ehBig(selecao)
    ? { minimo: 2, maximo: 2 }
    : { minimo: etapa.minimo, maximo: etapa.maximo }

// No Big, cada proteína cobra só a diferença para a mais simples da mesma linha.
const acrescimoNoBig = (opcao: Ingrediente) =>
  Math.round((opcao.preco - (opcao.nome.startsWith('Terra') ? 48.9 : 56.9)) * 100) / 100

// O salmão empanado não aparece entre as proteínas do Big.
export const disponivel = (etapa: Etapa, id: string, selecao: Selecao) =>
  !(etapa.id === 'proteina' && ehBig(selecao) && id === 'salmaoEmpanado')

export function precoDoPoke(selecao: Selecao) {
  const big = ehBig(selecao)
  return etapas
    .flatMap((etapa) =>
      etapa.opcoes
        .filter((opcao) => selecao[etapa.id]?.includes(opcao.id))
        .map((opcao) => (big && etapa.id === 'proteina' ? acrescimoNoBig(opcao) : opcao.preco)),
    )
    .reduce((soma, preco) => soma + preco, big ? PRECO_DO_BIG : 0)
}

// Texto de preço ao lado de cada opção do montador.
export function rotuloDoPreco(etapa: Etapa, opcao: Ingrediente, selecao: Selecao) {
  if (etapa.id === 'tamanho') return opcao.id === 'big' ? moeda(PRECO_DO_BIG) : ''
  if (etapa.id === 'proteina') {
    if (!ehBig(selecao)) return moeda(opcao.preco)
    if (!disponivel(etapa, opcao.id, selecao)) return 'só no Tradicional'
    return acrescimoNoBig(opcao) > 0 ? `+ ${moeda(acrescimoNoBig(opcao))}` : ''
  }
  return opcao.preco > 0 ? `+ ${moeda(opcao.preco)}` : ''
}
