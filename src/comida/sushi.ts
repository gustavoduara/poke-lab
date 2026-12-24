import { Color, Matrix4, Object3D, Vector3, type BufferGeometry } from 'three'
import {
  assentar,
  barra,
  bloco,
  bola,
  cobrirCom,
  curva,
  deformar,
  entre,
  espalhar,
  fio,
  grade,
  graozinho,
  juntar,
  mover,
  paraCima,
  paraFora,
  pintar,
  texturizar,
  texturizarPorFace,
  tingir,
  type Trio,
} from './malha'
import { crispyDeBatata, crispyDeCouve } from './complementos'
import { colherada } from './proteinas'
import { criarSorteio, degrau, misturar, ruido3 } from './ruido'
import type { NomeDaSuperficie } from './superficies'

// As peças de sushi, já montadas: cada uma é uma forma por superfície (peixe, arroz, alga...).

export type PecaPronta = {
  partes: { superficie: NomeDaSuperficie; forma: BufferGeometry }[]
  tostado?: BufferGeometry // a parte que o maçarico doura
}

type Partes = [NomeDaSuperficie, BufferGeometry][]

const TONS_DO_ARROZ = ['#ffffff', '#fffaf0', '#fdf5e6'].map((cor) => new Color(cor))
const GERGELIM = ['#1c1613', '#f0cf8e', '#e2a24c', '#1c1613', '#f7e2b4'].map((cor) => new Color(cor))

let moldes: { grao: BufferGeometry; graoLeve: BufferGeometry; semente: BufferGeometry } | undefined
function graosBase() {
  const grao = (leve: boolean, [x, y, z]: Trio) => tingir(graozinho(leve, (p) => p.set(p.x * x, p.y * y + p.x * p.x * 0.004, p.z * z)), '#ffffff')
  return (moldes ??= {
    grao: grao(false, [0.056, 0.027, 0.029]),
    graoLeve: grao(true, [0.07, 0.038, 0.04]),
    semente: grao(true, [0.027, 0.009, 0.016]),
  })
}

const quadrado = (angulo: number, p: number) =>
  1 / (Math.abs(Math.cos(angulo)) ** p + Math.abs(Math.sin(angulo)) ** p) ** (1 / p)

const DE_PE = new Vector3(0, 1, 0)
function deitar(sortear: () => number, ponto: Vector3, fora: Vector3, tamanho: number) {
  const objeto = new Object3D()
  objeto.position.copy(ponto)
  objeto.quaternion.setFromUnitVectors(DE_PE, fora)
  objeto.rotateY(sortear() * Math.PI * 2)
  objeto.rotateZ((sortear() - 0.5) * 0.5)
  objeto.scale.setScalar(tamanho)
  objeto.updateMatrix()
  return objeto.matrix.clone()
}

type Rolo = { raio: number; altura: number; p: number }

// Grãos na parede de um rolinho em pé, com o centro na origem.
function naParede({ raio, altura, p }: Rolo, quantos: number, sortear: () => number, sobra = 0) {
  return Array.from({ length: quantos }, (_, i) => {
    // espiral regular com um pouco de acaso: cobre tudo sem amontoar
    const a = i * 2.39996 + sortear() * 0.35
    const y = ((i + sortear()) / quantos - 0.5) * altura
    const beira = 1 - 0.1 * degrau(0.36, 0.5, Math.abs(y) / altura)
    const r = raio * quadrado(a, p) * beira + sobra
    const fora = new Vector3(Math.cos(a), (y / altura) * 0.7 * degrau(0.3, 0.5, Math.abs(y) / altura), Math.sin(a)).normalize()
    return deitar(sortear, new Vector3(Math.cos(a) * r, y, Math.sin(a) * r), fora, 0.9 + sortear() * 0.3)
  })
}
// Grãos no corte, entre dois raios.
function noCorte({ raio, altura, p }: Rolo, dentro: number, quantos: number, sortear: () => number) {
  return Array.from({ length: quantos }, (_, i) => {
    const a = i * 2.39996 + sortear() * 0.5
    const r = Math.sqrt(misturar(dentro * dentro, raio * raio * 0.9, sortear())) * quadrado(a, p)
    return deitar(sortear, new Vector3(Math.cos(a) * r, altura / 2 - 0.006 + sortear() * 0.012, Math.sin(a) * r), DE_PE, 0.85 + sortear() * 0.25)
  })
}

const arroz = (lugares: Matrix4[], leve: boolean) => {
  const { grao, graoLeve } = graosBase()
  return espalhar(leve ? graoLeve : grao, lugares, TONS_DO_ARROZ)
}
// no modo leve são menos grãos, cada um maior
const qtd = (n: number, leve: boolean) => Math.round(leve ? n * 0.55 : n)

// Miolo liso por baixo dos grãos, para não aparecer buraco.
function miolo({ raio, altura, p }: Rolo, cor = '#efe7d6') {
  const perfil: [number, number][] = [[0, -0.5], [0.9, -0.5], [1, -0.42], [1, 0.42], [0.92, 0.49], [0, 0.49]]
  return tingir(
    paraFora(
      grade(5, 28, (u, v, ponto) => {
        const [r, y] = perfil[Math.round(u * 5)]
        const a = v * Math.PI * 2
        const longe = r * raio * quadrado(a, p)
        ponto.set(Math.cos(a) * longe, y * altura, Math.sin(a) * longe)
      }, { fechada: true }),
    ),
    cor,
  )
}

