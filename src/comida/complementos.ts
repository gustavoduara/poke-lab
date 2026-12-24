import { Vector3 } from 'three'
import {
  assentar,
  bloco,
  bola,
  centrar,
  cobrirCom,
  corDe,
  curva,
  entre,
  fio,
  grade,
  juntar,
  lamina,
  mover,
  paraCima,
  paraFora,
  pintar,
  texturizar,
  texturizarPorFace,
  tingir,
  tufo,
  type Trio,
} from './malha'
import { criarSorteio, degrau, limitar, misturar, ruido3 } from './ruido'

// Frutas, legumes, grãos e crocantes.

const vezes = <T,>(n: number, fazer: (i: number) => T) => Array.from({ length: n }, (_, i) => fazer(i))

// ---- frutas

export const manga = () =>
  ([[0.3, 0.2, 0.25], [0.26, 0.23, 0.24], [0.38, 0.13, 0.24], [0.28, 0.2, 0.22]] as Trio[]).map((corte, i) =>
    assentar(
      pintar(texturizar(bloco(corte, { semente: 120 + i, canto: 0.15, torto: 0.18, ondas: 0.07, seg: 3 }), 1.1), (p) => ({
        cor: entre('#ffd23a', '#ffb21c', limitar(0.5 + p.x * 1.4 + ruido3(p.x * 4, p.y * 4, p.z * 4, i) * 0.4)),
      })),
      0.68,
    ),
  )

// Cunhas de abacaxi: largas na casca e finas no miolo.
const cunhas = (dentro: string, fora: string, tamanho: number) => () =>
  vezes(3, (i) => {
    const forma = bloco([0.33 * tamanho, 0.17 * tamanho, 0.3 * tamanho], { semente: 140 + i, canto: 0.1, torto: 0.12, ondas: 0.05, seg: 2 })
    const pos = forma.getAttribute('position')
    for (let k = 0; k < pos.count; k++) {
      const t = pos.getX(k) / (0.33 * tamanho) + 0.5
      pos.setZ(k, pos.getZ(k) * misturar(0.45, 1.25, t))
    }
    forma.computeVertexNormals()
    texturizar(forma, 1.9, 0, new Vector3(0.1, 0.3, 0.95), new Vector3(0.95, 0.2, 0.1))
    return assentar(pintar(forma, (p) => ({ cor: entre(dentro, fora, p.x / (0.33 * tamanho) + 0.5) })), 0.66)
  })
export const abacaxi = cunhas('#fff6cf', '#ffe37a', 1)
export const compotaDeAbacaxi = cunhas('#f0b23c', '#c97a18', 0.8)

// Fatias de abacate em leque: verde na casca, amarelo perto do caroço.
function fatiaDeAbacate(abertura: number, raio: number) {
  const forma = grade(
    14,
    8,
    (u, v, p) => {
      const t = (u - 0.5) * abertura
      const cheio = Math.sqrt(Math.max(0.02, Math.sin(u * Math.PI)))
      const a = v * Math.PI * 2
      // corte da fatia: largo no raio, fino na espessura
      const quina = (n: number) => Math.sign(n) * Math.abs(n) ** 0.6
      const r = raio + quina(Math.cos(a)) * 0.075 * cheio
      p.set(Math.sin(t) * r * 1.2, quina(Math.sin(a)) * 0.034, Math.cos(t) * r)
    },
    { fechada: true },
  )
  texturizar(paraFora(forma), 1.4)
  return pintar(forma, (p) => {
    const r = Math.hypot(p.x / 1.2, p.z)
    const t = (r - (raio - 0.075)) / 0.15
    return { cor: t < 0.78 ? entre('#fff2a6', '#dfe878', t * 1.25) : entre('#dfe878', '#6f9c30', (t - 0.78) * 4.4) }
  })
}
export const abacate = () =>
  vezes(3, (i) => {
    const leque = juntar(
      vezes(3, (k) => mover(fatiaDeAbacate(1.9 - i * 0.1, 0.17), [0, k * 0.03, (k - 1) * 0.085], [0.42, (k - 1) * 0.06 + i * 0.05, 0])),
    )
    leque.computeBoundingBox()
    const { min, max } = leque.boundingBox!
    leque.translate(0, -(min.y + max.y) / 2, -(min.z + max.z) / 2)
    return assentar(leque, 0.62)
  })

