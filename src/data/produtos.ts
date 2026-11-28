import { categoria, item, pecas, type Produto } from './catalogo'

export const categorias = [
  categoria('Combinados', [
    item('Combinado Maçaricado', 54.9, {
      descricao: 'O salmão é selado na hora pelo maçarico, com uramaki e joe.',
      destaque: 'Feito no fogo',
      cor: '#c2452b',
      pecas: pecas(['nigiriMacaricado', 4], ['uramaki', 4], ['joe', 4]),
    }),
    item('Combinado Clássico', 56.9, {
      destaque: 'Mais pedido',
      cor: '#a96f00',
      pecas: pecas(['hossomaki', 4], ['uramaki', 4], ['nigiriSalmao', 4], ['nigiriAtum', 2], ['nigiriCamarao', 2]),
    }),
    item('Combinado Salmão', 62.9, {
      destaque: 'Sugestão da casa',
      cor: '#6d4fd0',
      pecas: pecas(['sashimi', 4], ['joe', 4], ['nigiriSalmao', 4], ['uramaki', 4]),
    }),
  ]),
  categoria('Peças', [
    item('Nigiri maçaricado', 24.9, { pecas: pecas(['nigiriMacaricado', 4]) }),
    item('Nigiri de salmão', 19.9, { pecas: pecas(['nigiriSalmao', 4]) }),
    item('Nigiri de atum', 22.9, { pecas: pecas(['nigiriAtum', 4]) }),
    item('Nigiri de camarão', 21.9, { pecas: pecas(['nigiriCamarao', 4]) }),
    item('Uramaki Filadélfia', 26.9, { pecas: pecas(['uramaki', 8]) }),
    item('Hossomaki de salmão', 19.9, { pecas: pecas(['hossomaki', 8]) }),
    item('Joe de salmão', 25.9, { pecas: pecas(['joe', 4]) }),
    item('Sashimi de salmão', 27.9, { pecas: pecas(['sashimi', 5]) }),
  ]),
]

const porId = new Map<string, Produto>(categorias.flatMap((c) => c.itens).map((p) => [p.id, p]))

export const produtoPorId = (id: string) => porId.get(id)
