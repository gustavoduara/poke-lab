import {
  CanvasTexture,
  DoubleSide,
  FrontSide,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  ShaderChunk,
  Vector3,
  type Texture,
} from 'three'
import { celulas, degrau, limitar, misturar, nuvem, ruido } from './ruido'

// As superfícies da comida: cada uma tem a cor, o relevo e o jeito de receber a luz.
// As texturas são calculadas ponto a ponto, só quando o ingrediente aparece.

type RGB = [number, number, number]
type Ponto = { cor: RGB; altura: number }
type Pintar = (u: number, v: number, saida: Ponto) => void

type Superficie = {
  lado?: number // pixels da textura
  pintar: Pintar
  relevo: number // quanto os altos e baixos aparecem
  aspereza: number // 0 espelha, 1 é fosco
  verniz?: number // película molhada por cima
  luz?: RGB // quanto de luz atravessa a comida, em cada cor
  doisLados?: boolean
  fixa?: boolean // a textura tem desenho com lugar certo (o corte do tomate, por exemplo)
}

function por(saida: Ponto, a: RGB, b: RGB, t: number, altura: number) {
  saida.cor[0] = misturar(a[0], b[0], t)
  saida.cor[1] = misturar(a[1], b[1], t)
  saida.cor[2] = misturar(a[2], b[2], t)
  saida.altura = altura
}
function cobrir(saida: Ponto, cor: RGB, t: number) {
  saida.cor[0] = misturar(saida.cor[0], cor[0], t)
  saida.cor[1] = misturar(saida.cor[1], cor[1], t)
  saida.cor[2] = misturar(saida.cor[2], cor[2], t)
}

const VOLTA = Math.PI * 2

// Lâminas de músculo separadas por veios de gordura, em zigue-zague suave.
function carneEmLaminas(
  { fundo, claro, gordura }: { fundo: RGB; claro: RGB; gordura: RGB },
  veios: number,
  largura: number,
  forca: number,
): Pintar {
  return (u, v, saida) => {
    const zigue = Math.cos(v * VOLTA) * 0.045 + Math.cos(v * VOLTA * 2 + 1) * 0.018
    const torto = (nuvem(u, v, 3, 3, 3, 5) - 0.5) * 0.17
    const desigual = Math.sin((u + 0.07) * VOLTA * 2) * 0.022
    const passo = (((u + zigue + torto + desigual) * veios) % 1 + 1) % 1
    const distancia = Math.min(passo, 1 - passo)
    const grossura = largura * (0.35 + 1.1 * ruido(u * veios, v * 5, veios, 5, 31))
    const nucleo = 1 - degrau(grossura * 0.1, grossura, distancia)
    const halo = 1 - degrau(0, grossura * 3.2, distancia)
    const fibra = nuvem(u, v, 46, 7, 2, 9)
    const mancha = nuvem(u, v, 4, 4, 4, 23)
    por(saida, fundo, claro, limitar(mancha * 0.75 + fibra * 0.3 + (passo - 0.5) * 0.25), 0)
    cobrir(saida, gordura, limitar(halo * 0.34 * forca + nucleo * 0.5 * forca))
    saida.altura = Math.sin(passo * Math.PI) * 0.4 + fibra * 0.34 + nuvem(u, v, 24, 24, 2, 61) * 0.3 + mancha * 0.2
  }
}

// Farinha de rosca frita: grãos de vários tamanhos, dourados e tostados.
const empanado = (vezes: number): Pintar => (u, v, saida) => {
  // as migalhas não têm contorno redondo: o ruído entorta cada uma
  const tu = u + (nuvem(u, v, vezes, vezes, 2, 61) - 0.5) * (1.1 / vezes)
  const tv = v + (nuvem(u, v, vezes, vezes, 2, 67) - 0.5) * (1.1 / vezes)
  const [d1, , tom] = celulas(tu, tv, vezes, 3)
  const [d2, , tom2] = celulas(tu, tv, vezes * 2, 11)
  const mancha = nuvem(u, v, 3, 3, 3, 41)
  // só algumas das grandes; o resto é farinha miúda
  const grao = Math.max(tom > 0.6 ? 1 - d1 * 1.3 : 0, (1 - d2 * 1.15) * (0.45 + tom2 * 0.3))
  por(saida, [178, 116, 58], [238, 198, 128], limitar(grao * 0.8 + tom * 0.35 + (mancha - 0.5) * 0.7), 0)
  cobrir(saida, [255, 236, 190], limitar((tom2 - 0.6) * 2.4) * limitar(grao * 1.3))
  cobrir(saida, [138, 78, 34], limitar((0.3 - grao) * 1.5) * 0.6)
  cobrir(saida, [150, 82, 34], degrau(0.56, 0.8, mancha) * 0.45)
  saida.altura = limitar(grao) * 1.0 + tom * 0.25
}

