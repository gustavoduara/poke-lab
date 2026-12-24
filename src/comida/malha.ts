import { BufferAttribute, BufferGeometry, Color, IcosahedronGeometry, SphereGeometry, Matrix3, Matrix4, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { criarSorteio, degrau, ruido3 } from './ruido'

// Ferramentas para esculpir comida. Toda forma sai daqui com posição, normal, textura (uv),
// "color" (escurece ou tinge) e "tinta" (cobre a textura com outra cor).

export type Trio = [number, number, number]

const cores = new Map<string, Color>()
export function corDe(nome: string) {
  let cor = cores.get(nome)
  if (!cor) cores.set(nome, (cor = new Color(nome)))
  return cor
}
export const entre = (a: string, b: string, t: number) => corDe(a).clone().lerp(corDe(b), Math.min(1, Math.max(0, t)))

function completar(forma: BufferGeometry) {
  const total = forma.getAttribute('position').count
  if (!forma.getAttribute('normal')) forma.computeVertexNormals()
  if (!forma.getAttribute('uv')) forma.setAttribute('uv', new BufferAttribute(new Float32Array(total * 2), 2))
  if (!forma.getAttribute('color')) {
    forma.setAttribute('color', new BufferAttribute(new Float32Array(total * 3).fill(1), 3))
  }
  if (!forma.getAttribute('tinta')) forma.setAttribute('tinta', new BufferAttribute(new Float32Array(total * 4), 4))
  return forma
}

type OpcoesDaGrade = {
  uv?: (u: number, v: number, ponto: Vector3) => [number, number]
  fechada?: boolean // a última coluna encontra a primeira
}

// Superfície feita de fileiras: u anda pelas fileiras, v ao redor delas.
export function grade(
  fileiras: number,
  colunas: number,
  onde: (u: number, v: number, ponto: Vector3) => void,
  { uv, fechada = false }: OpcoesDaGrade = {},
) {
  const posicoes = new Float32Array((fileiras + 1) * (colunas + 1) * 3)
  const texturas = new Float32Array((fileiras + 1) * (colunas + 1) * 2)
  const indices: number[] = []
  const ponto = new Vector3()
  for (let i = 0; i <= fileiras; i++) {
    for (let j = 0; j <= colunas; j++) {
      const n = i * (colunas + 1) + j
      const u = i / fileiras
      const v = j / colunas
      onde(u, fechada && j === colunas ? 0 : v, ponto)
      ponto.toArray(posicoes, n * 3)
      const [s, t] = uv ? uv(u, v, ponto) : [u, v]
      texturas[n * 2] = s
      texturas[n * 2 + 1] = t
      if (i < fileiras && j < colunas) {
        const baixo = n + colunas + 1
        indices.push(n, n + 1, baixo, n + 1, baixo + 1, baixo)
      }
    }
  }
  const forma = new BufferGeometry()
  forma.setAttribute('position', new BufferAttribute(posicoes, 3))
  forma.setAttribute('uv', new BufferAttribute(texturas, 2))
  forma.setIndex(indices)
  forma.computeVertexNormals()
  if (fechada) costurar(forma, fileiras, colunas)
  return completar(forma)
}

// Iguala as normais dos dois lados da emenda, para ela não aparecer.
function costurar(forma: BufferGeometry, fileiras: number, colunas: number) {
  const normais = forma.getAttribute('normal')
  const a = new Vector3()
  const b = new Vector3()
  for (let i = 0; i <= fileiras; i++) {
    const inicio = i * (colunas + 1)
    a.fromBufferAttribute(normais, inicio)
    b.fromBufferAttribute(normais, inicio + colunas)
    a.add(b).normalize()
    normais.setXYZ(inicio, a.x, a.y, a.z)
    normais.setXYZ(inicio + colunas, a.x, a.y, a.z)
  }
}

export function deformar(forma: BufferGeometry, mudar: (ponto: Vector3) => void) {
  const posicoes = forma.getAttribute('position')
  const ponto = new Vector3()
  for (let i = 0; i < posicoes.count; i++) {
    ponto.fromBufferAttribute(posicoes, i)
    mudar(ponto)
    posicoes.setXYZ(i, ponto.x, ponto.y, ponto.z)
  }
  forma.computeVertexNormals()
  forma.boundingBox = null
  return forma
}

// Textura que atravessa o pedaço inteiro: os veios seguem de uma face para a outra.
const AO_LONGO = new Vector3(0.78, 0.52, 0.35).normalize()
const ATRAVES = new Vector3(-0.28, 0.42, 0.86).normalize()
export function texturizar(forma: BufferGeometry, escala = 1, curva = 0.25, a = AO_LONGO, b = ATRAVES) {
  const posicoes = forma.getAttribute('position')
  const uv = forma.getAttribute('uv')
  const ponto = new Vector3()
  for (let i = 0; i < posicoes.count; i++) {
    ponto.fromBufferAttribute(posicoes, i)
    const v = ponto.dot(b) * escala
    uv.setXY(i, ponto.dot(a) * escala + Math.sin(v * 5) * curva * 0.2, v)
  }
  return forma
}

// Para texturas de grão (farinha, casca, floretes): cada face usa a vista de frente dela,
// e o grão não estica em lugar nenhum. As emendas somem no meio do grão.
export function texturizarPorFace(original: BufferGeometry, escala = 1) {
  const forma = original.index ? original.toNonIndexed() : original
  const posicoes = forma.getAttribute('position')
  const uv = forma.getAttribute('uv')
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()]
  const frente = new Vector3()
  for (let i = 0; i < posicoes.count; i += 3) {
    a.fromBufferAttribute(posicoes, i)
    b.fromBufferAttribute(posicoes, i + 1)
    c.fromBufferAttribute(posicoes, i + 2)
    frente.copy(b).sub(a).cross(c.clone().sub(a))
    const [x, y, z] = [Math.abs(frente.x), Math.abs(frente.y), Math.abs(frente.z)]
    for (const [k, p] of [a, b, c].entries()) {
      if (y >= x && y >= z) uv.setXY(i + k, p.x * escala, p.z * escala)
      else if (x >= z) uv.setXY(i + k, p.z * escala + 0.37, p.y * escala + 0.21)
      else uv.setXY(i + k, p.x * escala + 0.63, p.y * escala + 0.58)
    }
  }
  const junta = mergeVertices(forma)
  junta.boundingBox = null
  return junta
}