// Meio morango: casca com sementes e o corte virado para cima.
const PERFIL_DO_MORANGO: [number, number][] = [[0, -1], [0.3, -0.84], [0.62, -0.5], [0.86, -0.08], [0.97, 0.3], [0.9, 0.66], [0.62, 0.9], [0, 0.98]]
export const morango = () =>
  vezes(3, (i) => {
    const largura = 0.13 + i * 0.008
    const comprimento = 0.165 - i * 0.008
    const aneis = PERFIL_DO_MORANGO.length - 1
    const casca = grade(
      aneis,
      12,
      (u, v, p) => {
        const [r, y] = PERFIL_DO_MORANGO[Math.round(u * aneis)]
        const a = v * Math.PI
        p.set(Math.cos(a) * r * largura, -Math.sin(a) * r * largura * 0.92, y * comprimento)
      },
      { uv: (u, v) => [0.02 + v * 0.46, u] },
    )
    const corte = grade(
      aneis,
      8,
      (u, v, p) => {
        const [r, y] = PERFIL_DO_MORANGO[Math.round(u * aneis)]
        const x = v * 2 - 1
        p.set(-x * r * largura, (1 - x * x * 0.9) * 0.012 * r, y * comprimento)
      },
      { uv: (u, v) => { const [r, y] = PERFIL_DO_MORANGO[Math.round(u * aneis)]; return [0.75 - (v * 2 - 1) * r * 0.245, 0.5 + y * 0.49] } },
    )
    return juntar([assentar(paraFora(casca), 0.6), paraCima(corte)])
  })

// ---- legumes

export const tomate = (redondo: boolean) => () =>
  vezes(3, (i) => {
    const raio = 0.135
    const longo = redondo ? 1 : 1.28
    const casca = grade(
      6,
      18,
      (u, v, p) => {
        const a = v * Math.PI * 2
        const t = u * Math.PI * 0.5
        const r = Math.cos(t) * raio
        p.set(Math.cos(a) * r * longo, -Math.sin(t) * raio * 0.95, Math.sin(a) * r)
      },
      { fechada: true, uv: (u, v) => [0.04 + v * 0.42, u * 0.9] },
    )
    // o corte é plano, com a polpa um pouco afundada
    const corte = grade(
      5,
      18,
      (u, v, p) => {
        const a = v * Math.PI * 2
        const r = (1 - u) * raio
        p.set(Math.cos(a) * r * longo, 0.004 - Math.sin(u * Math.PI) * 0.007, Math.sin(a) * r)
      },
      { fechada: true, uv: (u, v) => { const a = v * Math.PI * 2; return [0.75 + Math.cos(a) * (1 - u) * 0.244, 0.5 + Math.sin(a) * (1 - u) * 0.488] } },
    )
    const forma = juntar([assentar(paraFora(casca), 0.62), paraCima(corte)])
    // uma de cada três mostra a casca
    return i === 2 ? mover(forma, [0, 0.02, 0], [2.3, 0.4, 0]) : mover(forma, [0, 0, 0], [0, i * 1.3, 0])
  })

// Tomate seco: pétalas murchas, dobradas e brilhando de azeite.
export const tomateSeco = () =>
  vezes(3, (i) =>
    assentar(
      pintar(
        lamina({
          raio: 0.17,
          espessura: 0.04,
          lados: 18,
          aneis: 3,
          contorno: (a) => 0.82 + 0.2 * Math.sin(a * 2 + i) + 0.07 * Math.sin(a * 5 + i * 2),
          onda: (x, z) => (x * x * 2.4 - z * z * 1.6) * 1.1 + ruido3(x * 11, i, z * 11, 3) * 0.035,
        }),
        (p) => {
          const beira = degrau(0.08, 0.17, Math.hypot(p.x, p.z))
          return { cor: entre('#c9301a', '#7a120a', beira * 0.7 + ruido3(p.x * 12, p.y * 12, p.z * 12, i) * 0.35) }
        },
      ),
      0.6,
    ),
  )