// O corte do tomate e do morango usa a metade direita da textura; a casca, a esquerda.
function corteDoTomate(x: number, y: number, saida: Ponto) {
  const r = Math.hypot(x, y)
  const angulo = Math.atan2(y, x)
  const tremor = (nuvem(x * 0.5 + 0.5, y * 0.5 + 0.5, 6, 6, 3, 3) - 0.5) * 0.12
  por(saida, [214, 44, 30], [232, 78, 54], limitar(nuvem(x * 0.5 + 0.5, y * 0.5 + 0.5, 9) * 1.2 - 0.1), 0.62)
  // três lojas de sementes em volta do miolo claro
  const loja = Math.abs(Math.sin(angulo * 1.5 + 0.4))
  const dentro =
    degrau(0.16, 0.3, r + tremor) * (1 - degrau(0.7, 0.8, r + tremor)) * degrau(0.3, 0.52, loja - (0.7 - r) * 0.12)
  cobrir(saida, [206, 62, 26], dentro * 0.85)
  saida.altura -= dentro * 0.34
  const [d, , tom] = celulas(x * 0.5 + 0.5, y * 0.5 + 0.5, 11, 57)
  const semente = dentro * (1 - degrau(0.2, 0.34, d)) * (tom > 0.35 ? 1 : 0)
  cobrir(saida, [246, 206, 122], semente * 0.95)
  saida.altura += semente * 0.4
  cobrir(saida, [247, 150, 112], (1 - degrau(0.06, 0.24, r + tremor)) * 0.75)
  cobrir(saida, [196, 24, 18], degrau(0.86, 0.97, r))
}

function corteDoMorango(x: number, y: number, saida: Ponto) {
  // o miolo acompanha o contorno: mais largo perto do cabinho
  const r = Math.hypot(x * 1.08, (y - 0.08) * 0.94)
  const angulo = Math.atan2(y - 0.08, x)
  const raios = nuvem((angulo / VOLTA + 1) % 1, 0.5, 34, 1, 2, 7)
  por(saida, [232, 62, 48], [218, 38, 34], degrau(0.55, 0.95, r), 0.5)
  cobrir(saida, [246, 142, 118], (1 - degrau(0.2, 0.74, r)) * 0.75)
  cobrir(saida, [255, 226, 208], limitar((raios - 0.45) * 2.4) * degrau(0.1, 0.3, r) * (1 - degrau(0.5, 0.82, r)) * 0.75)
  cobrir(saida, [255, 236, 222], (1 - degrau(0.05, 0.25, Math.hypot(x * 2.1, (y - 0.08) * 0.75))) * 0.9)
  cobrir(saida, [190, 18, 26], degrau(0.88, 1, r) * 0.8)
  saida.altura += (raios - 0.5) * 0.2
}

