import { moeda } from './data/moeda'

// Tudo o que muda de uma loja para outra fica aqui, no cardápio e em tema.css.
export const loja = {
  id: 'temakeria',
  nome: 'Temakeria Lages',
  endereco: 'Avenida Marechal Floriano, 326 · Lages',
  // o aviso de aberto ou fechado fica em horario.ts
  // o poke que se monta sozinho no topo da página, como o das fotos da loja
  pokeDaCapa: {
    base: ['meioAMeio'],
    proteina: ['camarao'],
    complementos: ['morango', 'creamCheese', 'manga', 'crispyCouve'],
    molho: ['sourCream'],
    cortesia: ['cebolinha'],
  } as Record<string, string[]>,
  // primeiro destaque abaixo do montador: o combinado servido na barca
  barca: 'vantagens-do-dia/combinado-economico-48-pecas',
  prazoEntrega: 'Entrega e retirada',
  prazoRetirada: 'Retirada no balcão, sem taxa',
  taxaEntrega: null as number | null, // null: calculada pelo endereço
  rodape: 'Temakeria Lages · versão de demonstração do novo site. Os pedidos não são enviados.',
  instagram: 'https://www.instagram.com/temakerialages/',
  sobre: [
    'Sushi e poke em Lages, com cardápio à la carte, entrega e retirada.',
    'Aberto todos os dias, das 18h às 23h30.',
    'No montador de poke, cada ingrediente escolhido aparece no pote em 3D.',
  ],
  aviso: 'Demonstração: nenhum pedido é enviado nem cobrado. Itens e preços foram copiados do cardápio público em 28/11/2026 e precisam ser confirmados. As ilustrações não são fotos dos pratos.',
  arteDaCapa: 'sushi' as 'pokes' | 'sushi',
  posicaoDoPoke: 6, // em que lugar do cardápio entra a seção de poke
  // oferecidos na sacola, um por categoria que ainda falta no pedido
  sugestoes: [
    'bebidas/refrigerantes',
    'sobremesa/biscoito-da-sorte',
    'entradas/sunomono-100g',
    'sobremesa/joe-romeu-e-julieta-5-pecas',
    'bebidas/agua-mineral',
  ],
  // o poke é servido numa tigela de cerâmica, com as porções cobrindo a base
  recipiente: 'ceramica' as 'plastico' | 'ceramica',
  setores: { proteina: 1, complemento: 4 },
  tamanhoDosIngredientes: 1.35,
  tituloDoPoke: 'Monte seu Poke',
  embalagem: {
    caixa: '#1c1c1c',
    lado: '#0e0e0e',
    dentro: '#34302d',
    aba: '#292929',
    letra: '#ffffff',
    fonte: "'Allura', cursive",
    detalhe: '#f2a784',
    textoDoDetalhe: '#161616',
    rotulo: '#b04a2a',
    confirmado: 'PEDIDO CONFIRMADO',
    selo: ['PEDIDO', 'FECHADO'],
  },
}

export const textoDaTaxa = () =>
  loja.taxaEntrega === null ? 'taxa calculada pelo endereço' : `+ ${moeda(loja.taxaEntrega)}`
