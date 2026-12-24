import type { BufferGeometry } from 'three'
import {
  assentar,
  bloco,
  bola,
  cobrirCom,
  corDe,
  curva,
  entre,
  fio,
  grade,
  juntar,
  mover,
  paraFora,
  pintar,
  texturizar,
  texturizarPorFace,
  tingir,
  type Trio,
} from './malha'
import { criarSorteio, degrau, limitar, misturar, ruido3 } from './ruido'

// Peixes, frango, porco, cogumelos e empanados, como chegam no poke das lojas.

const vezes = <T,>(n: number, fazer: (i: number) => T) => Array.from({ length: n }, (_, i) => fazer(i))

// Pedaços de peixe: uns mais altos, outros em lâmina grossa.
const CORTES: Trio[] = [[0.36, 0.25, 0.29], [0.4, 0.19, 0.27], [0.31, 0.27, 0.31], [0.42, 0.21, 0.22]]

const peixe = (semente: number, escala = 1.5) =>
  CORTES.map((corte, i) => texturizar(bloco(corte, { semente: semente + i * 7, canto: 0.17, torto: 0.17, ondas: 0.1, seg: 3 }), escala, 0.3))

export const cubosDeSalmao = () => peixe(3).map((forma) => assentar(forma, 0.62))
export const cubosDeAtum = () => peixe(41, 1.2).map((forma) => assentar(forma, 0.6))

// Selado: as faces de cima e de baixo cozidas, com o meio ainda cru.
function selar(forma: BufferGeometry, cozido: string, escuro: string, altura = 0.12) {
  return pintar(forma, (p) => {
    const beira = degrau(altura * 0.55, altura * 0.95, Math.abs(p.y) + ruido3(p.x * 9, p.y * 9, p.z * 9, 5) * 0.03)
    const queimado = degrau(-0.15, 0.5, ruido3(p.x * 11, p.y * 11, p.z * 11, 9)) * beira
    return { tinta: entre(cozido, escuro, queimado), quanto: beira * 0.92 }
  })
}
export const salmaoSelado = () => peixe(3).map((f) => assentar(selar(f, '#dba47c', '#8f4f24'), 0.62))
export const atumSelado = () => peixe(41, 1.2).map((f) => assentar(selar(f, '#c0a08e', '#77533f'), 0.6))

// Molho por cima: escorre do topo e deixa partes do peixe aparecendo.
const molhar = (forma: BufferGeometry, cor: string, quanto: number, fino = 6) =>
  pintar(forma, (p, n) => {
    const poca = degrau(-0.35, 0.5, n.y * 0.7 + ruido3(p.x * fino, p.y * fino, p.z * fino, 3) * 0.9)
    return { tinta: corDe(cor), quanto: poca * quanto }
  })

export const salmaoOstra = () => peixe(3).map((f) => assentar(molhar(f, '#4a1d0a', 0.82), 0.6))
export const atumOstra = () => peixe(41, 1.2).map((f) => assentar(molhar(f, '#3c1608', 0.85), 0.6))
export const atumSpicy = () => peixe(41, 1.2).map((f) => assentar(molhar(f, '#ee9058', 0.85, 8), 0.6))

// Trufado: um fio de azeite e raspinhas de trufa e de limão.
function trufar(forma: BufferGeometry, semente: number) {
  const sortear = criarSorteio(semente)
  forma.computeBoundingBox()
  const { max } = forma.boundingBox!
  const raspas = vezes(9, (i) => {
    const claro = i % 3 === 0
    const lasca = bola(0, (p) => p.multiplyScalar(0.014 + sortear() * 0.006).setY(p.y * 0.45))
    cobrirCom(lasca, claro ? '#e9d24a' : '#2b1c12')
    return mover(lasca, [(sortear() - 0.5) * max.x * 1.5, max.y * 0.93, (sortear() - 0.5) * max.z * 1.5], [0, sortear() * 6, 0])
  })
  return juntar([forma, ...raspas])
}
export const salmaoTrufado = () => peixe(3).map((f, i) => assentar(trufar(molhar(f, '#e9c98a', 0.3), i + 5), 0.62))
export const atumTrufado = () => peixe(41, 1.2).map((f, i) => assentar(trufar(molhar(f, '#c98f6a', 0.28), i + 9), 0.6))

// Colherada de cream cheese, com as pontas arredondadas.
export function colherada(raio: number, semente: number) {
  const forma = bola(4, (p) => {
    const mole = 1 + ruido3(p.x * 1.8, p.y * 1.8, p.z * 1.8, semente) * 0.28
    p.multiplyScalar(raio * mole)
    p.y *= 0.6
  })
  return cobrirCom(forma, '#fdf6e6')
}
export const salmaoCream = () =>
  peixe(3).map((f, i) => {
    assentar(f, 0.62)
    return i % 2 ? f : juntar([f, mover(colherada(0.13, i + 2), [0.02, 0.15, 0])])
  })