export const superficies = {
  salmao: {
    lado: 512,
    pintar: carneEmLaminas({ fundo: [238, 122, 72], claro: [252, 168, 118], gordura: [255, 226, 202] }, 6, 0.15, 1),
    relevo: 1.6,
    aspereza: 0.3,
    verniz: 0.6,
    luz: [0.5, 0.2, 0.1],
  },
  atum: {
    lado: 512,
    pintar: carneEmLaminas({ fundo: [178, 62, 72], claro: [220, 116, 116], gordura: [240, 172, 164] }, 4, 0.09, 0.5),
    relevo: 1.4,
    aspereza: 0.3,
    verniz: 0.5,
    luz: [0.42, 0.1, 0.1],
  },
  grelhado: {
    pintar: (u, v, saida) => {
      const fibra = nuvem(u, v, 40, 8, 3, 9)
      const mancha = nuvem(u, v, 4, 4, 4, 61)
      por(saida, [226, 186, 134], [250, 226, 188], fibra, fibra * 0.5 + mancha * 0.5)
      cobrir(saida, [186, 104, 42], degrau(0.42, 0.62, mancha) * 0.85)
      cobrir(saida, [104, 50, 18], degrau(0.58, 0.78, mancha + (fibra - 0.5) * 0.2))
    },
    relevo: 1.6,
    aspereza: 0.38,
    verniz: 0.45,
    luz: [0.25, 0.14, 0.08],
  },
  empanado: { lado: 512, pintar: empanado(24), relevo: 2.7, aspereza: 0.72 },
  empanadoFino: { lado: 512, pintar: empanado(32), relevo: 2.2, aspereza: 0.68 },
  // Quase branca, com fibras finas: a cor vem da forma (manga, abacaxi, abacate...).
  fibra: {
    pintar: (u, v, saida) => {
      const fibra = nuvem(u, v, 34, 5, 3, 9)
      const mancha = nuvem(u, v, 3, 3, 4, 51)
      por(saida, [236, 230, 220], [255, 255, 255], limitar(fibra * 0.45 + mancha * 0.75), fibra * 0.55 + mancha * 0.5)
    },
    relevo: 0.8,
    aspereza: 0.32,
    verniz: 0.4,
    luz: [0.45, 0.32, 0.08],
  },
  // Lisa, com variação leve de tom.
  lisa: {
    pintar: (u, v, saida) => {
      const mancha = nuvem(u, v, 4, 4, 5, 77)
      por(saida, [226, 222, 214], [255, 255, 255], limitar(mancha * 1.4 - 0.1), mancha)
    },
    relevo: 0.7,
    aspereza: 0.36,
    verniz: 0.3,
    luz: [0.28, 0.24, 0.18],
  },
  // Lisa e bem brilhante: cebola, molhos, compotas.
  molhada: {
    pintar: (u, v, saida) => {
      const mancha = nuvem(u, v, 5, 5, 4, 13)
      por(saida, [220, 214, 206], [255, 255, 255], limitar(mancha * 1.3), mancha)
    },
    relevo: 0.8,
    aspereza: 0.2,
    verniz: 0.8,
    luz: [0.4, 0.3, 0.3],
  },
  // Seca e irregular: castanhas, grãos torrados, fritos finos.
  seca: {
    pintar: (u, v, saida) => {
      const grao = nuvem(u, v, 24, 24, 2, 5)
      const mancha = nuvem(u, v, 4, 4, 4, 87)
      por(saida, [188, 170, 146], [255, 255, 255], limitar(mancha * 0.9 + grao * 0.35), grao * 0.7 + mancha * 0.5)
    },
    relevo: 1.4,
    aspereza: 0.62,
    luz: [0.2, 0.14, 0.06],
  },
  // Arroz cozido: branco, úmido e quase sem sombra, porque a luz atravessa o grão.
  arroz: {
    pintar: (u, v, saida) => {
      const mancha = nuvem(u, v, 6, 6, 3, 29)
      por(saida, [238, 234, 224], [255, 254, 250], mancha, mancha)
    },
    lado: 64,
    relevo: 0.3,
    aspereza: 0.4,
    verniz: 0.25,
    luz: [0.65, 0.6, 0.52],
  },
  creme: {
    pintar: (u, v, saida) => {
      const mancha = nuvem(u, v, 5, 5, 4, 19)
      por(saida, [246, 238, 220], [255, 253, 245], mancha, mancha)
    },
    relevo: 0.5,
    aspereza: 0.42,
    verniz: 0.15,
    luz: [0.4, 0.34, 0.26],
  },
  pepino: {
    pintar: (u, v, saida) => {
      const x = u * 2 - 1
      const y = v * 2 - 1
      const r = Math.hypot(x, y)
      const angulo = Math.atan2(y, x)
      const fio = nuvem((angulo / VOLTA + 1) % 1, 0.5, 40, 1, 2, 3)
      por(saida, [206, 224, 160], [226, 238, 190], fio, 0.5 + fio * 0.1)
      // três gomos de sementes, mais transparentes
      const gomo = degrau(0.35, 0.75, Math.abs(Math.sin(angulo * 1.5)))
      const faixa = degrau(0.1, 0.24, r) * (1 - degrau(0.5, 0.62, r))
      cobrir(saida, [176, 204, 122], faixa * gomo * 0.65)
      const semente = faixa * gomo * (1 - degrau(0.1, 0.42, Math.abs(((angulo * 4.2 + r * 0.6) % 1 + 1) % 1 - 0.5))) * degrau(0.24, 0.34, r)
      cobrir(saida, [244, 248, 222], semente * 0.7)
      cobrir(saida, [142, 184, 88], degrau(0.72, 0.9, r) * 0.6)
      cobrir(saida, [38, 84, 34], degrau(0.92, 0.985, r))
      saida.altura += semente * 0.3 - faixa * gomo * 0.2
    },
    relevo: 0.9,
    aspereza: 0.22,
    verniz: 0.7,
    luz: [0.4, 0.5, 0.25],
    fixa: true,
  },
  tomate: {
    lado: 512,
    pintar: (u, v, saida) => {
      if (u < 0.5) {
        const mancha = nuvem(u, v, 4, 4, 3, 7)
        por(saida, [186, 18, 14], [224, 44, 28], mancha, 0.5)
      } else corteDoTomate((u - 0.75) * 4, (v - 0.5) * 2, saida)
    },
    relevo: 2,
    aspereza: 0.16,
    verniz: 0.8,
    luz: [0.42, 0.1, 0.06],
    fixa: true,
  },
  morango: {
    lado: 512,
    pintar: (u, v, saida) => {
      if (u >= 0.5) return corteDoMorango((u - 0.75) * 4, (v - 0.5) * 2, saida)
      const [d, , tom] = celulas(u * 2, v, 11, 5)
      por(saida, [176, 12, 22], [222, 34, 34], limitar(v * 0.6 + d * 0.5), 0.4 + limitar(d) * 0.6)
      const semente = 1 - degrau(0.1, 0.19, d)
      cobrir(saida, tom > 0.5 ? [244, 204, 98] : [226, 170, 62], semente)
      saida.altura += semente * 0.35
    },
    relevo: 1.8,
    aspereza: 0.24,
    verniz: 0.65,
    luz: [0.5, 0.14, 0.1],
    fixa: true,
  },
  folha: {
    pintar: (u, v, saida) => {
      const lado = Math.abs(v - 0.5) * 2
      const nervura = 1 - degrau(0.02, 0.09 * (1.15 - u), lado)
      // nervuras que saem do meio em direção à borda
      const ramo = (((u * 7 - lado * 1.6) % 1) + 1) % 1
      const galho = (1 - degrau(0.03, 0.13, Math.min(ramo, 1 - ramo))) * (1 - lado * 0.7)
      const rede = nuvem(u, v, 16, 16, 3, 3)
      const mancha = nuvem(u, v, 4, 4, 3, 33)
      por(saida, [176, 186, 160], [232, 238, 222], limitar(rede * 0.5 + mancha * 0.7), 0.4 + rede * 0.6)
      cobrir(saida, [255, 255, 246], limitar(nervura * 0.85 + galho * 0.4))
      saida.altura -= nervura * 0.5 + galho * 0.35
    },
    relevo: 1.5,
    aspereza: 0.42,
    verniz: 0.12,
    luz: [0.5, 0.65, 0.2],
    doisLados: true,
    fixa: true,
  },
  nori: {
    pintar: (u, v, saida) => {
      const grao = nuvem(u, v, 30, 30, 3, 5)
      const mancha = nuvem(u, v, 6, 6, 4, 9)
      por(saida, [10, 18, 14], [40, 56, 40], limitar(mancha * 0.9 + (grao - 0.5) * 0.8), grao + mancha * 0.8)
      cobrir(saida, [74, 92, 66], limitar((grao - 0.68) * 2.4) * 0.5)
    },
    relevo: 1.9,
    aspereza: 0.42,
    luz: [0.05, 0.1, 0.05],
    doisLados: true,
  },
  chips: {
    pintar: (u, v, saida) => {
      const mancha = nuvem(u, v, 4, 4, 4, 15)
      const [d, , tom] = celulas(u, v, 7, 21)
      const bolha = (1 - degrau(0.12, 0.5, d)) * (tom > 0.45 ? 1 : 0)
      por(saida, [214, 190, 160], [255, 255, 255], limitar(mancha * 1.3), mancha * 0.6 + bolha * 0.6)
      cobrir(saida, [176, 122, 70], bolha * 0.4)
    },
    relevo: 2,
    aspereza: 0.46,
    verniz: 0.18,
    luz: [0.5, 0.36, 0.14],
    doisLados: true,
  },
  // Barriga de porco: camadas de carne e gordura com o molho caramelado por cima.
  porco: {
    pintar: (u, v, saida) => {
      const camada = v * 3 + (nuvem(u, v, 4, 3, 3, 3) - 0.5) * 0.7
      const gordura = degrau(0.3, 0.46, Math.abs((((camada % 1) + 1) % 1) - 0.5))
      const fibra = nuvem(u, v, 14, 20, 3, 9)
      const mancha = nuvem(u, v, 5, 5, 4, 71)
      por(saida, [134, 66, 40], [188, 112, 70], fibra, 0.4 + fibra * 0.4)
      cobrir(saida, [246, 214, 164], gordura * 0.8)
      cobrir(saida, [92, 36, 12], degrau(0.46, 0.7, mancha) * 0.75)
      saida.altura += gordura * 0.35
    },
    relevo: 1.6,
    aspereza: 0.24,
    verniz: 0.75,
    luz: [0.35, 0.16, 0.06],
  },
  // Pele de salmão frita: escamas prateadas e bordas douradas.
  pele: {
    pintar: (u, v, saida) => {
      const [d, segundo] = celulas(u, v, 40, 5)
      const mancha = nuvem(u, v, 4, 4, 4, 33)
      por(saida, [118, 98, 78], [176, 152, 120], limitar((segundo - d) * 1.6), limitar(segundo - d) * 0.6 + mancha * 0.4)
      cobrir(saida, [196, 132, 62], degrau(0.42, 0.68, mancha) * 0.85)
      cobrir(saida, [96, 54, 24], degrau(0.62, 0.82, mancha) * 0.7)
    },
    relevo: 1.8,
    aspereza: 0.36,
    verniz: 0.35,
    luz: [0.2, 0.12, 0.05],
    doisLados: true,
  },
  // Buquê do brócolis: pontinhos bem juntos.
  florete: {
    pintar: (u, v, saida) => {
      const [d, , tom] = celulas(u, v, 22, 9)
      const mancha = nuvem(u, v, 4, 4, 3, 3)
      por(saida, [96, 104, 80], [236, 246, 206], limitar((1 - d) * 0.75 + tom * 0.3 + (mancha - 0.5) * 0.5), 1 - limitar(d))
    },
    relevo: 3,
    aspereza: 0.6,
    luz: [0.12, 0.2, 0.05],
  },
} satisfies Record<string, Superficie>