type Pincel = (ponto: Vector3, normal: Vector3, uv: [number, number]) => {
  cor?: Color // multiplica a textura
  tinta?: Color // cobre a textura
  quanto?: number // de 0 a 1
}

export function pintar(forma: BufferGeometry, pincel: Pincel) {
  completar(forma)
  const posicoes = forma.getAttribute('position')
  const normais = forma.getAttribute('normal')
  const uv = forma.getAttribute('uv')
  const cor = forma.getAttribute('color')
  const tinta = forma.getAttribute('tinta')
  const ponto = new Vector3()
  const normal = new Vector3()
  for (let i = 0; i < posicoes.count; i++) {
    ponto.fromBufferAttribute(posicoes, i)
    normal.fromBufferAttribute(normais, i)
    const feito = pincel(ponto, normal, [uv.getX(i), uv.getY(i)])
    if (feito.cor) {
      cor.setXYZ(i, cor.getX(i) * feito.cor.r, cor.getY(i) * feito.cor.g, cor.getZ(i) * feito.cor.b)
    }
    if (feito.tinta) tinta.setXYZW(i, feito.tinta.r, feito.tinta.g, feito.tinta.b, feito.quanto ?? 1)
  }
  return forma
}

export const tingir = (forma: BufferGeometry, cor: string) => pintar(forma, () => ({ cor: corDe(cor) }))
export const cobrirCom = (forma: BufferGeometry, cor: string, quanto = 1) =>
  pintar(forma, () => ({ tinta: corDe(cor), quanto }))

// Sombra de contato: a parte de baixo, encostada nos vizinhos, recebe menos luz.
export function assentar(forma: BufferGeometry, escuro = 0.55, ate = 0.7) {
  forma.computeBoundingBox()
  const { min, max } = forma.boundingBox!
  const altura = Math.max(0.0001, max.y - min.y)
  const cor = forma.getAttribute('color')
  const posicoes = forma.getAttribute('position')
  for (let i = 0; i < posicoes.count; i++) {
    const luz = escuro + (1 - escuro) * degrau(-0.1, ate, (posicoes.getY(i) - min.y) / altura)
    // a sombra puxa para o quente, como a luz que passa pela comida
    cor.setXYZ(i, cor.getX(i) * (luz + (1 - luz) * 0.16), cor.getY(i) * luz, cor.getZ(i) * luz)
  }
  return forma
}

