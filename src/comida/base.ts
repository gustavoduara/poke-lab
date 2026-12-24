import { corDe, curva, entre, grade, graozinho, paraFora, pintar, tingir } from './malha'
import { criarSorteio, degrau, limitar, misturar, ruido, ruido3 } from './ruido'
import type { BufferGeometry, Vector3 } from 'three'

// Grão de arroz de sushi: curto e gordinho, com a pontinha do germe.
const grao = (leve: boolean, longo: number, largo: number) =>
  tingir(
    graozinho(leve, (p) => {
      const ponta = 1 - 0.16 * degrau(0.4, 1, p.x)
      p.set(p.x * longo, p.y * largo * ponta + p.x * p.x * largo * 0.18, p.z * largo * 1.08 * ponta)
    }),
    '#ffffff',
  )

// Folha crespa: larga, com a beira toda franzida e o talo claro.
function folhaCrespa(fileiras: number, colunas: number) {
  const forma = grade(
    fileiras,
    colunas,
    (u, v, p) => {
      const lado = v * 2 - 1
      const abre = degrau(0, 0.55, u) * misturar(1, 0.55, degrau(0.78, 1, u) ** 2)
      const beira = Math.max(Math.abs(lado) ** 2.4, degrau(0.72, 1, u))
      const franzido = Math.sin(u * 23 + lado * 5) * 0.075 + Math.sin(u * 41 - lado * 9) * 0.03 + Math.sin(lado * 16 + u * 4) * 0.05 * degrau(0.6, 1, u)
      const largura = 0.06 + abre * 0.36 + Math.sin(u * 19 + lado) * 0.02 * Math.abs(lado)
      p.set(
        u - 0.5 - Math.abs(lado) ** 3 * 0.06 * degrau(0.6, 1, u),
        lado * lado * 0.17 * (0.4 + abre) + franzido * beira * abre + Math.sin(u * 2.6) * 0.09 + ruido3(u * 6, lado * 3, 2, 5) * 0.03,
        lado * largura,
      )
    },
    { uv: (u, v) => [u, v] },
  )
  return pintar(forma, (_, __, [u, v]) => {
    const lado = Math.abs(v * 2 - 1)
    const talo = (1 - degrau(0, 0.5, u)) * (1 - lado * 0.6)
    return { cor: entre('#cfd8c0', '#ffffff', limitar(0.25 + lado * 0.6 + u * 0.4)), tinta: corDe('#f0f5d6'), quanto: talo * 0.6 }
  })
}

type Pecas = { grao: BufferGeometry; quinoa: BufferGeometry; folha: BufferGeometry }
const prontas = new Map<boolean, Pecas>()
export function pecasDaBase(leve: boolean): Pecas {
  let pecas = prontas.get(leve)
  if (!pecas) {
    pecas = {
      grao: grao(leve, 0.07, 0.034),
      quinoa: grao(leve, 0.034, 0.028),
      folha: leve ? folhaCrespa(10, 6) : folhaCrespa(16, 10),
    }
    prontas.set(leve, pecas)
  }
  return pecas
}

// Um fio de molho despejado com a mão: vai e volta em curvas, engrossa nas voltas
// e forma pocinhas onde demora mais.
export function caminhoDoMolho(meiaLargura: (z: number) => number, altura: (x: number, z: number) => number, passos: number) {
  const sortear = criarSorteio(517)
  const voltas = 6.5
  const jeito = Array.from({ length: 10 }, () => sortear())
  const pontos = curva(passos, (t) => {
    const fase = t * voltas * Math.PI
    const n = Math.floor(t * voltas)
    const z = -1.02 + 2.04 * t + Math.cos(fase * 2) * 0.05 + (ruido(t * 9, 0, 9, 1, 3) - 0.5) * 0.12
    const x = -Math.cos(fase) * meiaLargura(z) * (0.84 + jeito[n % 10] * 0.16)
    return [x, 0, z]
  })
  for (const p of pontos) p.y = altura(p.x, p.z)
  // o fio não quebra em degraus: cai de uma beirada para a outra
  for (let vez = 0; vez < 2; vez++) {
    for (let i = 1; i < pontos.length - 1; i++) {
      const media = (pontos[i - 1].y + pontos[i + 1].y) / 2
      if (media > pontos[i].y) pontos[i].y = misturar(pontos[i].y, media, 0.5)
    }
  }
  return pontos
}

export function fioDeMolho(pontos: Vector3[], espessura: number, lados: number) {
  const total = pontos.length - 1
  // onde a mão anda devagar, cai mais molho
  const passos = pontos.map((p, i) => (i ? p.distanceTo(pontos[i - 1]) : 0))
  const medio = passos.reduce((a, b) => a + b, 0) / total
  let grosso = 1
  const grossuras = pontos.map((_, i) => {
    const t = i / total
    const alvo = limitar(1.55 - (0.62 * passos[i]) / medio) + (ruido(t * 60, 0, 60, 1, 7) - 0.5) * 0.7 + 0.12
    grosso = misturar(grosso, alvo, 0.3)
    return espessura * misturar(0.55, 1.75, limitar(grosso)) * Math.min(1, i / 5 + 0.05, (total - i) / 5 + 0.05)
  })
  return paraFora(grade(
    total,
    lados,
    (u, v, p) => {
      const i = Math.round(u * total)
      const antes = pontos[Math.max(0, i - 1)]
      const depois = pontos[Math.min(total, i + 1)]
      const [dx, dz] = [depois.x - antes.x, depois.z - antes.z]
      const n = Math.hypot(dx, dz) || 1
      const a = v * Math.PI * 2
      const r = grossuras[i]
      // meia-lua: chato embaixo, abaulado em cima
      const lado = Math.cos(a) * r * 1.25
      const alto = Math.sin(a) > 0 ? Math.sin(a) * r * 0.62 : Math.sin(a) * r * 0.25
      p.set(pontos[i].x - (dz / n) * lado, pontos[i].y + alto, pontos[i].z + (dx / n) * lado)
    },
    { fechada: true },
  ))
}
