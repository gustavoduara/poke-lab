import { BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three'
import { pecasDaCamada, type Receita } from './receitas'
import { apoio, raioNoRecipiente } from './terreno'

// O relevo do topo do poke: uma grade com a altura mais alta de cada ponto,
// tirada da superfície dos próprios pedaços. O molho escorre por cima dela
// e os crocantes pousam nela, sem flutuar nem atravessar os ingredientes.
const LADO = 80
const ALCANCE = 1.9 // a grade vai de -ALCANCE a +ALCANCE em x e em z
const CELULA = (ALCANCE * 2) / LADO

export type Relevo = {
  topo: (x: number, z: number) => number // onde um crocante encosta
  manto: (x: number, z: number) => number // por onde o molho passa, alisado
}

const amostras = new WeakMap<BufferGeometry, Float32Array>()

// Pontos espalhados pela superfície da forma, perto o bastante para não deixar buracos.
function pontosDaForma(forma: BufferGeometry) {
  const guardados = amostras.get(forma)
  if (guardados) return guardados
  if (!forma.boundingBox) forma.computeBoundingBox()
  const { min, max } = forma.boundingBox!
  const passo = Math.max(max.x - min.x, max.y - min.y, max.z - min.z) / 6
  const posicoes = forma.getAttribute('position')
  const indices = forma.getIndex()
  const total = indices ? indices.count : posicoes.count
  const vertice = (n: number) => (indices ? indices.getX(n) : n)
  const a = new Vector3()
  const b = new Vector3()
  const c = new Vector3()
  const lista: number[] = []
  for (let t = 0; t + 2 < total; t += 3) {
    a.fromBufferAttribute(posicoes, vertice(t))
    b.fromBufferAttribute(posicoes, vertice(t + 1))
    c.fromBufferAttribute(posicoes, vertice(t + 2))
    const maior = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a))
    const n = Math.max(1, Math.ceil(maior / passo))
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n - i; j++) {
        const u = i / n
        const v = j / n
        const w = 1 - u - v
        lista.push(a.x * w + b.x * u + c.x * v, a.y * w + b.y * u + c.y * v, a.z * w + b.z * u + c.z * v)
      }
    }
  }
  const pontos = new Float32Array(lista)
  amostras.set(forma, pontos)
  return pontos
}

const grades = new WeakMap<Matrix4[], Float32Array>()

// A altura mais alta de uma porção em cada casa da grade.
export function relevoDaPorcao(receita: Receita, pecas: Matrix4[]) {
  const guardada = grades.get(pecas)
  if (guardada) return guardada
  const grade = new Float32Array(LADO * LADO).fill(-Infinity)
  const matriz = new Matrix4()
  for (const camada of receita.camadas) {
    const local = new Matrix4().compose(
      new Vector3(),
      new Quaternion(),
      new Vector3(...camada.escala),
    )
    const pontos = pontosDaForma(camada.forma)
    for (const peca of pecasDaCamada(camada, pecas)) {
      const e = matriz.multiplyMatrices(peca, local).elements
      for (let p = 0; p < pontos.length; p += 3) {
        const x = pontos[p]
        const y = pontos[p + 1]
        const z = pontos[p + 2]
        const i = Math.floor((e[0] * x + e[4] * y + e[8] * z + e[12] + ALCANCE) / CELULA)
        const k = Math.floor((e[2] * x + e[6] * y + e[10] * z + e[14] + ALCANCE) / CELULA)
        if (i < 0 || k < 0 || i >= LADO || k >= LADO) continue
        const altura = e[1] * x + e[5] * y + e[9] * z + e[13]
        if (altura > grade[k * LADO + i]) grade[k * LADO + i] = altura
      }
    }
  }
  grades.set(pecas, grade)
  return grade
}

const limitar = (n: number) => Math.min(LADO - 1, Math.max(0, n))

// Cada casa fica com a maior altura da vizinhança (fecha os vãos entre os pontos).
function dilatar(grade: Float32Array, raio: number) {
  const meio = new Float32Array(grade.length)
  const saida = new Float32Array(grade.length)
  for (let k = 0; k < LADO; k++) {
    for (let i = 0; i < LADO; i++) {
      let maior = -Infinity
      for (let d = -raio; d <= raio; d++) maior = Math.max(maior, grade[k * LADO + limitar(i + d)])
      meio[k * LADO + i] = maior
    }
  }
  for (let k = 0; k < LADO; k++) {
    for (let i = 0; i < LADO; i++) {
      let maior = -Infinity
      for (let d = -raio; d <= raio; d++) maior = Math.max(maior, meio[limitar(k + d) * LADO + i])
      saida[k * LADO + i] = maior
    }
  }
  return saida
}

// Média com as casas vizinhas, para o molho correr sem degraus.
function alisar(grade: Float32Array) {
  const meio = new Float32Array(grade.length)
  const saida = new Float32Array(grade.length)
  for (let k = 0; k < LADO; k++) {
    for (let i = 0; i < LADO; i++) {
      const linha = k * LADO
      meio[linha + i] = (grade[linha + limitar(i - 1)] + grade[linha + i] + grade[linha + limitar(i + 1)]) / 3
    }
  }
  for (let k = 0; k < LADO; k++) {
    for (let i = 0; i < LADO; i++) {
      saida[k * LADO + i] =
        (meio[limitar(k - 1) * LADO + i] + meio[k * LADO + i] + meio[limitar(k + 1) * LADO + i]) / 3
    }
  }
  return saida
}

// Altura num ponto qualquer, misturando as quatro casas mais próximas.
function ler(grade: Float32Array, x: number, z: number) {
  const fx = (x + ALCANCE) / CELULA - 0.5
  const fz = (z + ALCANCE) / CELULA - 0.5
  const i = Math.min(LADO - 2, Math.max(0, Math.floor(fx)))
  const k = Math.min(LADO - 2, Math.max(0, Math.floor(fz)))
  const tx = Math.min(1, Math.max(0, fx - i))
  const tz = Math.min(1, Math.max(0, fz - k))
  const perto = grade[k * LADO + i] * (1 - tx) + grade[k * LADO + i + 1] * tx
  const longe = grade[(k + 1) * LADO + i] * (1 - tx) + grade[(k + 1) * LADO + i + 1] * tx
  return perto * (1 - tz) + longe * tz
}

// Junta as porções sobre a base (ou o fundo do recipiente).
export function juntarRelevos(porcoes: Float32Array[], temBase: boolean): Relevo {
  const bruto = new Float32Array(LADO * LADO)
  for (let k = 0; k < LADO; k++) {
    for (let i = 0; i < LADO; i++) {
      const x = -ALCANCE + (i + 0.5) * CELULA
      const z = -ALCANCE + (k + 0.5) * CELULA
      let altura = apoio(Math.min(raioNoRecipiente(x, z), 1.55), temBase) + 0.02
      for (const grade of porcoes) altura = Math.max(altura, grade[k * LADO + i])
      bruto[k * LADO + i] = altura
    }
  }
  const topo = dilatar(bruto, 1)
  // A vizinhança maior garante que, mesmo entre as casas, o molho fique por cima.
  const manto = alisar(dilatar(bruto, 2))
  return { topo: (x, z) => ler(topo, x, z), manto: (x, z) => ler(manto, x, z) }
}