export function juntar(formas: BufferGeometry[]) {
  const inteiras = formas.map((forma) => {
    const pronta = completar(forma)
    return pronta.index ? pronta : mergeVertices(pronta)
  })
  return inteiras.length === 1 ? inteiras[0] : mergeGeometries(inteiras)!
}

function soldar(original: BufferGeometry) {
  original.deleteAttribute('uv')
  original.deleteAttribute('normal')
  const forma = mergeVertices(original, 1e-4)
  forma.computeVertexNormals()
  return completar(forma)
}

type OpcoesDoBloco = { semente?: number; canto?: number; torto?: number; ondas?: number; seg?: number }

// Pedaço cortado à faca: seis faces, cantos fora de esquadro e superfície um pouco mole.
export function bloco(
  [largura, altura, fundo]: Trio,
  { semente = 1, canto = 0.12, torto = 0.16, ondas = 0.02, seg = 2 }: OpcoesDoBloco = {},
) {
  const sortear = criarSorteio(semente * 991 + 7)
  // cada um dos oito cantos sai um pouco do lugar
  const cantos = Array.from({ length: 8 }, () => new Vector3(sortear() - 0.5, sortear() - 0.5, sortear() - 0.5).multiplyScalar(torto * 2))
  const forma = soldar(new RoundedBoxGeometry(1, 1, 1, seg, canto))
  const desvio = new Vector3()
  return deformar(forma, (p) => {
    const [x, y, z] = [p.x + 0.5, p.y + 0.5, p.z + 0.5]
    desvio.set(0, 0, 0)
    for (let c = 0; c < 8; c++) {
      const peso = (c & 1 ? x : 1 - x) * (c & 2 ? y : 1 - y) * (c & 4 ? z : 1 - z)
      desvio.addScaledVector(cantos[c], peso)
    }
    const mole = ondas * ruido3(p.x * 4, p.y * 4, p.z * 4, semente)
    p.add(desvio).multiplyScalar(1 + mole)
    p.set(p.x * largura, p.y * altura, p.z * fundo)
  })
}

// Bola que recebe o raio de cada direção: de um grão de milho a um bolinho empanado.
export function bola(detalhe: number, moldar: (direcao: Vector3) => void) {
  return deformar(soldar(new IcosahedronGeometry(1, detalhe)), moldar)
}

// Grão comprido, com as pontas no eixo X. São milhares: cada um tem o mínimo de faces.
export function graozinho(leve: boolean, moldar: (direcao: Vector3) => void) {
  const esfera = leve ? new SphereGeometry(1, 5, 3) : new SphereGeometry(1, 6, 4)
  return deformar(soldar(esfera.rotateZ(Math.PI / 2)), moldar)
}

type OpcoesDaLamina = {
  raio: number
  espessura: number
  lados?: number
  aneis?: number
  contorno?: (angulo: number) => number // multiplica o raio
  onda?: (x: number, z: number) => number // sobe e desce a fatia
  furo?: number // raio de dentro, de 0 a 1
}

// Fatia fina com cima, borda e baixo. A textura é vista de cima, com o centro no meio.
export function lamina({ raio, espessura, lados = 20, aneis = 4, contorno, onda, furo = 0 }: OpcoesDaLamina) {
  const meio = espessura / 2
  const perfil: [number, number][] = []
  for (let i = 0; i <= aneis; i++) perfil.push([furo + (0.95 - furo) * (i / aneis), meio])
  perfil.push([1, 0])
  for (let i = aneis; i >= 0; i--) perfil.push([furo + (0.95 - furo) * (i / aneis), -meio])
  return grade(
    perfil.length - 1,
    lados,
    (u, v, ponto) => {
      const [r, y] = perfil[Math.round(u * (perfil.length - 1))]
      const angulo = v * Math.PI * 2
      const alcance = r * raio * (contorno?.(angulo) ?? 1)
      const x = Math.cos(angulo) * alcance
      const z = Math.sin(angulo) * alcance
      ponto.set(x, y + (onda?.(x, z) ?? 0), z)
    },
    {
      fechada: true,
      uv: (u, v) => {
        const [r] = perfil[Math.round(u * (perfil.length - 1))]
        const angulo = v * Math.PI * 2
        return [0.5 + Math.cos(angulo) * r * 0.5, 0.5 + Math.sin(angulo) * r * 0.5]
      },
    },
  )
}