// Sunomono: rodelas finas de pepino em conserva, moles e transparentes.
export const sunomono = () =>
  vezes(4, (i) =>
    assentar(
      lamina({
        raio: 0.175,
        espessura: 0.017,
        lados: 22,
        aneis: 5,
        contorno: (a) => 1 + 0.05 * Math.sin(a * 2 + i),
        onda: (x, z) => Math.sin(x * 9 + i) * 0.02 + (i % 2 ? x * x * 2.2 : -z * z * 1.4 + 0.02) + z * x * 1.2 * (i > 1 ? 1 : -1),
      }),
      0.72,
      1,
    ),
  )
export const pepino = () =>
  vezes(3, (i) =>
    assentar(lamina({ raio: 0.16, espessura: 0.045, lados: 22, aneis: 4, contorno: (a) => 1 + 0.02 * Math.sin(a * 3 + i) }), 0.62, 1),
  )

// Punhado de tiras raladas, com as pontas finas.
const raladas = (quantos: number, comprimento: number, grossura: number, claro: string, escuro: string, curvatura = 0.5) => () =>
  vezes(3, (n) => {
    const forma = tufo(quantos, 30 + n, (sortear, i) => {
      const inicio = sortear() * Math.PI * 2
      const tamanho = comprimento * (0.65 + sortear() * 0.6)
      const dobra = (sortear() - 0.5) * 2 * curvatura
      const x0 = (sortear() - 0.5) * 0.26
      const z0 = (sortear() - 0.5) * 0.26
      const y0 = sortear() * 0.13
      const sobe = (sortear() - 0.5) * 0.12
      const tira = fio(
        curva(7, (t) => {
          const a = inicio + (t - 0.5) * dobra * 2.4
          const d = (t - 0.5) * tamanho
          return [x0 + Math.cos(a) * d, y0 + sobe * (t - 0.5) + Math.sin(t * Math.PI) * 0.03, z0 + Math.sin(a) * d]
        }),
        (t) => grossura * limitar(Math.sin(t * Math.PI) * 5 + 0.35),
        { lados: 5, achatado: 0.5, de: sortear() * 3 },
      )
      return tingir(tira, i % 3 ? claro : escuro)
    })
    return assentar(centrar(forma), 0.5, 0.85)
  })
export const cenoura = raladas(22, 0.34, 0.017, '#ff9a34', '#f5791a', 0.75)
export const repolho = raladas(16, 0.36, 0.02, '#8a3f8e', '#d9a8d4', 0.9)

// Cebola roxa em aros finos, com a borda roxa e a carne quase transparente.
const aros = (claro: string, borda: string, quantos: number, altura: number) => () =>
  vezes(3, (n) =>
    assentar(
      centrar(
        tufo(quantos, 60 + n, (sortear) => {
          const raio = 0.07 + sortear() * 0.13
          const abre = Math.PI * (1.1 + sortear() * 0.9)
          const inicio = sortear() * 6
          const x0 = (sortear() - 0.5) * 0.16
          const z0 = (sortear() - 0.5) * 0.16
          const y0 = sortear() * 0.14
          const tomba = (sortear() - 0.5) * 0.9
          const oval = 0.72 + sortear() * 0.4
          const aro = fio(
            curva(14, (t) => {
              const a = inicio + t * abre
              const x = Math.cos(a) * raio
              const z = Math.sin(a) * raio * oval
              return [x0 + x, y0 + x * tomba + Math.sin(a * 2) * 0.012, z0 + z]
            }),
            (t) => altura * (0.55 + 0.45 * Math.sin(t * Math.PI)),
            { lados: 5, achatado: 0.32, de: Math.PI / 2 },
          )
          return pintar(aro, (_, normal) => ({ cor: entre(claro, borda, limitar(Math.abs(normal.y) * 1.3 - 0.25)) }))
        }),
      ),
      0.62,
      0.9,
    ),
  )