export type NomeDaSuperficie = keyof typeof superficies

type Mapas = { cor: Texture; relevo: Texture }
const mapas = new Map<string, Mapas>()
const LADO_LEVE = 256 // no modo leve as texturas grandes encolhem: são pintadas ponto a ponto

function emTextura(tela: HTMLCanvasElement, cor: boolean) {
  const textura = new CanvasTexture(tela)
  textura.wrapS = textura.wrapT = RepeatWrapping
  textura.colorSpace = cor ? SRGBColorSpace : NoColorSpace
  textura.anisotropy = 4
  return textura
}

// Pinta a cor e, a partir da altura de cada ponto, o mapa de relevo.
export function mapasDe(nome: NomeDaSuperficie, leve = false): Mapas {
  const { pintar, lado: inteiro = 256, relevo } = superficies[nome] as Superficie
  const lado = leve ? Math.min(LADO_LEVE, inteiro) : inteiro
  const chave = `${nome}|${lado}`
  const prontos = mapas.get(chave)
  if (prontos) return prontos
  const alturas = new Float32Array(lado * lado)
  const telas = [0, 1].map(() => {
    const tela = document.createElement('canvas')
    tela.width = tela.height = lado
    return tela
  })
  const contextos = telas.map((tela) => tela.getContext('2d')!)
  const [cor, normal] = contextos.map((ctx) => ctx.createImageData(lado, lado))
  const ponto: Ponto = { cor: [0, 0, 0], altura: 0 }
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      const i = y * lado + x
      pintar(x / lado, 1 - (y + 0.5) / lado, ponto)
      alturas[i] = ponto.altura
      cor.data[i * 4] = ponto.cor[0]
      cor.data[i * 4 + 1] = ponto.cor[1]
      cor.data[i * 4 + 2] = ponto.cor[2]
      cor.data[i * 4 + 3] = 255
    }
  }
  const forca = relevo * (lado / 256) * 1.6
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      const i = y * lado + x
      const dx = (alturas[y * lado + ((x + 1) % lado)] - alturas[y * lado + ((x + lado - 1) % lado)]) * forca
      const dy = (alturas[((y + lado - 1) % lado) * lado + x] - alturas[((y + 1) % lado) * lado + x]) * forca
      const n = 1 / Math.sqrt(dx * dx + dy * dy + 1)
      normal.data[i * 4] = (-dx * n * 0.5 + 0.5) * 255
      normal.data[i * 4 + 1] = (-dy * n * 0.5 + 0.5) * 255
      normal.data[i * 4 + 2] = (n * 0.5 + 0.5) * 255
      normal.data[i * 4 + 3] = 255
    }
  }
  contextos[0].putImageData(cor, 0, 0)
  contextos[1].putImageData(normal, 0, 0)
  const novos = { cor: emTextura(telas[0], true), relevo: emTextura(telas[1], false) }
  mapas.set(chave, novos)
  return novos
}