export const salmaoGrelhado = () =>
  peixe(11).map((f, i) => {
    tingir(f, '#ffb184')
    assentar(texturizar(f, 2), 0.6)
    return i % 2 ? f : juntar([f, mover(colherada(0.12, i + 4), [0, 0.15, 0.01])])
  })

// Frango em pedaços arredondados, dourados na chapa.
export const frangoGrelhado = () =>
  vezes(4, (i) =>
    assentar(
      texturizar(
        bloco([0.33 + (i % 2) * 0.05, 0.25, 0.28 - (i % 3) * 0.03], { semente: 60 + i, canto: 0.32, torto: 0.22, ondas: 0.16, seg: 3 }),
        2.1,
      ),
      0.55,
    ),
  )

// Bisteca da barriga de porco em fatias grossas, com as camadas aparecendo no corte.
export const porco = () =>
  vezes(3, (i) => {
    const forma = bloco([0.38, 0.13, 0.27], { semente: 80 + i, canto: 0.16, torto: 0.16, ondas: 0.1, seg: 3 })
    const uv = forma.getAttribute('uv')
    const p = forma.getAttribute('position')
    for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) * 1.6 + p.getY(k) * 0.8, p.getZ(k) * 2.2 + p.getY(k) * 1.4)
    return assentar(forma, 0.55)
  })

// Shimeji inteiro e lâminas de shitake, dourados na manteiga.
function shimeji(altura: number, chapeu: number, curvatura: number) {
  const haste = fio(
    curva(6, (t) => [Math.sin(t * 1.4) * curvatura, t * altura, Math.sin(t * 2.2) * curvatura * 0.4]),
    (t) => 0.036 - t * 0.012 + (t < 0.05 ? 0.01 : 0),
    { lados: 7 },
  )
  pintar(haste, (p) => ({ cor: entre('#efd3a6', '#fff0d2', p.y / altura) }))
  const topo = grade(
    7,
    14,
    (u, v, p) => {
      const perfil: [number, number][] = [[0, 0.62], [0.42, 0.56], [0.78, 0.36], [1, 0.06], [0.93, -0.08], [0.6, -0.06], [0.2, -0.02], [0.1, 0]]
      const [r, y] = perfil[Math.round(u * 7)]
      const a = v * Math.PI * 2
      p.set(Math.cos(a) * r * chapeu, y * chapeu, Math.sin(a) * r * chapeu)
    },
    { fechada: true },
  )
  pintar(topo, (p, n) => ({ cor: n.y < -0.1 ? corDe('#f0d6a8') : entre('#7a4722', '#bd8148', p.y / chapeu + 0.1) }))
  return juntar([haste, mover(topo, [Math.sin(1.4) * curvatura, altura, Math.sin(2.2) * curvatura * 0.4], [0.2, 0, -curvatura * 3])])
}
function laminaDeShitake(semente: number) {
  // vista de lado: chapéu em arco, com a casca escura só por fora
  const forma = grade(
    18,
    6,
    (u, v, p) => {
      const t = u * 2 - 1
      const cheio = 0.026 + 0.05 * Math.sqrt(Math.max(0, 1 - t * t))
      const a = v * Math.PI * 2
      const dentro = Math.sin(a)
      p.set(t * 0.22, 0.09 * (1 - t * t) + dentro * cheio, Math.cos(a) * 0.024)
      p.z += Math.sin(t * 3 + semente) * 0.03
    },
    { fechada: true },
  )
  const haste = tingir(fio(curva(3, (t) => [0.01, 0.06 - t * 0.2, 0]), (t) => 0.036 - t * 0.01, { lados: 6, achatado: 0.6 }), '#e2c596')
  paraFora(forma)
  pintar(forma, (p, n) => ({ cor: n.y > 0.35 ? corDe('#5b3318') : entre('#fbe6bd', '#d3a264', limitar(Math.abs(p.x) * 3)) }))
  // deitada, como cai no prato
  return mover(juntar([forma, haste]), [0, 0.03, 0], [Math.PI / 2 - 0.35, 0, 0], 1.05)
}
export const cogumelos = () => [
  assentar(mover(juntar([shimeji(0.2, 0.085, 0.05), mover(shimeji(0.16, 0.07, -0.04), [0.1, 0, 0.05], [0, 1, -0.3])]), [0, 0, 0], [1.2, 0, 0.2]), 0.6),
  assentar(laminaDeShitake(1), 0.6),
  assentar(mover(shimeji(0.22, 0.095, 0.06), [0, 0, 0], [1.35, 0, 0]), 0.6),
  assentar(laminaDeShitake(4), 0.6),
]