export const cebolaRoxa = aros('#fff6fc', '#b0509c', 9, 0.026)
export const cebolaCaramelizada = aros('#c98232', '#7a3d0e', 12, 0.024)

// Buquê de brócolis: talos que se abrem e floretes cheios.
export const brocolis = () =>
  vezes(3, (n) => {
    const sortear = criarSorteio(700 + n)
    const cabecas = vezes(6, (i) => {
      const a = (i / 5) * Math.PI * 2 + n
      const r = i === 5 ? 0 : 0.085
      const alto = i === 5 ? 0.17 : 0.12 + sortear() * 0.03
      return { x: Math.cos(a) * r, y: alto, z: Math.sin(a) * r, raio: 0.075 + sortear() * 0.018 }
    })
    const flores = cabecas.map((c, i) =>
      mover(
        pintar(
          texturizarPorFace(
            bola(4, (p) => {
              p.multiplyScalar(c.raio * (1 + ruido3(p.x * 4, p.y * 4, p.z * 4, i + n * 9) * 0.22))
              if (p.y < 0) p.y *= 0.55
            }),
            2.6,
          ),
          (p) => ({ cor: entre('#2c6420', '#64a03a', p.y / c.raio + 0.25) }),
        ),
        [c.x, c.y, c.z],
      ),
    )
    const talos = cabecas.map((c) =>
      cobrirCom(fio(curva(3, (t) => [c.x * t, -0.09 + (c.y + 0.06) * t, c.z * t]), (t) => 0.04 - t * 0.014, { lados: 6 }), '#a9c878'),
    )
    return assentar(centrar(mover(juntar([...flores, ...talos]), [0, 0, 0], [0.35 + n * 0.25, 0, 0.2], 1.12)), 0.5)
  })

export const beterraba = () =>
  vezes(3, (i) => assentar(tingir(texturizar(bloco([0.22, 0.19, 0.22], { semente: 160 + i, canto: 0.1, torto: 0.16, ondas: 0.03 }), 1.6), '#8a1746'), 0.55))

// Edamame em grãos: favas verdes, com a dobra do lado.
export const edamame = () =>
  vezes(3, (i) =>
    assentar(
      pintar(
        bola(4, (p) => {
          p.set(p.x * 0.105, p.y * 0.062, p.z * 0.074)
          p.z += p.x * p.x * (2.2 + i * 0.4)
          if (p.z < 0.01) p.y *= 0.86
        }),
        (p) => ({ cor: entre('#a5cc4e', '#76a82e', limitar(0.5 - p.x * 5)) }),
      ),
      0.6,
    ),
  )

// Broto: talos brancos com as folhinhas na ponta.
export const broto = () =>
  vezes(3, (n) =>
    assentar(
      centrar(
        tufo(13, 90 + n, (sortear) => {
          const a = sortear() * 6.3
          const longo = 0.3 + sortear() * 0.14
          const x0 = (sortear() - 0.5) * 0.2
          const z0 = (sortear() - 0.5) * 0.2
          const y0 = sortear() * 0.12
          const vira = (sortear() - 0.5) * 2.4
          const caminho = curva(8, (t) => {
            const d = a + vira * (t - 0.5)
            return [x0 + Math.cos(d) * (t - 0.5) * longo, y0 + Math.sin(t * 3) * 0.04, z0 + Math.sin(d) * (t - 0.5) * longo]
          })
          const talo = tingir(fio(caminho, (t) => 0.013 - t * 0.003, { lados: 5 }), '#fdfbee')
          const fim = caminho[caminho.length - 1]
          const folha = mover(tingir(bola(1, (p) => p.set(p.x * 0.034, p.y * 0.012, p.z * 0.02)), '#b9cf5a'), [fim.x, fim.y, fim.z], [0, a, 0])
          return juntar([talo, folha])
        }),
      ),
      0.62,
      0.9,
    ),
  )

// ---- frios e queijos

