import { moeda } from './data/moeda'

// Tudo o que muda de uma loja para outra fica aqui, no cardápio e em tema.css.
export const loja = {
  id: 'pokelab',
  nome: 'Poke Lab',
  endereco: 'Rua dos Exemplos, 100 · Centro (endereço fictício)',
  situacao: 'Aberto para pedidos de demonstração',
  prazoEntrega: 'Entrega em até 45 min',
  prazoRetirada: 'Pronto em cerca de 20 min · Sem taxa',
  taxaEntrega: 7 as number | null, // null: calculada pelo endereço
  rodape: 'Poke Lab é um restaurante fictício, criado como projeto de portfólio.',
  instagram: '',
  sobre: [
    'O poke nasceu no Havaí: peixe cru em cubos, temperado e servido de forma simples. As versões em bowl, com arroz e vários acompanhamentos, ganharam o mundo.',
    'A ideia do Poke Lab é mostrar o pedido enquanto ele é montado. Em vez de apenas marcar opções em uma lista, você vê cada ingrediente chegar ao bowl.',
  ],
  aviso: 'O restaurante, o cardápio e os preços são fictícios. Nenhum pedido é enviado e nenhum pagamento é cobrado.',
  arteDaCapa: 'pokes' as 'pokes' | 'sushi',
  posicaoDoPoke: 0, // em que lugar do cardápio entra a seção de poke
  tituloDoPoke: 'Monte seu Poke',
  embalagem: {
    caixa: '#2aa7cf',
    lado: '#1d88ad',
    dentro: '#126079',
    aba: '#47bddf',
    letra: '#0b4d40',
    fonte: 'system-ui, sans-serif',
    detalhe: '#00b4d8',
    textoDoDetalhe: '#0f2942',
    rotulo: '#0096c7',
    confirmado: 'FÓRMULA CONFIRMADA',
    selo: ['FÓRMULA', 'FINALIZADA'],
  },
}

export const textoDaTaxa = () =>
  loja.taxaEntrega === null ? 'taxa calculada pelo endereço' : `+ ${moeda(loja.taxaEntrega)}`
