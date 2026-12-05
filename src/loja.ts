// Tudo o que muda de uma loja para outra fica aqui, no cardápio e em tema.css.
export const loja = {
  id: 'okidelivery',
  nome: 'Oki Delivery',
  endereco: 'Rua Jerônimo Coelho, 49 · Centro, Lages - SC',
  // o aviso de aberto ou fechado fica em horario.ts
  prazoEntrega: 'Entrega em 45 a 55 min',
  prazoRetirada: 'Retirada no balcão, sem taxa',
  taxaEntrega: null as number | null, // null: calculada pelo endereço
  rodape: 'Oki Delivery · versão de demonstração do novo site. Os pedidos não são enviados.',
  instagram: 'https://www.instagram.com/okidelivery/',
  sobre: [
    'Poke, sushi e oniguiri para entrega ou retirada. OKI, muito mais sabor!',
    'A loja se apresenta como a primeira casa especializada em poke da região.',
    'Terça a domingo, das 18h às 22h30.',
    'No montador de poke, cada ingrediente escolhido aparece no pote em 3D.',
  ],
  aviso: 'Demonstração: nenhum pedido é enviado nem cobrado. Itens e preços foram copiados do cardápio público em 28/11/2026 e precisam ser confirmados. As ilustrações não são fotos dos pratos.',
  arteDaCapa: 'pokes' as 'pokes' | 'sushi',
  posicaoDoPoke: 0, // em que lugar do cardápio entra a seção de poke
  // oferecidos na sacola, um por categoria que ainda falta no pedido
  sugestoes: [
    'bebidas/coca-cola-350ml',
    'sobremesa/tortinha-chocolatuda',
    'entradas/guioza-suina',
    'bebidas/agua-mineral-500ml',
    'entradas/edamame',
  ],
  // o poke vai numa caixa quadrada de papel, com as porções cobrindo a base
  recipiente: 'caixa' as 'plastico' | 'ceramica' | 'caixa',
  setores: { proteina: 2, complemento: 4 },
  tamanhoDosIngredientes: 1.3,
  // mesa azul pintada a pincel, como o fundo das fotos da loja
  mesa: 'pintada' as 'madeira' | 'pintada',
  tituloDoPoke: 'Monte seu Poke e Pokes da Casa',
  embalagem: {
    caixa: '#fbfbf7',
    lado: '#e3e3da',
    dentro: '#bcbbae',
    aba: '#ffffff',
    letra: '#146c6e',
    seloDaCaixa: 'MUITO MAIS SABOR • ',
    fonte: "'Archivo Black', sans-serif",
    detalhe: '#46d877',
    textoDoDetalhe: '#0d0d0d',
    rotulo: '#146c6e',
    confirmado: 'PEDIDO CONFIRMADO',
    selo: ['PEDIDO', 'FECHADO'],
  },
}

export const textoDaTaxa = () => 'taxa a partir de R$ 7,00'