// Cream cheese no saco de confeitar: a flor de estrias que vai no poke.
export const creamCheese = () =>
  vezes(2, (n) => {
    const voltas = 2.6
    const passos = 54
    const forma = fio(
      curva(passos, (t) => {
        const r = 0.15 * (1 - t) ** 0.8
        const a = t * voltas * Math.PI * 2 + n * 2
        return [Math.cos(a) * r, -0.06 + t * 0.24, Math.sin(a) * r]
      }),
      () => 1,
      { lados: 28 },
    )
    // as estrias do bico
    const pos = forma.getAttribute('position')
    const caminho = curva(passos, (t) => {
      const r = 0.15 * (1 - t) ** 0.8
      const a = t * voltas * Math.PI * 2 + n * 2
      return [Math.cos(a) * r, -0.06 + t * 0.24, Math.sin(a) * r]
    })
    for (let i = 0; i <= passos; i++) {
      const t = i / passos
      const grosso = 0.092 * Math.min(1, t * 14 + 0.2) * (1 - t * 0.62) * Math.min(1, (1.0 - t) * 9 + 0.04)
      for (let j = 0; j <= 28; j++) {
        const k = i * 29 + j
        const estria = 1 + 0.13 * Math.cos(((j % 28) / 28) * Math.PI * 14)
        pos.setXYZ(
          k,
          caminho[i].x + (pos.getX(k) - caminho[i].x) * grosso * estria,
          caminho[i].y + (pos.getY(k) - caminho[i].y) * grosso * estria,
          caminho[i].z + (pos.getZ(k) - caminho[i].z) * grosso * estria,
        )
      }
    }
    forma.computeVertexNormals()
    forma.scale(1.4, 1.25, 1.4)
    return assentar(forma, 0.8, 0.8)
  })

// Kani desfiado em tiras grossas: branco com a casquinha vermelha.
export const kani = () =>
  vezes(3, (n) =>
    assentar(
      centrar(
        juntar(
          vezes(3, (i) => {
            const longo = 0.42 - i * 0.05
            const forma = fio(
              curva(8, (t) => [(t - 0.5) * longo, Math.sin(t * 3 + n) * 0.018 + i * 0.045, (i - 1) * 0.062 + Math.sin(t * 2.4 + i + n) * 0.025]),
              (t) => 0.044 * (0.7 + 0.3 * Math.sin(t * Math.PI)) * (t === 0 || t === 1 ? 0.75 : 1),
              { lados: 8, achatado: 0.72 },
            )
            texturizar(forma, 2.4, 0, new Vector3(0, 0.5, 0.85), new Vector3(1, 0, 0))
            return pintar(forma, (p, normal) => ({
              tinta: corDe(normal.y > 0.75 ? '#c92a16' : '#e04a28'),
              quanto: degrau(0.3, 0.62, normal.y * 0.8 + normal.z * 0.45 + ruido3(p.x * 14, p.y * 14, p.z * 14, 2) * 0.14) * 0.94,
            }))
          }),
        ),
      ),
      0.66,
    ),
  )

// Meio ovo de codorna, com a gema aparecendo.
export const ovoDeCodorna = () =>
  vezes(2, (i) => {
    const largo = 0.125
    const longo = 0.155
    const baixo = bola(5, (p) => {
      p.set(p.x * longo * (1 + p.x * 0.1), Math.min(0, p.y) * largo * 0.92, p.z * largo)
    })
    const corte = grade(
      7,
      22,
      (u, v, p) => {
        const a = v * Math.PI * 2
        const r = 1 - u
        const gema = 1 - degrau(0.5, 0.6, r)
        p.set(Math.cos(a) * r * longo * (1 + Math.cos(a) * r * 0.1), 0.002 + gema * 0.02, Math.sin(a) * r * largo)
      },
      { fechada: true },
    )
    paraCima(corte)
    pintar(corte, (p) => {
      const r = Math.hypot(p.x / longo, p.z / largo)
      return r < 0.58 ? { cor: entre('#f6a81c', '#ffc94a', r * 1.7) } : { cor: corDe('#fffdf4') }
    })
    tingir(baixo, '#fffdf4')
    return mover(juntar([assentar(baixo, 0.7), corte]), [0, 0, 0], [0.16 * (i ? 1 : -1), i, 0.1])
  })