type OpcoesDoFio = {
  lados?: number
  achatado?: number // 1 é redondo; perto de 0, uma fita
  giro?: number // voltas da fita ao longo do comprimento
  de?: number // ângulo inicial da fita
}

// Tubo que segue um caminho, com a grossura variando do começo ao fim.
export function fio(
  caminho: Vector3[],
  grossura: number | ((t: number) => number),
  { lados = 4, achatado = 1, giro = 0, de = 0 }: OpcoesDoFio = {},
) {
  const passos = caminho.length - 1
  const lado = new Vector3()
  const cima = new Vector3()
  const frentes = caminho.map((_, i) =>
    caminho[Math.min(passos, i + 1)].clone().sub(caminho[Math.max(0, i - 1)]).normalize(),
  )
  // o quadro acompanha a curva sem torcer
  const quadros: [Vector3, Vector3][] = []
  cima.set(0, 1, 0)
  if (Math.abs(frentes[0].y) > 0.9) cima.set(1, 0, 0)
  for (const frente of frentes) {
    lado.crossVectors(cima, frente).normalize()
    cima.crossVectors(frente, lado).normalize()
    quadros.push([lado.clone(), cima.clone()])
  }
  return grade(
    passos,
    lados,
    (u, v, ponto) => {
      const i = Math.round(u * passos)
      const raio = typeof grossura === 'number' ? grossura : grossura(u)
      const volta = de + giro * u * Math.PI * 2
      const angulo = v * Math.PI * 2
      const a = Math.cos(angulo) * raio
      const b = Math.sin(angulo) * raio * achatado
      const [x, y] = quadros[i]
      ponto
        .copy(caminho[i])
        .addScaledVector(x, a * Math.cos(volta) - b * Math.sin(volta))
        .addScaledVector(y, a * Math.sin(volta) + b * Math.cos(volta))
    },
    { fechada: true },
  )
}

export const curva = (passos: number, onde: (t: number) => Trio) =>
  Array.from({ length: passos + 1 }, (_, i) => new Vector3(...onde(i / passos)))

// Um punhado de fios embolados, desenhado de uma vez só.
export function tufo(quantos: number, semente: number, fazer: (sortear: () => number, i: number) => BufferGeometry) {
  const sortear = criarSorteio(semente * 577 + 3)
  return juntar(Array.from({ length: quantos }, (_, i) => fazer(sortear, i)))
}

export function mover(forma: BufferGeometry, [x, y, z]: Trio, [rx, ry, rz]: Trio = [0, 0, 0], escala = 1) {
  return forma.scale(escala, escala, escala).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
}

function inverter(forma: BufferGeometry) {
  const indice = forma.index!
  for (let i = 0; i < indice.count; i += 3) {
    const a = indice.getX(i)
    indice.setX(i, indice.getX(i + 1))
    indice.setX(i + 1, a)
  }
  const normais = forma.getAttribute('normal')
  for (let i = 0; i < normais.count; i++) normais.setXYZ(i, -normais.getX(i), -normais.getY(i), -normais.getZ(i))
  return forma
}

// Deixa as faces viradas para fora, seja qual for a ordem em que foram desenhadas.
export function paraFora(forma: BufferGeometry) {
  forma.computeBoundingBox()
  const centro = forma.boundingBox!.getCenter(new Vector3())
  const posicoes = forma.getAttribute('position')
  const indice = forma.index!
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()]
  let volume = 0
  for (let i = 0; i < indice.count; i += 3) {
    a.fromBufferAttribute(posicoes, indice.getX(i)).sub(centro)
    b.fromBufferAttribute(posicoes, indice.getX(i + 1)).sub(centro)
    c.fromBufferAttribute(posicoes, indice.getX(i + 2)).sub(centro)
    volume += a.dot(b.cross(c))
  }
  return volume < 0 ? inverter(forma) : forma
}