// A volta de alga dentro do rolinho, com a ponta que passa por cima.
function voltaDeAlga(raio: number, p: number, topo: number, altura: number, grossa = 0.013) {
  const perfil: [number, number][] = [[1, -1], [1, 0], [-1, 0], [-1, -1]]
  return paraFora(
    grade(
      3,
      40,
      (u, v, ponto) => {
        const [lado, y] = perfil[Math.round(u * 3)]
        const a = v * Math.PI * 2
        const r = raio * quadrado(a, p) * (1 + Math.sin(a * 3) * 0.02) + (lado * grossa) / 2
        ponto.set(Math.cos(a) * r, topo + (y ? -altura : 0), Math.sin(a) * r)
      },
      { fechada: true, uv: (u, v) => [v * 0.8, u * 0.3] },
    ),
  )
}

const VEIO_LONGO = new Vector3(0.93, 0.1, 0.36)
const VEIO_ATRAVES = new Vector3(-0.36, 0.1, 0.93)

type Peixe = 'salmao' | 'atum'

// Tira de peixe dentro do rolinho, vista pelo corte.
const tira = (corte: Trio, semente: number) => texturizar(bloco(corte, { semente, canto: 0.14, torto: 0.12, ondas: 0.05 }), 1.9)

// ---- molhos e coberturas

// Fios de molho que descem pela peça; "altura" diz onde é a superfície.
function riscos(cor: string, altura: (x: number, z: number) => number, { alcance = 0.27, voltas = 3, grosso = 0.014, semente = 1 } = {}) {
  const sortear = criarSorteio(semente * 31 + 5)
  const inclina = 0.35 + sortear() * 0.4
  const fase = sortear() * 0.6
  const caminho = curva(46, (t) => {
    const x = -Math.cos(t * voltas * Math.PI + fase * 0.2) * alcance * (0.82 + 0.18 * Math.sin(t * 9 + fase * 9))
    const z = (t - 0.5) * alcance * 1.75
    const [c, s] = [Math.cos(inclina), Math.sin(inclina)]
    const [px, pz] = [x * c - z * s, x * s + z * c]
    return [px, altura(px, pz), pz]
  })
  const forma = fio(caminho, (t) => grosso * (0.8 + 0.5 * Math.abs(Math.sin(t * 17 + fase * 5))) * Math.min(1, t * 20 + 0.1, (1 - t) * 20 + 0.1), {
    lados: 7,
    achatado: 0.7,
  })
  return cobrirCom(paraFora(forma), cor)
}

// Rodelinhas de cebolinha.
function cebolinha(lugares: Trio[], semente: number) {
  const sortear = criarSorteio(semente * 53 + 11)
  return juntar(
    lugares.map(([x, y, z], i) => {
      const raio = 0.025 + sortear() * 0.012
      const alto = 0.02 + sortear() * 0.02
      const perfil: [number, number][] = [[1, 0], [1, 1], [0.6, 1], [0.55, 0.1], [1, 0]]
      const anel = paraFora(
        grade(4, 10, (u, v, p) => {
          const [r, h] = perfil[Math.round(u * 4)]
          const a = v * Math.PI * 2
          p.set(Math.cos(a) * r * raio, (h - 0.5) * alto + Math.cos(a) * raio * 0.3, Math.sin(a) * r * raio)
        }, { fechada: true }),
      )
      pintar(anel, (p) => ({
        tinta: entre('#dcefa4', ['#4a962b', '#6cb43a', '#37801f'][i % 3], degrau(0.68, 0.95, Math.hypot(p.x, p.z) / raio)),
        quanto: 1,
      }))
      return mover(anel, [x, y + 0.012, z], [(sortear() - 0.5) * 1.5, sortear() * 6, (sortear() - 0.5) * 1.5])
    }),
  )
}
const salpicar = (quantos: number, alcance: number, altura: (x: number, z: number) => number, semente: number): Trio[] => {
  const sortear = criarSorteio(semente * 71 + 3)
  return Array.from({ length: quantos }, () => {
    const r = Math.sqrt(sortear()) * alcance
    const a = sortear() * 6.3
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r]
    return [x, altura(x, z), z]
  })
}

// A camada do maçarico acompanha a carne, um fio de cabelo acima dela.
function camadaTostada(original: BufferGeometry) {
  const forma = original.clone()
  forma.computeBoundingBox()
  const { min, max } = forma.boundingBox!
  const pos = forma.getAttribute('position')
  const nor = forma.getAttribute('normal')
  const uv = forma.getAttribute('uv')
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)]
    uv.setXY(i, (x - min.x) / (max.x - min.x), (z - min.z) / (max.z - min.z))
    pos.setXYZ(i, x + nor.getX(i) * 0.005, y + nor.getY(i) * 0.005, z + nor.getZ(i) * 0.005)
  }
  forma.deleteAttribute('color')
  forma.deleteAttribute('tinta')
  return forma
}

// ---- rolinhos

type Recheio = 'salmao' | 'atum' | 'grelhado' | 'skin' | 'empanado' | 'camarao'
const URAMAKI: Rolo = { raio: 0.3, altura: 0.38, p: 3.4 }

