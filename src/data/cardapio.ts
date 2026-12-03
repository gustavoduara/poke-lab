import type { Etapa } from './tipos'
import type { Selecao } from './pedido'

// Regras do poke da Temakeria Lages: o preço vem da proteína; base, molho e
// quatro complementos já estão inclusos.
export const etapas: Etapa[] = [
  {
    id: 'base',
    titulo: 'Base',
    camada: 'base',
    minimo: 1,
    maximo: 1,
    opcoes: [
      { id: 'gohan', nome: 'Gohan', cor: '#f4efe2', preco: 0 },
      { id: 'folhas', nome: 'Mix de folhas (alface e rúcula)', cor: '#6fa84f', preco: 0 },
      { id: 'meioAMeio', nome: 'Meio a meio', cor: '#cfe0a8', preco: 0 },
    ],
  },
  {
    id: 'proteina',
    titulo: 'Proteína',
    camada: 'proteina',
    minimo: 1,
    maximo: 1,
    opcoes: [
      { id: 'salmao', nome: 'Salmão em cubos', cor: '#fa8a5c', preco: 49 },
      { id: 'salmaoSelado', nome: 'Salmão selado', cor: '#d88a5c', preco: 49 },
      { id: 'salmaoGrelhado', nome: 'Salmão grelhado com cream cheese', cor: '#e8935f', preco: 47 },
      { id: 'atum', nome: 'Atum', cor: '#b3344a', preco: 55 },
      { id: 'camarao', nome: 'Camarão ao bafo', cor: '#f6a98b', preco: 50 },
      { id: 'camaraoEmpanado', nome: 'Camarão empanado', cor: '#eaa54e', preco: 50 },
      { id: 'frangoGrelhado', nome: 'Frango grelhado', cor: '#e6c394', preco: 45 },
      { id: 'cogumelos', nome: 'Mix de cogumelos', cor: '#8a5a36', preco: 48 },
      { id: 'misto', nome: 'Misto (salmão e atum)', cor: '#d4606a', preco: 54 },
    ],
  },
  {
    id: 'complementos',
    titulo: 'Complementos',
    camada: 'complemento',
    minimo: 4,
    maximo: 4,
    opcoes: [
      { id: 'ovoCodorna', nome: 'Ovo de codorna', cor: '#f4e9c8', preco: 0 },
      { id: 'tomateSeco', nome: 'Tomate seco', cor: '#8e1f16', preco: 0 },
      { id: 'sunomono', nome: 'Sunomono', cor: '#c6dd95', preco: 0 },
      { id: 'cenoura', nome: 'Cenoura ralada', cor: '#f2711c', preco: 0 },
      { id: 'tomateCereja', nome: 'Tomate cereja', cor: '#d92f24', preco: 0 },
      { id: 'brocolis', nome: 'Brócolis', cor: '#3f7d33', preco: 0 },
      { id: 'salmaoSkin', nome: 'Salmão skin', cor: '#8a6a4a', preco: 0 },
      { id: 'creamCheese', nome: 'Cream cheese', cor: '#fbf6e8', preco: 0 },
      { id: 'shimeji', nome: 'Shitake e shimeji', cor: '#8a5a36', preco: 0 },
      { id: 'kani', nome: 'Kani', cor: '#e0482f', preco: 0 },
      { id: 'kaniEmpanado', nome: 'Kani empanado', cor: '#d9973c', preco: 0 },
      { id: 'bolinhoSalmao', nome: 'Bolinho de salmão', cor: '#d08a30', preco: 0 },
      { id: 'bolinhoAtum', nome: 'Bolinho de atum (1 un)', cor: '#a86a26', preco: 0 },
      { id: 'morango', nome: 'Morango', cor: '#d42a36', preco: 0 },
      { id: 'abacaxi', nome: 'Abacaxi', cor: '#ffdc4a', preco: 0 },
      { id: 'manga', nome: 'Manga', cor: '#ffb627', preco: 0 },
      { id: 'abacate', nome: 'Abacate', cor: '#a4c46c', preco: 0 },
      { id: 'cebolaCaramelizada', nome: 'Cebola caramelizada', cor: '#9a5a1c', preco: 0 },
      { id: 'milhoCrocante', nome: 'Milho crocante', cor: '#e0962a', preco: 0 },
      { id: 'crispyCouve', nome: 'Crispy de couve', cor: '#2f5d34', preco: 0 },
      { id: 'crispyAlho', nome: 'Crispy de alho-poró', cor: '#d6a94e', preco: 0 },
      { id: 'crispyBatata', nome: 'Crispy de batata doce', cor: '#d9682a', preco: 0 },
      { id: 'chipsBatata', nome: 'Chips de batata doce', cor: '#e8a23c', preco: 0 },
      { id: 'amendoas', nome: 'Amêndoas', cor: '#e4c796', preco: 0 },
      { id: 'alga', nome: 'Alga marinha', cor: '#1f4a30', preco: 0 },
    ],
  },
  {
    id: 'molho',
    titulo: 'Molho',
    camada: 'molho',
    minimo: 1,
    maximo: 1,
    opcoes: [
      { id: 'shoyu', nome: 'Shoyu', cor: '#3b1c0d', preco: 0 },
      { id: 'tare', nome: 'Tarê', cor: '#6e320c', preco: 0, consistencia: 'grosso' },
      { id: 'tareMaracuja', nome: 'Tarê de maracujá', cor: '#d98a12', preco: 0, curto: 'Maracujá', consistencia: 'grosso' },
      { id: 'molhoOstras', nome: 'Molho de ostras', cor: '#4a2a14', preco: 0, curto: 'Ostras', consistencia: 'grosso' },
      { id: 'mostardaMel', nome: 'Mostarda e mel', cor: '#e0a81c', preco: 0, curto: 'Mostarda', consistencia: 'cremoso' },
      { id: 'sourCream', nome: 'Sour cream', cor: '#f4efe0', preco: 0, consistencia: 'cremoso' },
      { id: 'geleiaPimenta', nome: 'Geleia de pimenta', cor: '#c0301c', preco: 0, curto: 'Pimenta', consistencia: 'grosso' },
    ],
  },
  {
    id: 'cortesia',
    titulo: 'Cortesia da casa',
    camada: 'crocante',
    minimo: 0,
    maximo: 2,
    opcoes: [
      { id: 'gergelim', nome: 'Gergelim', cor: '#e8d6a8', preco: 0 },
      { id: 'cebolinha', nome: 'Cebolinha', cor: '#4f9a34', preco: 0 },
    ],
  },
]

export const precoAPartirDe = 45

// Quantas escolhas cada etapa aceita.
export const limites = (etapa: Etapa, _selecao: Selecao) => ({
  minimo: etapa.minimo,
  maximo: etapa.maximo,
})

// Nesta loja todas as opções valem para qualquer poke.
export const disponivel = (_etapa: Etapa, _id: string, _selecao: Selecao) => true

export const precoDoPoke = (selecao: Selecao) =>
  etapas
    .flatMap((etapa) => etapa.opcoes.filter((opcao) => selecao[etapa.id]?.includes(opcao.id)))
    .reduce((soma, item) => soma + item.preco, 0)
