import { Color, Matrix4, Object3D, Vector2, Vector3, type BufferGeometry } from 'three'
import { assentar, barra, bloco, bola, cobrirCom, curva, entre, espalhar, fio, grade, graozinho, juntar, mover, paraFora, pintar, texturizar, tingir, type Trio } from './malha'
import { criarSorteio, degrau, limitar, ruido3 } from './ruido'
import type { NomeDaSuperficie } from './superficies'

// O triângulo de arroz, a alga que o abraça e o recheio que aparece na frente.

const TONS = ['#ffffff', '#fffaf0', '#fdf5e6'].map((cor) => new Color(cor))

// Grãos nas duas faces e em volta da borda. "contorno" é a volta do triângulo, em pontos.
export function graosDoTriangulo(contorno: Vector2[], leve: boolean) {
  const sortear = criarSorteio(8123)
  const aumento = leve ? 1.4 : 1
  const [nasFaces, naBorda] = leve ? [340, 300] : [860, 800]
  const grao = tingir(graozinho(leve, (p) => p.set(p.x * 0.066, p.y * 0.031 + p.x * p.x * 0.004, p.z * 0.034)), '#ffffff')
  const total = contorno.length
  const dentro = (x: number, y: number) => {
    let sim = false
    for (let i = 0, j = total - 1; i < total; j = i++) {
      const [a, b] = [contorno[i], contorno[j]]
      if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) sim = !sim
    }
    return sim
  }
  const lugares: Matrix4[] = []
  const objeto = new Object3D()
  const pousar = (normal: Vector3) => {
    objeto.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), normal.normalize())
    objeto.rotateY(sortear() * Math.PI * 2)
    objeto.scale.setScalar(aumento * (0.88 + sortear() * 0.3))
    objeto.updateMatrix()
    lugares.push(objeto.matrix.clone())
  }
  for (let n = 0, i = 0; n < nasFaces; i++) {
    // sequência regular: cobre a face por igual, sem buracos nem montes
    const x = (((i * 0.7548776662) % 1) - 0.5) * 2.2 + sortear() * 0.03
    const y = (((i * 0.569840291) % 1) - 0.5) * 2 + sortear() * 0.03
    if (!dentro(x, y)) continue
    const face = n % 2 ? 1 : -1
    objeto.position.set(x, y, face * ((leve ? 0.334 : 0.348) + sortear() * 0.012))
    // quase deitados na face: grão em pé furaria a alga
    const torto = leve ? 0.1 : 0.3
    pousar(new Vector3((sortear() - 0.5) * torto, (sortear() - 0.5) * torto, face))
    n++
  }
  for (let i = 0; i < naBorda; i++) {
    const k = Math.floor((((i + sortear()) * 0.618034) % 1) * total)
    const ponto = contorno[k]
    const antes = contorno[(k + total - 2) % total]
    const depois = contorno[(k + 2) % total]
    const fora = new Vector2(depois.y - antes.y, antes.x - depois.x).normalize()
    if (fora.dot(ponto) < 0) fora.negate()
    const z = (((i * 0.7548776662) % 1) - 0.5) * 0.66
    // a quina entre a borda e a face é arredondada
    const quina = degrau(0.17, 0.35, Math.abs(z))
    const longe = 0.096 - quina * quina * 0.075
    objeto.position.set(ponto.x + fora.x * longe, ponto.y + fora.y * longe, z)
    pousar(new Vector3(fora.x, fora.y, Math.sign(z) * quina * 1.4))
  }
  return assentar(espalhar(grao, lugares, TONS), 0.72, 0.4)
}

// Folha de alga em pé, com a superfície um pouco enrugada.
export const folhaDeAlga = (largura: number, altura: number) =>
  grade(
    14,
    16,
    (u, v, p) => {
      const x = (v - 0.5) * largura
      const y = u * altura
      p.set(x, y, ruido3(x * 4, y * 4, 3, 5) * 0.012 + ruido3(x * 11, y * 11, 7, 9) * 0.006 * degrau(0, 0.2, u))
    },
    { uv: (u, v) => [v * 0.9, u * 0.8] },
  )

export type Carne = 'salmao' | 'atum' | 'camarao' | 'porco'
type Partes = { superficie: NomeDaSuperficie; forma: BufferGeometry }[]

// Camarãozinho enrolado, com os gomos marcados.
function camarao(semente: number) {
  const forma = paraFora(
    fio(
      curva(16, (t) => [Math.cos(t * 4.1) * 0.085, Math.sin(t * 4.1) * 0.085, t * 0.02]),
      (t) => 0.052 * (1 - t * 0.55) * Math.min(1, Math.sqrt(t * 12 + 0.02)) * (1 + 0.09 * Math.cos(t * 40)),
      { lados: 9 },
    ),
  )
  pintar(forma, (p) => {
    const gomo = 0.5 + 0.5 * Math.cos(Math.atan2(p.y, p.x) * 10 + semente)
    return { tinta: entre('#ffd9c0', '#ee6d38', gomo * 0.55 + limitar(Math.hypot(p.x, p.y) * 9 - 0.6) * 0.5), quanto: 0.92 }
  })
  return mover(forma, [0, 0, 0], [-Math.PI / 2, 0, 0])
}