function recheioDoRolinho(recheio: Recheio, topo: number, semente: number, meio: number): Partes {
  const y = topo - 0.035
  const partes: Partes = [['creme', assentar(mover(bloco([meio * 0.85, 0.1, meio * 1.55], { semente: semente + 3, canto: 0.24, torto: 0.14, ondas: 0.08 }), [meio * 0.46, y, 0]), 0.9)]]
  const lugar: Trio = [-meio * 0.42, y + 0.006, 0]
  const corte: Trio = [meio * 0.95, 0.1, meio * 1.6]
  if (recheio === 'salmao' || recheio === 'atum') partes.push([recheio, mover(tira(corte, semente), lugar)])
  if (recheio === 'grelhado') partes.push(['grelhado', mover(tingir(tira(corte, semente), '#ffb48a'), lugar)])
  if (recheio === 'empanado' || recheio === 'camarao') {
    const cor = recheio === 'camarao' ? '#ffb27e' : '#fff0d0'
    partes.push([recheio === 'camarao' ? 'fibra' : 'empanado', mover(tingir(texturizarPorFace(bloco(corte, { semente, canto: 0.3, torto: 0.12, ondas: 0.14, seg: 3 }), 1.8), cor), lugar)])
  }
  if (recheio === 'skin') {
    const tiras = [0, 1, 2, 3].map((i) =>
      mover(texturizar(barra([meio * 1.5, 0.05, 0.055], { semente: semente + i, fileiras: 5 }), 0.8), [-meio * 0.75 + i * 0.045, y + (i % 2) * 0.02, 0], [0, Math.PI / 2 + (i - 1.5) * 0.12, 0]),
    )
    partes.push(['pele', juntar(tiras)])
  }
  return partes
}

// Arroz por fora com gergelim, alga em volta do recheio. Centro na origem, corte para cima.
function rolinho(recheio: Recheio, semente: number, leve: boolean, deitado = false): Partes {
  const sortear = criarSorteio(semente * 101 + 17)
  const { raio, altura, p } = URAMAKI
  const dentro = 0.165
  const lugares = [
    ...naParede(URAMAKI, qtd(190, leve), sortear),
    ...noCorte(URAMAKI, dentro + 0.03, qtd(84, leve), sortear),
    // deitado, o outro corte também aparece
    ...(deitado ? noCorte(URAMAKI, 0.03, qtd(90, leve), sortear).map((m) => new Matrix4().makeScale(1, -1, 1).multiply(m).multiply(new Matrix4().makeScale(1, -1, 1))) : []),
  ]
  const sementes = naParede({ raio, altura: altura * 0.94, p }, leve ? 46 : 110, sortear, 0.026)
  return [
    ['arroz', juntar([assentar(miolo({ raio: raio - 0.012, altura: altura - 0.012, p }), 0.75), arroz(lugares, leve)])],
    ['lisa', espalhar(graosBase().semente, sementes, GERGELIM)],
    ['nori', voltaDeAlga(dentro + 0.008, 4, altura / 2 + 0.012, 0.08)],
    ...recheioDoRolinho(recheio, altura / 2 + 0.01, semente, dentro),
  ]
}

const mexer = (partes: Partes, posicao: Trio, giro: Trio = [0, 0, 0]): Partes =>
  partes.map(([nome, forma]) => [nome, mover(forma, posicao, giro)])

function uramaki(recheio: Recheio, semente: number, leve: boolean): Partes {
  return mexer(rolinho(recheio, semente, leve), [0, URAMAKI.altura / 2 + 0.02, 0])
}

// O rolinho deitado, com a fatia de salmão abraçando por cima.
const ALTO_DEITADO = 0.6
function comCapa(recheio: Recheio, semente: number, leve: boolean) {
  const partes = mexer(rolinho(recheio, semente, leve, true), [0, 0.3, 0], [0, 0, -Math.PI / 2])
  const raio = 0.335
  const capa = barra([0.43, 0.062, 1.02], {
    semente,
    fileiras: 9,
    quina: 0.5,
    largura: (t) => 1 - Math.abs(t - 0.5) * 0.12,
    dobrar: (p) => {
      // enrola a largura da fatia em volta do rolinho
      const a = p.z / raio
      const r = (raio + p.y) * quadrado(a + Math.PI / 2, 3.2)
      p.set(p.x, 0.3 + Math.cos(a) * r, Math.sin(a) * r)
    },
  })
  texturizar(capa, 1.7, 0.4, new Vector3(0.45, 0.2, 0.87).normalize(), new Vector3(0.87, 0.1, -0.45).normalize())
  assentar(capa, 0.7, 0.6)
  return { partes, capa }
}
const topoDaCapa = (x: number, z: number) => {
  const a = Math.min(1.2, Math.abs(z) / 0.36)
  return 0.665 - a ** 3.2 * 0.13 - Math.max(0, Math.abs(x) - 0.2) * 0.8
}

function comCrispy(partes: Partes, topo: number, semente: number, batata = true) {
  const ninho = (batata ? crispyDeBatata : crispyDeCouve)()[semente % 3]
  partes.push(['seca', mover(ninho, [0, topo + 0.05, 0], [0, semente, 0], 0.78)])
}

function hossomaki(semente: number, leve: boolean, peixe: Peixe = 'salmao'): Partes {
  const sortear = criarSorteio(semente * 89 + 7)
  const rolo: Rolo = { raio: 0.265, altura: 0.38, p: 2.3 }
  const centro = rolo.altura / 2
  const lugares = noCorte(rolo, 0.1, qtd(110, leve), sortear)
  const alga = paraFora(
    grade(
      6,
      36,
      (u, v, p) => {
        const perfil: [number, number][] = [[0.9, -0.5], [1, -0.48], [1.01, -0.2], [1.01, 0.2], [1.0, 0.5], [0.955, 0.505], [0.95, 0.36]]
        const [r, y] = perfil[Math.round(u * 6)]
        const a = v * Math.PI * 2
        const longe = r * 0.29 * quadrado(a, 2.3) * (1 + Math.sin(a * 5 + y * 4) * 0.008)
        p.set(Math.cos(a) * longe, y * rolo.altura, Math.sin(a) * longe)
      },
      { fechada: true, uv: (u, v) => [v * 1.6, u * 0.4] },
    ),
  )
  return mexer(
    [
      ['nori', alga],
      ['arroz', juntar([miolo({ ...rolo, altura: rolo.altura - 0.03 }), arroz(lugares, leve)])],
      [peixe, mover(tira([0.2, 0.12, 0.19], semente), [0.005, centro - 0.03, 0])],
    ],
    [0, centro + 0.01, 0],
  )
}