// Pele de salmão frita em tiras que se enrolam.
export const peleDeSalmao = () =>
  vezes(4, (n) =>
    assentar(
      centrar(
        grade(
          12,
          3,
          (u, v, p) => {
            const a = (u - 0.5) * (1.1 + n * 0.35)
            const r = 0.2 - n * 0.015
            const z = (v - 0.5) * 0.14
            p.set(Math.sin(a) * r, Math.cos(a) * r + Math.sin(u * 14 + n) * 0.012, z + Math.sin(u * 5 + n) * 0.02)
            p.y += (v - 0.5) ** 2 * 0.12
          },
          { uv: (u, v) => [u * 0.55 + n * 0.21, v * 0.24 + n * 0.17] },
        ),
      ),
      0.7,
    ),
  )

// Alga em pedaços amassados, brilhando de óleo.
export const alga = () =>
  vezes(4, (n) =>
    assentar(
      centrar(
        grade(
          9,
          9,
          (u, v, p) => {
            const x = (u - 0.5) * (0.34 - n * 0.02)
            const z = (v - 0.5) * (0.3 - (n % 2) * 0.08)
            p.set(
              x + ruido3(u * 4, v * 4, 1, n) * 0.04,
              ruido3(u * 3.2, v * 3.2, 5, n + 3) * 0.12 + ruido3(u * 8, v * 8, 5, n + 9) * 0.045,
              z + ruido3(u * 4, v * 4, 9, n) * 0.04,
            )
          },
          { uv: (u, v) => [u * 0.5 + n * 0.2, v * 0.5 + n * 0.13] },
        ),
      ),
      0.6,
      1,
    ),
  )

// ---- crocantes

// Fios fritos bem finos (alho-poró, batata, couve): um ninho leve.
const ninho = (quantos: number, comprimento: number, grossura: number, cores: string[], opcoes: { achatado?: number; giro?: number; onda?: number; raio?: number } = {}) => () =>
  vezes(3, (n) => {
    const { achatado = 0.6, giro = 0, onda = 1, raio = 0.16 } = opcoes
    const forma = tufo(quantos, 210 + n, (sortear, i) => {
      const a = sortear() * 6.3
      const vira = (sortear() - 0.5) * 3.4 * onda
      const longo = comprimento * (0.6 + sortear() * 0.7)
      const r = Math.sqrt(sortear()) * raio
      const b = sortear() * 6.3
      const y0 = (1 - (r / raio) ** 2) * 0.1 * sortear() + sortear() * 0.04
      const alto = 0.02 + sortear() * 0.06
      const f1 = sortear() * 6
      const tira = fio(
        curva(6, (t) => {
          const d = a + vira * (t - 0.5)
          const p = (t - 0.5) * longo
          return [
            Math.cos(b) * r + Math.cos(d) * p + Math.sin(t * 7 + f1) * 0.018 * onda,
            y0 + Math.sin(t * Math.PI) * alto + Math.sin(t * 9 + f1) * 0.012 * onda,
            Math.sin(b) * r + Math.sin(d) * p,
          ]
        }),
        (t) => grossura * (0.5 + 0.5 * Math.sin(t * Math.PI)),
        { lados: 3, achatado, giro, de: sortear() * 3 },
      )
      return tingir(tira, cores[i % cores.length])
    })
    return assentar(centrar(forma), 0.5, 0.9)
  })
export const crispyDeCouve = ninho(34, 0.24, 0.022, ['#1f4a1e', '#2f6a28', '#173a1a', '#3d7a30'], { achatado: 0.22, giro: 0.7, onda: 1.5 })
export const crispyDeAlhoPoro = ninho(32, 0.32, 0.0095, ['#e6c36a', '#f2dc98', '#cda04a', '#c9b45c'], { onda: 1.3 })
export const crispyDeBatata = ninho(32, 0.32, 0.0095, ['#f0ab3e', '#f8c766', '#e08f2a'], { onda: 1.3 })

