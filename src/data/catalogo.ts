// Ferramentas para escrever o cardápio de produtos.

export type TipoPeca =
  | 'nigiriSalmao'
  | 'nigiriAtum'
  | 'nigiriCamarao'
  | 'nigiriMacaricado'
  | 'hossomaki'
  | 'uramaki'
  | 'joe'
  | 'sashimi'
  | 'sashimiFlambado'
  | 'joeFlambado'
  | 'uramakiCapa'
  | 'uramakiFlambado'
  | 'uramakiGrelhado'
  | 'uramakiSkin'
  | 'uramakiEmpanado'
  | 'hotRoll'
  | 'hotRollCamarao'
  | 'hotDoce'
  | 'temaki'
  | 'temakiAtum'
  | 'temakiCamarao'
  | 'temakiHot'
  | 'temakiFlambado'
  | 'temakiFlambadoCamarao'
  | 'temakiChefe'

export type Peca = { tipo: TipoPeca; quantidade: number }

export type Produto = {
  id: string
  nome: string
  descricao?: string
  preco: number
  aPartir?: boolean // o preço muda conforme a opção escolhida na loja
  destaque?: string // texto da faixa colorida
  cor?: string
  pecas?: Peca[] // quando existe, o item tem visualização em 3D
  formato?: 'barca' // servido na barca, em vez da tábua
}

export type Categoria = { id: string; nome: string; nota?: string; itens: Produto[] }

export const apelido = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

type Item = Omit<Produto, 'id'>

export const item = (nome: string, preco: number, extra: Omit<Item, 'nome' | 'preco'> = {}): Item => ({
  nome,
  preco,
  ...extra,
})

export const pecas = (...lista: [TipoPeca, number][]): Peca[] =>
  lista.map(([tipo, quantidade]) => ({ tipo, quantidade }))

export const categoria = (nome: string, itens: Item[], nota?: string): Categoria => {
  const id = apelido(nome)
  // O id leva a categoria porque o mesmo prato pode aparecer em duas.
  return { id, nome, nota, itens: itens.map((i) => ({ ...i, id: id + '/' + apelido(i.nome) })) }
}