// Rolinho empanado e frito: casca de panko, arroz, alga e o recheio no meio.
function hotRoll(recheio: 'salmao' | 'camarao' | 'doce', semente: number, leve: boolean): Partes {
  const doce = recheio === 'doce'
  const sortear = criarSorteio(semente * 67 + 29)
  const altura = 0.36
  const alto = altura / 2
  const perfil: [number, number][] = [[0, -0.5], [0.86, -0.5], [1, -0.4], [1.03, -0.14], [1.03, 0.14], [1.01, 0.4], [0.95, 0.51], [0.84, 0.5], [0.8, 0.4]]
  const casca = texturizarPorFace(
    paraFora(
      grade(
        8,
        leve ? 26 : 44,
        (u, v, p) => {
          const [r, y] = perfil[Math.round(u * 8)]
          const a = v * Math.PI * 2
          const farinha = 1 + ruido3(Math.cos(a) * 6, y * 9, Math.sin(a) * 6, semente) * 0.05 + ruido3(Math.cos(a) * 15, y * 20, Math.sin(a) * 15, semente) * 0.035
          const longe = r * 0.31 * quadrado(a, 2.5) * farinha
          p.set(Math.cos(a) * longe, y * altura * (1 + (farinha - 1) * 0.6), Math.sin(a) * longe)
        },
        { fechada: true },
      ),
    ),
    1.7,
  )
  const partes: Partes = [['empanado', assentar(tingir(casca, doce ? '#f3d3a2' : '#ffedcb'), 0.6)]]
  const rolo: Rolo = { raio: 0.25, altura: altura - 0.01, p: 2.4 }
  const topo = alto + 0.02
  if (doce) {
    // massa de chocolate, banana e morango, com calda em espiral
    partes.push(['lisa', tingir(miolo({ ...rolo, altura: altura + 0.01 }, '#ffffff'), '#7a4526')])
    const banana = pintar(
      mover(bola(3, (p) => p.set(p.x * 0.13, p.y * 0.045, p.z * 0.13)), [-0.05, alto + 0.012, 0.03]),
      (p) => ({ tinta: entre('#fbeec0', '#f0d489', Math.hypot(p.x + 0.05, p.z - 0.03) * 8), quanto: 1 }),
    )
    const morango = mover(bola(3, (p) => p.set(p.x * 0.09, p.y * 0.05, p.z * 0.1)), [0.1, alto + 0.025, -0.05])
    pintar(morango, (p) => ({ tinta: entre('#ff9d8e', '#d3202c', Math.hypot(p.x - 0.1, p.z + 0.05) * 13), quanto: 1 }))
    const calda = cobrirCom(
      paraFora(
        fio(
          curva(50, (t) => {
            const a = t * Math.PI * 4.6
            const r = 0.03 + t * 0.21
            return [Math.cos(a) * r, alto + 0.045 + (1 - t) * 0.03, Math.sin(a) * r]
          }),
          (t) => 0.018 * Math.min(1, t * 14 + 0.2, (1 - t) * 14 + 0.1),
          { lados: 7, achatado: 0.75 },
        ),
      ),
      '#32150a',
    )
    partes.push(['molhada', juntar([banana, morango, calda])])
  } else {
    partes.push(['arroz', juntar([miolo(rolo), arroz(noCorte(rolo, 0.14, qtd(72, leve), sortear), leve)])])
    partes.push(['nori', voltaDeAlga(0.142, 2.6, topo - 0.004, 0.06)])
    partes.push(
      recheio === 'salmao'
        ? ['salmao', mover(tira([0.17, 0.1, 0.2], semente), [-0.03, topo - 0.03, 0])]
        : ['fibra', mover(tingir(tira([0.17, 0.1, 0.2], semente), '#ff9a68'), [-0.03, topo - 0.03, 0])],
    )
    partes.push(['creme', mover(bloco([0.08, 0.09, 0.17], { semente: semente + 1, canto: 0.3 }), [0.085, topo - 0.03, 0])])
    const altura = (x: number, z: number) => topo + 0.02 - degrau(0.26, 0.32, Math.hypot(x, z)) * 0.03
    partes.push([
      'molhada',
      juntar([
        riscos('#3a1607', altura, { alcance: 0.25, voltas: 4, semente, grosso: 0.017 }),
        cebolinha(salpicar(leve ? 9 : 16, 0.23, (x, z) => altura(x, z) + 0.012, semente), semente),
      ]),
    ])
  }
  return mexer(partes, [0, alto + 0.015, 0], [0, semente % 7, 0])
}

// ---- niguiri, sashimi e joe

const cairNasPontas = (queda: number, longo: number, barriga = 0.02) => (p: Vector3) => {
  const t = Math.abs(p.x) / (longo / 2)
  p.y += barriga * (1 - t * t) - queda * degrau(0.45, 1.1, t) - Math.max(0, Math.abs(p.z) - 0.12) * 0.22
}