// Chips que se dobraram na fritura, com a beira mais escura.
export const chips = (meio: string, beira: string, raio: number, dobra = 1) => () =>
  vezes(4, (n) =>
    assentar(
      pintar(
        lamina({
          raio,
          espessura: 0.012,
          lados: 20,
          aneis: 4,
          contorno: (a) => 0.94 + 0.09 * Math.sin(a * 2 + n) + 0.04 * Math.sin(a * 5 + n * 3),
          onda: (x, z) =>
            dobra * ((x * x * (n % 2 ? 2.6 : -1.4) + z * z * (n > 1 ? -1.8 : 1.6)) * 0.9 + Math.sin(x * 14 + n * 2) * Math.cos(z * 12 + n) * 0.034),
        }),
        (p) => ({ cor: entre(meio, beira, degrau(raio * 0.66, raio * 1.02, Math.hypot(p.x, p.z) + ruido3(p.x * 12, 0, p.z * 12, n) * 0.03)) }),
      ),
      0.66,
      1,
    ),
  )

// Lascas de amêndoa, com a pele marrom na borda.
export const lascasDeAmendoa = () =>
  vezes(3, (n) =>
    assentar(
      pintar(
        lamina({ raio: 0.12, espessura: 0.014, lados: 16, aneis: 2, contorno: (a) => 0.76 + 0.26 * Math.max(0, Math.cos(a)) ** 1.5 - 0.12 * Math.abs(Math.sin(a)), onda: (x) => x * x * (n - 1) * 1.6 }),
        (_, normal) => ({ cor: Math.abs(normal.y) < 0.75 ? corDe('#9a5a2a') : corDe('#fbe8c4') }),
      ),
      0.72,
    ),
  )

// Milho: grão gordo em cima e fino na ponta.
const graoDeMilho = (tamanho: number, topo: string, ponta: string, torto: number) => () =>
  vezes(3, (i) =>
    assentar(
      pintar(
        bola(3, (p) => {
          const t = p.x * 0.5 + 0.5
          const cheio = misturar(0.72, 1, degrau(0, 0.6, t))
          if (p.x < -0.6) p.x = -0.6 + (p.x + 0.6) * 0.35
          p.set(p.x * 0.086, p.y * 0.046 * cheio, p.z * 0.078 * cheio)
          p.multiplyScalar(tamanho * (1 + ruido3(p.x * 30, p.y * 30, p.z * 30, i) * torto))
        }),
        (p) => ({ cor: entre(ponta, topo, p.x * 7 + 0.55) }),
      ),
      0.6,
    ),
  )
export const milhoCrocante = graoDeMilho(1.3, '#f2a92c', '#a8641a', 0.16)
export const milhoVerde = graoDeMilho(1.05, '#ffd029', '#fff0a8', 0.03)

export const ervilhaDeWasabi = () =>
  vezes(2, (i) => assentar(tingir(texturizarPorFace(bola(3, (p) => p.multiplyScalar(0.082 * (1 + ruido3(p.x * 4, p.y * 4, p.z * 4, i) * 0.12))), 3), i ? '#a9cc4e' : '#93b83c'), 0.55))

// Grão-de-bico: redondo, com o biquinho e o vinco.
export const graoDeBico = () =>
  vezes(2, (i) =>
    assentar(
      tingir(
        texturizar(
          bola(4, (p) => {
            const bico = Math.max(0, p.x - 0.72) * 1.1
            const vinco = Math.exp(-(p.z * p.z) * 60) * 0.1 * Math.max(0, -p.x + 0.4)
            p.multiplyScalar(0.092 * (1 + bico - vinco + ruido3(p.x * 3, p.y * 3, p.z * 3, i + 4) * 0.06))
          }),
          2.6,
        ),
        i ? '#e6c88a' : '#d8b06a',
      ),
      0.58,
    ),
  )