const LUZ_ORIGINAL = 'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );'
const LUZ_QUE_ATRAVESSA = /* glsl */ `
	// A luz contorna a comida: passa um pouco da linha da sombra, mais no vermelho.
	vec3 contorno = saturate( ( vec3( dot( geometryNormal, directLight.direction ) ) + uLuz ) / ( 1.0 + uLuz ) );
	reflectedLight.directDiffuse += contorno * directLight.color * diffuseBRDF * ( 1.0 - F );`

type Opcoes = { tinta: boolean; varia: boolean; luz: RGB }

// Acrescenta ao material do three: a luz que atravessa, as manchas pintadas na forma
// ("tinta") e um pedaço diferente da textura para cada cópia.
export function temperar(material: MeshStandardMaterial, { tinta, varia, luz }: Opcoes) {
  const uLuz = { value: new Vector3(...luz) }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLuz = uLuz
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${tinta ? 'attribute vec4 tinta;\nvarying vec4 vTinta;' : ''}`)
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
        ${tinta ? 'vTinta = tinta;' : ''}
        ${
          varia
            ? `#ifdef USE_INSTANCING
          vec2 pulo = fract( instanceMatrix[ 3 ].xz * 3.7 + 0.13 );
          vMapUv += pulo;
          #ifdef USE_NORMALMAP
            vNormalMapUv += pulo;
          #endif
        #endif`
            : ''
        }`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec3 uLuz;\n${tinta ? 'varying vec4 vTinta;' : ''}`)
      .replace(
        '#include <lights_physical_pars_fragment>',
        ShaderChunk.lights_physical_pars_fragment.replace(LUZ_ORIGINAL, LUZ_QUE_ATRAVESSA),
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>\n${tinta ? 'diffuseColor.rgb = mix( diffuseColor.rgb, vTinta.rgb, vTinta.a );' : ''}`,
      )
  }
  material.customProgramCacheKey = () => `comida-${tinta}-${varia}`
  return material
}

const materiais = new Map<string, MeshStandardMaterial>()

// Um material por superfície, dividido entre todos os ingredientes que a usam.
export function materialDe(nome: NomeDaSuperficie, leve: boolean) {
  const chave = `${nome}|${leve}`
  let material = materiais.get(chave)
  if (!material) {
    const { aspereza, verniz = 0, luz = [0, 0, 0], doisLados, fixa } = superficies[nome] as Superficie
    const { cor, relevo } = mapasDe(nome, leve)
    const comum = {
      map: cor,
      normalMap: relevo,
      roughness: aspereza,
      vertexColors: true,
      side: doisLados ? DoubleSide : FrontSide,
    }
    material =
      leve || !verniz
        ? new MeshStandardMaterial({ ...comum, roughness: aspereza * (leve && verniz ? 0.85 : 1) })
        : new MeshPhysicalMaterial({ ...comum, clearcoat: verniz, clearcoatRoughness: 0.18 })
    temperar(material, { tinta: true, varia: !fixa, luz })
    materiais.set(chave, material)
  }
  return material
}