function fatiaDePeixe(peixe: Peixe, semente: number) {
  const forma = barra([1.0, 0.1, 0.47], {
    semente,
    fileiras: 18,
    quina: 0.42,
    largura: (t) => 0.8 + 0.2 * Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI * 0.72),
    dobrar: cairNasPontas(0.13, 1.0),
  })
  return assentar(texturizar(forma, peixe === 'atum' ? 1.1 : 1.35, 0.35, VEIO_LONGO, VEIO_ATRAVES), 0.66, 0.6)
}

// Camarão aberto ao meio: branco com listras laranja e a cauda.
function fatiaDeCamarao(semente: number): Partes {
  const forma = barra([0.86, 0.1, 0.44], {
    semente,
    fileiras: 24,
    quina: 0.6,
    largura: (t) => misturar(0.62, 1, degrau(0, 0.45, t)) * misturar(1, 0.8, degrau(0.8, 1, t)),
    dobrar: (p) => {
      cairNasPontas(0.09, 0.86)(p)
      p.y += Math.max(0, Math.cos(p.x * 46)) * 0.008 - Math.exp(-(p.z * p.z) * 900) * 0.014
    },
  })
  pintar(texturizar(forma, 2), (p, n) => {
    const gomo = Math.cos(p.x * 46 + Math.abs(p.z) * 5 + ruido3(p.x * 7, 1, p.z * 9, semente) * 1.1)
    const beira = degrau(0.1, 0.22, Math.abs(p.z))
    return { tinta: entre('#ffab78', '#ee6a34', beira), quanto: degrau(0.05, 0.7, gomo) * (0.35 + beira * 0.55) * degrau(-0.2, 0.3, n.y) }
  })
  tingir(forma, '#fff3e8')
  const cauda = juntar(
    [-0.4, 0.4].map((abre) =>
      mover(
        paraFora(
          grade(6, 6, (u, v, p) => {
            const a = v * Math.PI * 2
            const largo = Math.sin(Math.min(1, u * 1.1 + 0.08) * Math.PI * 0.75) * 0.06
            p.set(-u * 0.2, Math.sin(a) * 0.014, Math.cos(a) * largo)
          }, { fechada: true }),
        ),
        [-0.39, -0.06, 0],
        [0, abre, 0.25],
      ),
    ),
  )
  pintar(cauda, (p) => ({ tinta: entre('#f07a3a', '#b9300f', (-p.x - 0.39) * 5), quanto: 1 }))
  return [['fibra', assentar(forma, 0.66, 0.6)], ['lisa', cauda]]
}

function camaDeArroz(semente: number, leve: boolean) {
  const sortear = criarSorteio(semente * 43 + 19)
  const [a, b, c] = [0.39, 0.14, 0.2]
  const oval = (p: Vector3) => {
    const n = (Math.abs(p.x) ** 2.8 + Math.abs(p.y) ** 2.8 + Math.abs(p.z) ** 2.8) ** (1 / 2.8)
    return p.multiplyScalar(1 / n)
  }
  const dentro = tingir(bola(3, (p) => { oval(p); p.set(p.x * a * 0.97, p.y * b * 0.97, p.z * c * 0.97) }), '#efe7d6')
  const total = qtd(230, leve)
  const lugares = Array.from({ length: total }, (_, i) => {
    const y = 1 - ((i + 0.5) / total) * 2
    const r = Math.sqrt(1 - y * y)
    const direcao = new Vector3(Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r)
    const ponto = oval(direcao.clone())
    const fora = new Vector3(ponto.x / a, ponto.y / b, ponto.z / c).normalize()
    return deitar(sortear, ponto.set(ponto.x * a, ponto.y * b, ponto.z * c), fora, 0.9 + sortear() * 0.3)
  })
  return assentar(mover(juntar([assentar(dentro, 0.7), arroz(lugares, leve)]), [0, 0.15, 0]), 0.72, 0.5)
}

function nigiri(tipo: 'salmao' | 'atum' | 'camarao', semente: number, leve: boolean) {
  const partes: Partes = [['arroz', camaDeArroz(semente, leve)]]
  let fatia: BufferGeometry | undefined
  if (tipo === 'camarao') partes.push(...mexer(fatiaDeCamarao(semente), [0, 0.335, 0]))
  else {
    fatia = mover(fatiaDePeixe(tipo, semente), [0, 0.335, 0])
    partes.push([tipo, fatia])
  }
  return { partes, fatia }
}

function sashimi(semente: number) {
  const forma = barra([0.72, 0.15, 0.42], {
    semente,
    fileiras: 10,
    quina: 0.32,
    largura: (t) => 0.86 + 0.14 * Math.sin(t * Math.PI),
    dobrar: cairNasPontas(0.03, 0.72, 0.012),
  })
  texturizar(forma, 1.5, 0.35, VEIO_LONGO, VEIO_ATRAVES)
  return assentar(mover(forma, [0, 0.17, 0], [0.3, 0, 0]), 0.62)
}

