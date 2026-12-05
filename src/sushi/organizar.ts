import type { SushiProduto, TipoPeca } from '../data/sushi'

export type PecaNaTabua = {
  chave: string
  tipo: TipoPeca
  semente: number
  posicao: [number, number]
  giro: number
}

type Grupo = { tipo: TipoPeca; quantidade: number }

const ehLonga = (tipo: TipoPeca) => tipo.startsWith('nigiri') || tipo.startsWith('sashimi')
const ehCone = (tipo: TipoPeca) => tipo.startsWith('temaki')
const larguraDe = (tipo: TipoPeca) => (ehCone(tipo) ? 1.85 : ehLonga(tipo) ? 0.66 : 0.76)

// Nigiris e sashimis ficam atravessados, por isso a fileira deles é mais funda.
const medirFileira = (fileira: Grupo[]) => ({
  largura: fileira.reduce((soma, g) => soma + g.quantidade * larguraDe(g.tipo), 0),
  profundidade: fileira.some((g) => ehCone(g.tipo)) ? 1.25 : fileira.some((g) => ehLonga(g.tipo)) ? 1.18 : 0.9,
})

// Todas as formas de dividir os tipos, na ordem, em fileiras (no máximo três).
function divisoes(grupos: Grupo[], restantes = 3): Grupo[][][] {
  const opcoes: Grupo[][][] = [[grupos]]
  if (restantes === 1) return opcoes
  for (let corte = 1; corte < grupos.length; corte++) {
    for (const resto of divisoes(grupos.slice(corte), restantes - 1)) {
      opcoes.push([grupos.slice(0, corte), ...resto])
    }
  }
  return opcoes
}

// Escolhe a divisão em que a tábua fica com um formato bom de ver (mais larga que funda).
function melhorDivisao(grupos: Grupo[]) {
  const nota = (fileiras: Grupo[][]) => {
    const medidas = fileiras.map(medirFileira)
    const largura = Math.max(...medidas.map((m) => m.largura))
    const profundidade = medidas.reduce((soma, m) => soma + m.profundidade, 0)
    return Math.abs(Math.log(largura / profundidade / 1.45))
  }
  return divisoes(grupos).reduce((melhor, atual) => (nota(atual) < nota(melhor) ? atual : melhor))
}

// Arruma as peças em fileiras: cada tipo fica junto, como em um combinado de verdade.
export function organizar(sushi: SushiProduto) {
  // Um produto de um só tipo, com muitas peças, é repartido em duas fileiras.
  const [unico] = sushi.pecas
  const grupos =
    sushi.pecas.length === 1 && unico.quantidade > 5
      ? [
          { tipo: unico.tipo, quantidade: Math.ceil(unico.quantidade / 2) },
          { tipo: unico.tipo, quantidade: Math.floor(unico.quantidade / 2) },
        ]
      : sushi.pecas

  const fileiras = melhorDivisao(grupos)
  const medidas = fileiras.map(medirFileira)
  const profundidade = medidas.reduce((soma, m) => soma + m.profundidade, 0)
  const largura = Math.max(...medidas.map((m) => m.largura))

  const pecas: PecaNaTabua[] = []
  let z = -profundidade / 2
  fileiras.forEach((fileira, f) => {
    const tipos = fileira.flatMap((g) => Array<TipoPeca>(g.quantidade).fill(g.tipo))
    let x = -medidas[f].largura / 2
    tipos.forEach((tipo, i) => {
      const passo = larguraDe(tipo)
      pecas.push({
        chave: `${f}-${i}`,
        tipo,
        semente: 700 + f * 97 + i * 13,
        posicao: [x + passo / 2, z + medidas[f].profundidade / 2],
        // As peças compridas ficam quase em pé na tábua, levemente inclinadas.
        // O cone fica com a boca voltada um pouco para quem olha.
        giro: ehCone(tipo) ? -0.55 : ehLonga(tipo) ? Math.PI / 2 - 0.35 : (i % 3) * 0.5,
      })
      x += passo
    })
    z += medidas[f].profundidade
  })

  return { pecas, largura: largura + 1.15, profundidade: profundidade + 0.55 }
}

// Na barca, cada tipo ocupa colunas atravessadas, da proa (x positivo) para a popa.
export function organizarNaBarca(sushi: SushiProduto) {
  const POR_COLUNA = 5
  const ESPACO = 0.75 // entre as peças de uma coluna
  const ENTRE_TIPOS = 0.14
  const colunas: { tipo: TipoPeca; quantidade: number; largura: number }[] = []
  for (const { tipo, quantidade } of sushi.pecas) {
    const total = Math.ceil(quantidade / POR_COLUNA)
    for (let c = 0; c < total; c++) {
      colunas.push({
        tipo,
        quantidade: Math.floor(quantidade / total) + (c < quantidade % total ? 1 : 0),
        largura: tipo === 'hossomaki' ? 0.68 : 0.76,
      })
    }
  }
  const novoTipo = (i: number) => i > 0 && colunas[i - 1].tipo !== colunas[i].tipo
  const comprimento = colunas.reduce((soma, coluna, i) => soma + coluna.largura + (novoTipo(i) ? ENTRE_TIPOS : 0), 0)

  const pecas: PecaNaTabua[] = []
  let x = comprimento / 2
  colunas.forEach((coluna, i) => {
    if (novoTipo(i)) x -= ENTRE_TIPOS
    for (let j = 0; j < coluna.quantidade; j++) {
      const semente = 900 + i * 31 + j * 7
      pecas.push({
        chave: `${i}-${j}`,
        tipo: coluna.tipo,
        semente,
        posicao: [x - coluna.largura / 2, (j - (coluna.quantidade - 1) / 2) * ESPACO],
        giro: (semente % 13) * 0.48,
      })
    }
    x -= coluna.largura
  })
  return pecas
}