// Amendoim: metades e grãos inteiros torrados.
export const amendoim = () =>
  vezes(3, (i) =>
    assentar(
      tingir(
        texturizar(
          bola(4, (p) => {
            const racha = i < 2 ? Math.exp(-(p.z * p.z) * 90) * 0.12 : 0
            p.multiplyScalar(1 - racha + ruido3(p.x * 3, p.y * 3, p.z * 3, i) * 0.05)
            p.set(p.x * 0.108, (i === 2 ? Math.max(p.y, -0.1) : p.y) * 0.062, p.z * 0.066)
          }),
          3,
        ),
        ['#dda862', '#cc9048', '#eac384'][i],
      ),
      0.58,
    ),
  )

// Mix de castanhas: caju curvo, amêndoa com a pele e nozes em pedaços.
export function castanhas() {
  const caju = fio(
    curva(10, (t) => [Math.sin((t - 0.5) * 2.7) * 0.105, 0, Math.cos((t - 0.5) * 2.7) * 0.105 - 0.06]),
    (t) => 0.052 * Math.sqrt(limitar(Math.sin(t * Math.PI) * 1.7 + 0.03)) * misturar(1.12, 0.85, t),
    { lados: 9 },
  )
  const amendoa = bola(4, (p) => {
    const t = p.x * 0.5 + 0.5
    p.set(p.x * 0.125, p.y * 0.044, p.z * 0.072 * misturar(0.62, 1.1, 1 - t))
  })
  const noz = bola(5, (p) => {
    const dobras = ruido3(p.x * 2.6, p.y * 2.6, p.z * 2.6, 6)
    p.multiplyScalar(1 + dobras * 0.34)
    p.set(p.x * 0.11, p.y * 0.066, p.z * 0.09)
  })
  return [
    assentar(tingir(texturizar(caju, 3), '#f3d29a'), 0.58),
    assentar(tingir(texturizar(amendoa, 3), '#a4602c'), 0.58),
    assentar(tingir(texturizar(noz, 3), '#b98048'), 0.5),
  ]
}

// Pururuca: a pele estufada, cheia de bolhas.
export const pururuca = () =>
  vezes(3, (i) =>
    assentar(
      tingir(
        texturizar(
          bola(6, (p) => {
            const bolhas = Math.sqrt(Math.abs(ruido3(p.x * 2.1, p.y * 2.1, p.z * 2.1, i + 2)))
            p.multiplyScalar(0.62 + bolhas * 0.6)
            p.set(p.x * (0.17 - i * 0.02), p.y * 0.1, p.z * 0.13)
          }),
          2.6,
        ),
        ['#f0c67c', '#e2ab58', '#f7d89a'][i],
      ),
      0.58,
    ),
  )

// Uvas: duas partidas ao meio, com a polpa clara, e uma inteira.
export const uva = () =>
  vezes(3, (i) => {
    const [longo, largo] = [0.15, 0.12]
    const casca = (p: Vector3) => p.set(p.x * longo, (i < 2 ? Math.min(0, p.y) : p.y) * largo, p.z * largo)
    const fora = pintar(bola(5, casca), (p) => ({ cor: entre('#3a1034', '#74285a', p.y * 4 + 0.5) }))
    if (i === 2) return assentar(fora, 0.6)
    const corte = paraCima(
      grade(
        5,
        22,
        (u, v, p) => {
          const a = v * Math.PI * 2
          p.set(Math.cos(a) * (1 - u) * longo, 0.004 + Math.sin(u * 1.6) * 0.008, Math.sin(a) * (1 - u) * largo)
        },
        { fechada: true },
      ),
    )
    pintar(corte, (p) => {
      const r = Math.hypot(p.x / longo, p.z / largo)
      const semente = Math.abs(p.z) < 0.016 && Math.abs(p.x) < 0.05
      return { cor: r > 0.9 ? corDe('#8a3a66') : semente ? corDe('#7a5a30') : entre('#a3ad4e', '#c08a7c', degrau(0.35, 0.95, r)) }
    })
    return mover(juntar([assentar(fora, 0.6), corte]), [0, 0, 0], [0.2, i * 2, 0])
  })