// Joe: a fatia dá a volta no arroz e segura o salmão batido com cream cheese.
function joe(semente: number, leve: boolean, flambado: boolean) {
  const sortear = criarSorteio(semente * 61 + 5)
  const [ox, oz] = [1.12, 0.92]
  const faixa = grade(
    9,
    44,
    (u, v, p) => {
      // sobe por fora e desce por dentro; as pontas se cruzam num dos lados
      const perfil: [number, number][] = [[0.94, 0.02], [1.02, 0.03], [1.07, 0.14], [1.08, 0.26], [1.05, 0.37], [0.99, 0.42], [0.91, 0.425], [0.86, 0.38], [0.86, 0.3], [0.86, 0.2]]
      const [r, y] = perfil[Math.round(u * 9)]
      const a = v * Math.PI * 2
      const cruza = Math.exp(-(((a - 1.2) / 0.16) ** 2)) * 0.05
      const onda = Math.sin(a * 3 + semente) * 0.02 + Math.sin(a * 7) * 0.008
      const longe = (r + cruza + Math.sin(a * 5 + y * 7) * 0.018) * 0.3
      p.set(Math.cos(a) * longe * ox, y + (y > 0.2 ? onda : 0), Math.sin(a) * longe * oz)
    },
    { fechada: true, uv: (u, v) => [v * 1.6 + u * 0.12, u * 0.55 + v * 0.3] },
  )
  const partes: Partes = [['salmao', assentar(paraFora(faixa), 0.62)]]
  const rolo: Rolo = { raio: 0.27, altura: 0.34, p: 2 }
  partes.push(['arroz', mover(juntar([miolo(rolo), arroz(noCorte(rolo, 0.02, qtd(90, leve), sortear), leve)]), [0, 0.18, 0])])
  partes.push(['creme', mover(colherada(0.2, semente), [0, 0.37, 0])])
  let tostavel: BufferGeometry | undefined
  if (flambado) {
    // aberta por cima, para o maçarico
    tostavel = barra([0.6, 0.06, 0.42], {
      semente: semente + 2,
      fileiras: 12,
      largura: (t) => 0.8 + 0.2 * Math.sin(t * Math.PI),
      dobrar: (p) => {
        const r = Math.hypot(p.x / 0.3, p.z / 0.21)
        p.y += 0.5 - r * r * 0.075 + Math.sin(p.x * 14 + semente) * 0.012
      },
    })
    texturizar(tostavel, 1.7, 0.4, VEIO_LONGO, VEIO_ATRAVES)
    partes.push(['salmao', tostavel])
  } else {
    // salmão picado na ponta da faca
    const cubos = Array.from({ length: 9 }, (_, i) => {
      const a = i * 2.4
      const r = 0.05 + Math.sqrt(i / 9) * 0.13
      return mover(
        texturizar(bloco([0.115, 0.08, 0.1], { semente: semente + i * 3, canto: 0.2, torto: 0.3, ondas: 0.08 }), 2),
        [Math.cos(a) * r * 1.1, 0.505 - r * 0.42, Math.sin(a) * r * 0.92],
        [(sortear() - 0.5) * 0.9, sortear() * 6, (sortear() - 0.5) * 0.9],
      )
    })
    partes.push(['salmao', juntar(cubos)])
  }
  const alto = (x: number, z: number) => (flambado ? 0.545 : 0.56) - Math.hypot(x, z) * 0.42
  partes.push(['molhada', cebolinha(salpicar(leve ? 6 : 10, 0.17, alto, semente), semente)])
  return { partes, tostavel }
}

// ---- temaki

const CONE = 1.15
const INCLINACAO = 0.66 // radianos acima da tábua
type Temaki = { peixe: 'salmao' | 'atum' | 'camarao'; crocante?: boolean; flambado?: boolean; camaraoEmpanado?: boolean; molhos?: string[] }