export function paraCima(forma: BufferGeometry) {
  const normais = forma.getAttribute('normal')
  let soma = 0
  for (let i = 0; i < normais.count; i++) soma += normais.getY(i)
  return soma < 0 ? inverter(forma) : forma
}

// Põe o meio do pedaço na origem, para ele girar em torno de si.
export function centrar(forma: BufferGeometry) {
  forma.computeBoundingBox()
  const { min, max } = forma.boundingBox!
  return forma.translate(-(min.x + max.x) / 2, -(min.y + max.y) / 2, -(min.z + max.z) / 2)
}

// Muitas cópias pequenas (grãos de arroz, gergelim) numa forma só.
export function espalhar(forma: BufferGeometry, lugares: Matrix4[], tons: Color[]) {
  const pronta = completar(forma)
  const pos = pronta.getAttribute('position')
  const nor = pronta.getAttribute('normal')
  const cor = pronta.getAttribute('color')
  const indice = pronta.index!
  const n = pos.count
  const posicoes = new Float32Array(n * lugares.length * 3)
  const normais = new Float32Array(n * lugares.length * 3)
  const pintura = new Float32Array(n * lugares.length * 3)
  const indices = new Uint32Array(indice.count * lugares.length)
  const p = new Vector3()
  const giro = new Matrix3()
  lugares.forEach((lugar, k) => {
    giro.getNormalMatrix(lugar)
    const tom = tons[k % tons.length]
    for (let i = 0; i < n; i++) {
      const onde = (k * n + i) * 3
      p.fromBufferAttribute(pos, i).applyMatrix4(lugar).toArray(posicoes, onde)
      p.fromBufferAttribute(nor, i).applyMatrix3(giro).normalize().toArray(normais, onde)
      pintura[onde] = cor.getX(i) * tom.r
      pintura[onde + 1] = cor.getY(i) * tom.g
      pintura[onde + 2] = cor.getZ(i) * tom.b
    }
    for (let i = 0; i < indice.count; i++) indices[k * indice.count + i] = indice.getX(i) + k * n
  })
  const tudo = new BufferGeometry()
  tudo.setAttribute('position', new BufferAttribute(posicoes, 3))
  tudo.setAttribute('normal', new BufferAttribute(normais, 3))
  tudo.setAttribute('color', new BufferAttribute(pintura, 3))
  tudo.setIndex(new BufferAttribute(indices, 1))
  return completar(tudo)
}

type OpcoesDaBarra = {
  semente?: number
  fileiras?: number
  largura?: (t: number) => number // multiplica a largura ao longo da fatia
  quina?: number // 0 bem quadrada, 1 redonda
  dobrar?: (ponto: Vector3) => void
}

// Fatia comprida (no eixo x), com as pontas cortadas à faca.
export function barra([longo, grosso, largo]: Trio, { semente = 1, fileiras = 14, largura, quina = 0.45, dobrar }: OpcoesDaBarra = {}) {
  const fatias: [number, number][] = [[0, 0], [0, 0.55], [0, 0.93], [0.018, 1]]
  for (let i = 1; i < fileiras; i++) fatias.push([i / fileiras, 1])
  fatias.push([0.982, 1], [1, 0.93], [1, 0.55], [1, 0])
  const quadrar = (n: number) => Math.sign(n) * Math.abs(n) ** quina
  const forma = grade(
    fatias.length - 1,
    20,
    (u, v, p) => {
      const [t, cheio] = fatias[Math.round(u * (fatias.length - 1))]
      const a = v * Math.PI * 2
      const l = largura?.(t) ?? 1
      p.set(
        (t - 0.5) * longo + ruido3(Math.cos(a) * 2, Math.sin(a) * 2, t > 0.5 ? 7 : 1, semente) * 0.02,
        quadrar(Math.sin(a)) * (grosso / 2) * cheio,
        quadrar(Math.cos(a)) * (largo / 2) * cheio * l,
      )
      const mole = 1 + ruido3(p.x * 5, p.y * 5, p.z * 5, semente) * 0.05
      p.y *= mole
      p.z *= mole
      dobrar?.(p)
    },
    { fechada: true },
  )
  return paraFora(forma)
}
