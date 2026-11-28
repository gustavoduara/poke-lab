import { categoria, item, pecas, type Produto } from './catalogo'

// Cardápio da Oki Delivery, copiado da página pública de pedidos em 28/11/2026.
// Preços e descrições precisam ser confirmados com a loja antes de publicar.
export const categorias = [
  categoria(
    'Oniguiri', [
    item('Oniguiri Camarão Chipotle', 26.9, { descricao: 'Camarão em molho chipotle, defumado e levemente picante.', oniguiri: 'camaraoChipotle' }),
    item('Oniguiri Atum Spicy', 24.9, { oniguiri: 'atumSpicy' }),
    item('Oniguiri Atum Chipotle', 24.9, { descricao: 'Atum com chipotle, cebolinha e gergelim.', oniguiri: 'atumChipotle' }),
    item('Oniguiri Atum Trufado', 24.9, { descricao: 'Atum com azeite trufado, sal rosa e raspas de limão-siciliano.', oniguiri: 'atumTrufado' }),
    item('Oniguiri Salmão da Casa', 20.9, { descricao: 'Salmão cozido com cream cheese, cebolinha e gergelim.', oniguiri: 'salmaoDaCasa' }),
    item('Oniguiri Salmão com cream cheese', 22.9, { oniguiri: 'salmaoCream' }),
    item('Oniguiri Salmão Trufado', 24.9, { descricao: 'Salmão com azeite trufado, sal rosa e raspas de limão-siciliano.', oniguiri: 'salmaoTrufado' }),
    item('Oniguiri Pupu (porco)', 20.9, { descricao: 'Carne suína com molho Bilabong, cebolinha e gergelim.', oniguiri: 'pupu' }),
    ], 'Bolinho japonês de arroz em formato de triângulo. A embalagem mantém a alga separada para ela chegar crocante.',
  ),
  categoria(
    'Entradas', [
    item('Rolinho primavera banana + chocolate', 17.9),
    item('Rolinho primavera carne bovina + legumes', 19.9),
    item('Rolinho primavera legumes', 16.9),
    item('Rolinho primavera queijo', 19.9),
    item('Rolinho primavera frango com requeijão', 19.9),
    item('Guioza suína', 19.9, { descricao: '4 unidades.' }),
    item('Guioza de legumes', 18.9, { descricao: '4 unidades.' }),
    item('Bolinho de salmão com cream cheese', 18.9),
    item('Bolinho de salmão', 14.9),
    item('Nikuman', 19.9),
    item('Bao de camarão', 32.9),
    item('Bao de salmão', 28.9),
    item('Bao de porco', 26.9),
    item('Edamame', 16.9),
    item('Edamame trufada', 18.9),
    ], 'Depois que você pede, nunca mais fica sem!',
  ),
  categoria(
    'Oki Sushi', [
    item('Uramaki Tradicional 8 peças', 24.9, { aPartir: true, pecas: pecas(['uramaki', 8]) }),
    item('Joe 2 peças', 12, { aPartir: true, pecas: pecas(['joe', 2]) }),
    item('Niguiri 2 peças', 8, { aPartir: true, pecas: pecas(['nigiriSalmao', 2]) }),
    item('Sashimi 5 peças', 28.9, { aPartir: true, pecas: pecas(['sashimi', 5]) }),
    item('Hossomaki 8 peças', 16.9, { aPartir: true, pecas: pecas(['hossomaki', 8]) }),
    item('Temaki', 32.9, { aPartir: true }),
    item('Uramaki Provo', 42.9, { aPartir: true }),
    item('Uramaki Roll', 34.9, { aPartir: true }),
    item('Hot Roll', 15.9, { aPartir: true }),
    item('Hot Especial', 42.9),
    item('Hot roll de chocolate branco e preto', 19.9),
    item('Ceviche de salmão', 48.9, { aPartir: true }),
    item('Tartar de salmão', 52.9, { aPartir: true }),
    item('Combinado Individual 14 peças', 64.9, { aPartir: true }),
    item('Combinado 19 peças', 76.9, { aPartir: true }),
    ],
  ),
  categoria(
    'Oki Roll\'s', [
    item('Oki Roll Hot', 36.9, { aPartir: true }),
    item('Oki Roll Cream Cheese', 36.9, { aPartir: true }),
    item('Oki Roll Shrimp Avocado', 38.9, { aPartir: true }),
    item('Oki Roll Kauai', 34.9, { aPartir: true }),
    item('Oki Roll Spicy Tuna', 36.9, { aPartir: true }),
    item('Oki Cogu Vegan', 34.9, { aPartir: true }),
    ], 'Alga recheada com os ingredientes mais pedidos para montar o poke.',
  ),
  categoria(
    'Sobremesa', [
    item('Tortinha Chocolatuda', 24.9),
    ],
  ),
  categoria(
    'Bebidas', [
    item('Água mineral 500ml', 5),
    item('Água com gás 500ml', 5),
    item('Ice Tea Leão limão', 10.9),
    item('Ice Tea Leão pêssego', 10.9),
    item('Sprite 350ml', 8.9),
    item('Sprite Zero 350ml', 8.9),
    item('Coca-Cola 350ml', 8.9),
    item('Coca-Cola Zero 350ml', 8.9),
    item('Guaraná 350ml', 8.9),
    item('Guaraná Zero 350ml', 8.9),
    item('Schweppes Citrus 350ml', 8.9),
    item('Água tônica 350ml', 8.9),
    item('Água tônica Schweppes Zero 350ml', 8.9),
    item('Coca-Cola 600ml', 12.9),
    item('Coca-Cola Zero 600ml', 12.9),
    item('Guaraná Antarctica 1,5l', 16.9),
    ],
  ),
]

const porId = new Map<string, Produto>(categorias.flatMap((c) => c.itens).map((p) => [p.id, p]))

export const produtoPorId = (id: string) => porId.get(id)