function temaki({ peixe, crocante, flambado, camaraoEmpanado, molhos = [] }: Temaki, semente: number, leve: boolean) {
  const sortear = criarSorteio(semente * 37 + 3)
  // folha enrolada em cone: a borda de cima fica torta e a ponta passa por cima
  const folha = grade(
    10,
    48,
    (u, v, p) => {
      const a = v * Math.PI * 2 * 1.16
      const y = u * (CONE + 0.1 * Math.sin(a * 0.86 + 0.4) + 0.05 * Math.cos(a * 1.7))
      const r = 0.012 + (y / CONE) * 0.335 + v * 0.018 + Math.sin(a * 4 + y * 5) * 0.005
      p.set(Math.cos(a) * r, y, Math.sin(a) * r)
    },
    { uv: (u, v) => [v * 1.6, u * 1.1] },
  )
  const cone: Partes = [
    crocante ? ['empanado', tingir(texturizarPorFace(juntar([folha, avesso(folha)]), 1.5), '#ffe9c4')] : ['nori', folha],
  ]
  const boca = CONE - 0.02
  const monte: Rolo = { raio: 0.3, altura: 0.1, p: 2 }
  const centro = tingir(bola(3, (p) => p.set(p.x * 0.3, p.y * 0.12, p.z * 0.3)), '#efe7d6')
  const graos = noCorte(monte, 0.02, qtd(120, leve), sortear)
  const lista: BufferGeometry[] = [centro, mover(arroz(graos, leve), [0, 0.03, 0])]
  cone.push(['arroz', mover(juntar(lista), [0, boca - 0.03, 0])])
  const cubos = Array.from({ length: 13 }, (_, i) => {
    const a = i * 2.4 + 0.4
    const r = Math.sqrt((i + 0.3) / 13) * 0.25
    const corte: Trio = [0.2 + sortear() * 0.04, 0.13, 0.15]
    const cubo = bloco(corte, { semente: semente + i * 5, canto: 0.18, torto: 0.22, ondas: 0.08, seg: 2 })
    const alto = boca + 0.13 + (1 - (r / 0.25) ** 2) * 0.17
    return mover(texturizar(cubo, 1.7), [Math.cos(a) * r, alto, Math.sin(a) * r], [(sortear() - 0.5) * 1.1, sortear() * 6, (sortear() - 0.5) * 1.1])
  })
  const monteDePeixe = juntar(cubos.map((cubo) => assentar(cubo, 0.72)))
  if (peixe === 'camarao') tingir(monteDePeixe, '#ffa273')
  cone.push([peixe === 'camarao' ? 'fibra' : peixe, monteDePeixe])
  cone.push(['creme', mover(colherada(0.13, semente), [0.05, boca + 0.27, -0.12])])
  if (camaraoEmpanado) {
    const empanado = texturizarPorFace(
      deformar(barra([0.42, 0.13, 0.13], { semente, quina: 1, fileiras: 10 }), (p) => p.multiplyScalar(1 + ruido3(p.x * 20, p.y * 20, p.z * 20, 3) * 0.08)),
      1.7,
    )
    cone.push(['empanado', mover(tingir(empanado, '#ffe9c4'), [-0.14, boca + 0.34, 0.08], [0, 0, 1.9])])
  }
  const altura = (x: number, z: number) => boca + 0.375 - Math.hypot(x, z) * 0.55
  const molho = molhos.map((cor, i) => riscos(cor, altura, { alcance: 0.2, voltas: 3, semente: semente + i * 3, grosso: 0.016 }))
  const verdes = flambado ? [] : [cebolinha(salpicar(leve ? 8 : 14, 0.2, (x, z) => altura(x, z) + 0.012, semente), semente)]
  if (molho.length + verdes.length) cone.push(['molhada', juntar([...molho, ...verdes])])

  const partes = mexer(cone, [0, 0, 0], [0, 0, -(Math.PI / 2 - INCLINACAO)])
  const prontas = mexer(partes, [-0.5, 0.14, 0])
  // apoio de madeira, como o cone é servido
  const apoio = bloco([0.2, 0.32, 0.46], { semente: 5, canto: 0.06, torto: 0, ondas: 0 })
  prontas.push(['fibra', assentar(mover(tingir(texturizar(apoio, 2), '#6a4a32'), [0.02, 0.16, 0]), 0.7)])
  let tostavel: BufferGeometry | undefined
  if (flambado) {
    // a fatia fica quase na horizontal, para o maçarico alcançar
    const fatia = barra([0.42, 0.11, 0.62], { semente, fileiras: 9, dobrar: (p) => void (p.y -= p.z * p.z * 0.5) })
    texturizar(fatia, 1.6, 0.4, VEIO_ATRAVES, VEIO_LONGO)
    tostavel = mover(fatia, [0.47, 1.05, 0], [0, 0, -0.2])
    prontas.push(['salmao', tostavel])
    const emCima = (x: number, z: number) => 1.115 - (x - 0) * 0.2 - z * z * 0.5
    prontas.push([
      'molhada',
      mover(
        juntar([
          riscos('#3a1607', emCima, { alcance: 0.17, voltas: 3, semente }),
          cebolinha(salpicar(leve ? 6 : 10, 0.17, (x, z) => emCima(x, z) + 0.012, semente), semente),
        ]),
        [0.47, 0, 0],
      ),
    ])
  }
  return { partes: prontas, tostavel }
}

// O outro lado da massa, para as duas faces aparecerem.
function avesso(forma: BufferGeometry) {
  const copia = forma.clone()
  const indice = copia.index!
  for (let i = 0; i < indice.count; i += 3) {
    const a = indice.getX(i)
    indice.setX(i, indice.getX(i + 1))
    indice.setX(i + 1, a)
  }
  copia.computeVertexNormals()
  return copia
}

// ---- acompanhamentos da tábua

// Gengibre em conserva: lâminas finas e onduladas, uma por cima da outra.
export const gengibre = () =>
  juntar(
    Array.from({ length: 7 }, (_, i) =>
      mover(
        cobrirCom(
          paraCima(
            grade(5, 16, (u, v, p) => {
              const a = v * Math.PI * 2
              const r = (1 - u) * 0.17 * (1 + 0.12 * Math.sin(a * 2 + i))
              const [x, z] = [Math.cos(a) * r, Math.sin(a) * r * 0.72]
              p.set(x, Math.sin(x * 22 + i * 2) * 0.025 + Math.abs(z) * 0.35, z)
            }, { fechada: true }),
          ),
          i % 2 ? '#f6b9ab' : '#fbd3c4',
        ),
        [Math.sin(i * 2.2) * 0.07, 0.03 + i * 0.024, Math.cos(i * 1.7) * 0.07],
        [Math.sin(i) * 0.3, i * 1.3, Math.cos(i * 2) * 0.3],
      ),
    ),
  )
export const wasabi = () =>
  assentar(
    tingir(
      bola(6, (p) => {
        const dobra = 1 + ruido3(p.x * 2, p.y * 3, p.z * 2, 8) * 0.22 + ruido3(p.x * 7, p.y * 7, p.z * 7, 4) * 0.06
        p.multiplyScalar(0.16 * dobra)
        p.y = Math.max(-0.05, p.y) * 0.85 + 0.05
      }),
      '#a9cf4e',
    ),
    0.6,
  )

// ---- cardápio de peças

type Receita = (semente: number, leve: boolean) => { partes: Partes; tostavel?: BufferGeometry }

const TARE = '#3a1607'
const comRiscos = (partes: Partes, cor: string, altura: (x: number, z: number) => number, semente: number, alcance = 0.25) => {
  partes.push(['molhada', riscos(cor, altura, { alcance, voltas: 4, semente })])
  return partes
}