export const tofu = () => vezes(3, (i) => assentar(tingir(texturizar(bloco([0.3, 0.24, 0.29], { semente: 20 + i, canto: 0.08, torto: 0.08, ondas: 0.02 }), 1.6), '#fbf5e4'), 0.68))

// Crosta de farinha de rosca: a forma também é irregular, não só a textura.
const crosta = (p: { x: number; y: number; z: number }, semente: number, forca: number) =>
  1 + ruido3(p.x * 5, p.y * 5, p.z * 5, semente) * forca + ruido3(p.x * 14, p.y * 14, p.z * 14, semente + 3) * forca * 0.5

export const bolinho = (raio: number, cor: string, semente = 1) => () =>
  vezes(2, (i) =>
    assentar(
      tingir(texturizarPorFace(bola(7, (p) => p.multiplyScalar(raio * crosta(p, semente + i * 5, 0.045))), 1.6), cor),
      0.5,
      0.75,
    ),
  )

export const cubosEmpanados = (cor: string, corte: Trio, semente: number) => () =>
  vezes(3, (i) => {
    const forma = bloco([corte[0] * (1 - i * 0.07), corte[1], corte[2] * (1 + i * 0.06)], { semente: semente + i, canto: 0.26, torto: 0.2, ondas: 0.2, seg: 4 })
    return assentar(tingir(texturizarPorFace(forma, 1.6), cor), 0.52)
  })

// Camarão empanado: comprido, mais fino na ponta, com a cauda vermelha de fora.
export function camaraoEmpanado(comprimento = 0.46, raio = 0.088, semente = 3) {
  const corpo = fio(
    curva(12, (t) => [(t - 0.45) * comprimento, Math.sin(t * Math.PI) * 0.035, Math.sin(t * 2.4) * 0.05]),
    (t) => raio * Math.sqrt(limitar(t * 9 + 0.05)) * misturar(1.08, 0.62, t) * Math.sqrt(limitar((1.04 - t) * 9)),
    { lados: 12 },
  )
  corpo.computeBoundingBox()
  const pos = corpo.getAttribute('position')
  const nor = corpo.getAttribute('normal')
  for (let i = 0; i < pos.count; i++) {
    const f = ruido3(pos.getX(i) * 26, pos.getY(i) * 26, pos.getZ(i) * 26, semente) * 0.014
    pos.setXYZ(i, pos.getX(i) + nor.getX(i) * f, pos.getY(i) + nor.getY(i) * f, pos.getZ(i) + nor.getZ(i) * f)
  }
  const casca = texturizarPorFace(corpo, 1.6)
  const fim: Trio = [comprimento * 0.53, 0.012, Math.sin(2.3) * 0.05]
  const caudas = [-0.38, 0.38].map((abre) =>
    pintar(
      mover(
        paraFora(grade(5, 6, (u, v, p) => {
          const largura = Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62) * 0.055
          const a = v * Math.PI * 2
          p.set(u * 0.15, Math.sin(a) * 0.01, Math.cos(a) * largura)
        }, { fechada: true })),
        fim,
        [0, -abre, 0.1],
      ),
      (p) => ({ tinta: entre('#d9481c', '#a82410', (p.x - fim[0]) * 7) }),
    ),
  )
  return juntar([casca, ...caudas])
}
export const camaroesEmpanados = () =>
  vezes(3, (i) => assentar(tingir(camaraoEmpanado(0.44 + i * 0.03, 0.09, 3 + i * 5), ['#fff2dc', '#ffe6c2', '#fff8ea'][i]), 0.55))

// Mini harumaki: massa enrolada e frita, com a dobra marcada e as pontas fechadas.
export const harumaki = () =>
  vezes(3, (n) => {
    const forma = fio(
      curva(10, (t) => [(t - 0.5) * 0.44, Math.sin(t * 3 + n) * 0.008, 0]),
      (t) => 0.082 * Math.min(1, Math.sqrt(limitar(Math.sin(t * Math.PI) * 5 + 0.02))),
      { lados: 14, achatado: 0.86 },
    )
    const pos = forma.getAttribute('position')
    for (let i = 0; i < pos.count; i++) {
      const a = Math.atan2(pos.getY(i), pos.getZ(i))
      const dobra = 1 + ((a / Math.PI + 1) / 2) * 0.14 + ruido3(pos.getX(i) * 12, a * 2, n, 5) * 0.05
      pos.setY(i, pos.getY(i) * dobra)
      pos.setZ(i, pos.getZ(i) * dobra)
    }
    forma.computeVertexNormals()
    return assentar(
      pintar(texturizarPorFace(forma, 1.5), (p) => ({ cor: entre('#f4b254', '#b8641c', degrau(0.13, 0.22, Math.abs(p.x)) * 0.7 + ruido3(p.x * 9, p.y * 9, p.z * 9, n) * 0.35) })),
      0.55,
    )
  })