// Um montinho do recheio com o molho por cima. Fica deitado; a cena o vira para a frente.
export function recheioDoOniguiri(carne: Carne, molho: string, verde: boolean, leve: boolean): Partes {
  const sortear = criarSorteio(carne.length * 77 + 5)
  const alto = (r: number) => 0.13 * (1 - (r / 0.27) ** 2)
  const quantos = carne === 'camarao' ? 7 : carne === 'porco' ? 7 : 14
  const pedacos = Array.from({ length: quantos }, (_, i) => {
    const a = i * 2.4 + 0.5
    const r = Math.sqrt((i + 0.35) / quantos) * 0.22
    let forma: BufferGeometry
    if (carne === 'camarao') forma = camarao(i)
    else if (carne === 'porco') {
      forma = barra([0.21, 0.055, 0.12], { semente: i, fileiras: 6 })
      const pos = forma.getAttribute('position')
      const uv = forma.getAttribute('uv')
      for (let k = 0; k < pos.count; k++) uv.setXY(k, pos.getX(k) * 1.6, pos.getZ(k) * 2.6 + pos.getY(k))
    } else {
      const corte: Trio = [0.13 + sortear() * 0.03, 0.09, 0.11]
      forma = texturizar(bloco(corte, { semente: i * 3 + 1, canto: 0.18, torto: 0.24, ondas: 0.08 }), 1.9)
    }
    assentar(forma, 0.66)
    return mover(forma, [Math.cos(a) * r, alto(r) * 0.85 + 0.02, Math.sin(a) * r], [(sortear() - 0.5) * 0.9, sortear() * 6, (sortear() - 0.5) * 0.9])
  })
  const superficie: NomeDaSuperficie = carne === 'camarao' ? 'fibra' : carne

  const calda = cobrirCom(
    paraFora(
      fio(
        curva(44, (t) => {
          const x = -Math.cos(t * Math.PI * 4) * 0.17 * Math.sin(Math.PI * (0.18 + t * 0.64))
          const z = (t - 0.5) * 0.36
          return [x, alto(Math.hypot(x, z)) + 0.085, z]
        }),
        (t) => 0.018 * (0.8 + 0.4 * Math.sin(t * 21)) * Math.min(1, t * 14 + 0.1, (1 - t) * 14 + 0.1),
        { lados: 7, achatado: 0.8 },
      ),
    ),
    molho,
  )
  const partes: Partes = [
    { superficie, forma: juntar(pedacos) },
    { superficie: 'molhada', forma: calda },
  ]
  if (verde) {
    const rodelas = Array.from({ length: leve ? 6 : 11 }, (_, i) => {
      const a = i * 2.4
      const r = Math.sqrt((i + 0.5) / 11) * 0.21
      const raio = 0.024 + sortear() * 0.01
      const perfil = [[1, 0], [1, 1], [0.6, 1], [0.55, 0.1], [1, 0]]
      const anel = paraFora(
        grade(4, 10, (u, v, p) => {
          const [k, h] = perfil[Math.round(u * 4)]
          const b = v * Math.PI * 2
          p.set(Math.cos(b) * k * raio, (h - 0.5) * 0.028, Math.sin(b) * k * raio)
        }, { fechada: true }),
      )
      pintar(anel, (p) => ({ tinta: entre('#dcefa4', '#4f9e2e', degrau(0.68, 0.95, Math.hypot(p.x, p.z) / raio)), quanto: 1 }))
      return mover(anel, [Math.cos(a) * r, alto(r) + 0.105, Math.sin(a) * r], [(sortear() - 0.5) * 1.4, 0, (sortear() - 0.5) * 1.4])
    })
    const sementes = Array.from({ length: leve ? 8 : 18 }, (_, i) => {
      const a = sortear() * 6.3
      const r = Math.sqrt(sortear()) * 0.23
      const semente = tingir(bola(0, (p) => p.set(p.x * 0.024, p.y * 0.008, p.z * 0.014)), '#ffffff')
      cobrirCom(semente, i % 2 ? '#1c1613' : '#f0d49a')
      return mover(semente, [Math.cos(a) * r, alto(r) + 0.09, Math.sin(a) * r], [sortear(), sortear() * 6, sortear()])
    })
    partes[1].forma = juntar([calda, ...rodelas, ...sementes])
  }
  return partes
}