const receitas = {
  nigiriSalmao: (s, leve) => ({ partes: nigiri('salmao', s, leve).partes }),
  nigiriAtum: (s, leve) => ({ partes: nigiri('atum', s, leve).partes }),
  nigiriCamarao: (s, leve) => ({ partes: nigiri('camarao', s, leve).partes }),
  nigiriMacaricado: (s, leve) => {
    const { partes, fatia } = nigiri('salmao', s, leve)
    return { partes, tostavel: fatia }
  },
  hossomaki: (s, leve) => ({ partes: hossomaki(s, leve) }),
  uramaki: (s, leve) => ({ partes: uramaki('salmao', s, leve) }),
  uramakiCapa: (s, leve) => {
    const { partes, capa } = comCapa('salmao', s, leve)
    partes.push(['salmao', capa])
    return { partes: comRiscos(partes, TARE, topoDaCapa, s, 0.2) }
  },
  uramakiFlambado: (s, leve) => {
    const { partes, capa } = comCapa('salmao', s, leve)
    partes.push(['salmao', capa])
    partes.push(['molhada', cebolinha(salpicar(8, 0.17, topoDaCapa, s), s)])
    return { partes, tostavel: capa }
  },
  uramakiGrelhado: (s, leve) => {
    const { partes, capa } = comCapa('grelhado', s, leve)
    partes.push(['salmao', capa])
    comCrispy(partes, ALTO_DEITADO + 0.08, s)
    return { partes }
  },
  uramakiSkin: (s, leve) => {
    const partes = uramaki('skin', s, leve)
    // colherada de maracujá, com as sementes
    const calda = cobrirCom(
      bola(4, (p) => {
        const a = Math.atan2(p.z, p.x)
        const escorre = 1 + 0.18 * Math.sin(a * 3 + s) + 0.1 * Math.sin(a * 5)
        p.set(p.x * 0.19 * escorre, Math.max(p.y, -0.2) * 0.05, p.z * 0.19 * escorre)
      }),
      '#f2a616',
    )
    const sortear = criarSorteio(s + 9)
    const sementes = Array.from({ length: 6 }, (_, i) =>
      mover(cobrirCom(bola(1, (p) => p.set(p.x * 0.024, p.y * 0.012, p.z * 0.016)), '#1a120b'), [Math.cos(i * 2.4) * 0.03 * i * 0.8, 0.042 - i * 0.0025, Math.sin(i * 2.4) * 0.03 * i * 0.8], [0, sortear() * 6, 0]),
    )
    partes.push(['molhada', mover(juntar([calda, ...sementes]), [0, 0.425, 0])])
    return { partes }
  },
  uramakiEmpanado: (s, leve) => ({ partes: comRiscos(uramaki('empanado', s, leve), TARE, () => 0.43, s) }),
  hotRoll: (s, leve) => ({ partes: hotRoll('salmao', s, leve) }),
  hotRollCamarao: (s, leve) => ({ partes: hotRoll('camarao', s, leve) }),
  hotDoce: (s, leve) => ({ partes: hotRoll('doce', s, leve) }),
  joe: (s, leve) => ({ partes: joe(s, leve, false).partes }),
  joeFlambado: (s, leve) => joe(s, leve, true),
  sashimi: (s) => ({ partes: [['salmao', sashimi(s)]] as Partes }),
  sashimiFlambado: (s) => {
    const fatia = sashimi(s)
    return { partes: [['salmao', fatia]] as Partes, tostavel: fatia }
  },
  temaki: (s, leve) => temaki({ peixe: 'salmao' }, s, leve),
  temakiAtum: (s, leve) => temaki({ peixe: 'atum' }, s, leve),
  temakiCamarao: (s, leve) => temaki({ peixe: 'camarao' }, s, leve),
  temakiHot: (s, leve) => temaki({ peixe: 'salmao', crocante: true, molhos: [TARE] }, s, leve),
  temakiFlambado: (s, leve) => temaki({ peixe: 'salmao', flambado: true }, s, leve),
  temakiFlambadoCamarao: (s, leve) => temaki({ peixe: 'salmao', flambado: true, camaraoEmpanado: true }, s, leve),
  temakiChefe: (s, leve) => temaki({ peixe: 'salmao', crocante: true, molhos: ['#9a5a14', '#b02c18'] }, s, leve),
} satisfies Record<string, Receita>

export type NomeDaPeca = keyof typeof receitas

// Duas versões de cada peça bastam: o giro de cada uma na tábua faz o resto.
export const VERSOES = 2
const prontas = new Map<string, PecaPronta>()

export function pecaDeSushi(nome: NomeDaPeca, versao: number, leve: boolean): PecaPronta {
  const chave = `${nome}|${versao % VERSOES}|${leve}`
  let pronta = prontas.get(chave)
  if (!pronta) {
    const { partes, tostavel } = (receitas[nome] as Receita)(3 + (versao % VERSOES) * 11, leve)
    const tostado = tostavel && camadaTostada(tostavel)
    const porSuperficie = new Map<NomeDaSuperficie, BufferGeometry[]>()
    for (const [superficie, forma] of partes) {
      porSuperficie.set(superficie, [...(porSuperficie.get(superficie) ?? []), forma])
    }
    pronta = {
      partes: [...porSuperficie].map(([superficie, formas]) => ({ superficie, forma: juntar(formas) })),
      tostado,
    }
    prontas.set(chave, pronta)
  }
  return pronta
}
