import type { BufferGeometry } from 'three'
import { assentar, centrar, curva, entre, fio, grade, graozinho, mover, paraFora, pintar, tingir } from './malha'
import { crispyDeAlhoPoro, crispyDeBatata, crispyDeCouve, chips } from './complementos'
import { criarSorteio, degrau, ruido3 } from './ruido'
import type { NomeDaSuperficie } from './superficies'

// O que se salpica por cima do poke pronto.

const vezes = <T,>(n: number, fazer: (i: number) => T) => Array.from({ length: n }, (_, i) => fazer(i))

export type Crocante = {
  formas: BufferGeometry[]
  superficie: NomeDaSuperficie
  cores: string[]
  quantidade: number
  tomba: number // quanto cada pedaço pode se inclinar
}

// Semente em gota.
const gergelim = () =>
  vezes(2, (i) =>
    tingir(
      graozinho(false, (p) => {
        const t = p.x * 0.5 + 0.5
        p.set(p.x * 0.04, p.y * 0.013, p.z * 0.023 * (1.15 - t * 0.75))
      }),
      i ? '#ffffff' : '#fff6e0',
    ),
  )

// Rodelas de cebolinha: tubinhos ocos, cortados na diagonal.
const cebolinha = () =>
  vezes(3, (i) => {
    const raio = 0.036 + i * 0.006
    const alto = 0.022 + i * 0.014
    const perfil = [[1, 0], [1, 1], [0.66, 1], [0.62, 0], [1, 0]]
    const forma = grade(
      4,
      12,
      (u, v, p) => {
        const [r, y] = perfil[Math.round(u * 4)]
        const a = v * Math.PI * 2
        p.set(Math.cos(a) * r * raio, (y - 0.5) * alto + Math.cos(a) * raio * 0.35, Math.sin(a) * r * raio * 0.9)
      },
      { fechada: true },
    )
    return pintar(paraFora(forma), (p) => ({ cor: entre('#d6ec9a', ['#4f9a2c', '#6db53a', '#3a8424'][i], degrau(0.7, 0.95, Math.hypot(p.x, p.z) / raio)) }))
  })

// Tirinhas de alga cortadas à tesoura.
const algaPicada = (comprimento: number, largura: number) => () =>
  vezes(3, (n) =>
    centrar(
      grade(
        5,
        2,
        (u, v, p) => {
          p.set((u - 0.5) * comprimento, Math.sin(u * 3 + n) * 0.022 + ruido3(u * 4, v * 3, n, 4) * 0.012, (v - 0.5) * largura)
        },
        { uv: (u, v) => [u * 0.4 + n * 0.2, v * 0.1 + n * 0.31] },
      ),
    ),
  )

// Cebola frita: anéis quebrados, escuros nas pontas.
const cebolaFrita = () =>
  vezes(4, (n) => {
    const sortear = criarSorteio(330 + n)
    const abre = 1.4 + sortear() * 1.8
    const raio = 0.062 + sortear() * 0.035
    const forma = fio(
      curva(7, (t) => {
        const a = (t - 0.5) * abre
        return [Math.sin(a) * raio, Math.sin(t * 6 + n) * 0.014, Math.cos(a) * raio]
      }),
      (t) => 0.024 * (0.8 + 0.5 * Math.sin(t * 9 + n)),
      { lados: 5, achatado: 0.5, giro: 0.4 },
    )
    return assentar(centrar(pintar(forma, (p) => ({ cor: entre('#eba851', '#a4541c', Math.abs(p.x) * 13 - 0.2) }))), 0.7)
  })

// Lascas de coco tostado, encurvadas.
const cocoTostado = () =>
  vezes(3, (n) =>
    pintar(
      centrar(
        paraFora(
          grade(
            7,
            6,
            (u, v, p) => {
              const a = v * Math.PI * 2
              p.set((u - 0.5) * (0.2 - n * 0.03), Math.sin(u * Math.PI) * 0.035 + Math.sin(a) * 0.006, Math.cos(a) * 0.036 * Math.sqrt(Math.sin(u * Math.PI) + 0.08))
            },
            { fechada: true },
          ),
        ),
      ),
      (p) => ({ cor: entre('#fffaf0', '#cf9a5c', degrau(0.018, 0.04, Math.abs(p.z)) * 0.8 + degrau(0.06, 0.1, Math.abs(p.x)) * 0.5) }),
    ),
  )

// Punhados menores, para se espalharem pelo poke inteiro.
const menores = (fazer: () => BufferGeometry[], escala: number) => () => fazer().map((forma) => mover(forma, [0, 0, 0], [0, 0, 0], escala))

const receitas = {
  gergelim: () => ({ formas: gergelim(), superficie: 'lisa', cores: ['#f3dfae', '#1a1512', '#ecd196', '#e2b872', '#241d18', '#f7e8c4'], quantidade: 190, tomba: 0.9 }),
  nori: () => ({ formas: algaPicada(0.24, 0.032)(), superficie: 'nori', cores: ['#ffffff', '#cfd8cc'], quantidade: 80, tomba: 0.9 }),
  couve: () => ({ formas: menores(crispyDeCouve, 0.8)(), superficie: 'seca', cores: ['#ffffff', '#dfeedd'], quantidade: 24, tomba: 0.7 }),
  cebolinha: () => ({ formas: cebolinha(), superficie: 'molhada', cores: ['#ffffff', '#e6f2d8'], quantidade: 90, tomba: 1.6 }),
  algaPicada: () => ({ formas: algaPicada(0.17, 0.04)(), superficie: 'nori', cores: ['#ffffff', '#cfd8cc'], quantidade: 120, tomba: 1 }),
  alhoPoro: () => ({ formas: menores(crispyDeAlhoPoro, 0.92)(), superficie: 'seca', cores: ['#ffffff', '#fff2d2'], quantidade: 22, tomba: 0.6 }),
  batataCrispy: () => ({ formas: menores(crispyDeBatata, 0.92)(), superficie: 'seca', cores: ['#ffffff', '#ffe8c8'], quantidade: 22, tomba: 0.6 }),
  cebolaCrispy: () => ({ formas: cebolaFrita(), superficie: 'seca', cores: ['#ffffff', '#f2d8bc', '#ffe9cf'], quantidade: 150, tomba: 1.2 }),
  coco: () => ({ formas: cocoTostado(), superficie: 'lisa', cores: ['#ffffff', '#fff6e6'], quantidade: 85, tomba: 0.9 }),
  chipsAipim: () => ({ formas: chips('#fdf1cf', '#ecd49a', 0.25, 0.8)(), superficie: 'chips', cores: ['#ffffff', '#fff6e2'], quantidade: 13, tomba: 0.9 }),
  chipsDoce: () => ({ formas: chips('#f7b452', '#b8601c', 0.24)(), superficie: 'chips', cores: ['#ffffff', '#ffe9cc'], quantidade: 13, tomba: 0.9 }),
  chipsSalsa: () => ({ formas: chips('#ffcf4a', '#d98a1e', 0.2, 1.3)(), superficie: 'chips', cores: ['#ffffff', '#ffefc4'], quantidade: 16, tomba: 1 }),
} satisfies Record<string, () => Crocante>

export type TipoCrocante = keyof typeof receitas

const prontos = new Map<TipoCrocante, Crocante>()
export function crocante(tipo: TipoCrocante): Crocante {
  let feito = prontos.get(tipo)
  if (!feito) prontos.set(tipo, (feito = receitas[tipo]()))
  return feito
}
