// Ruído suave: a irregularidade que separa comida de plástico.
// Tudo sai de uma tabela com semente, então a comida é igual a cada visita.

export function criarSorteio(semente: number) {
  let estado = (Math.abs(Math.floor(semente)) % 2147483646) + 1
  return () => {
    estado = (estado * 16807) % 2147483647
    return estado / 2147483647
  }
}

const TAMANHO = 256
const ordem = new Uint8Array(TAMANHO * 2)
const valores = new Float32Array(TAMANHO)
{
  const sortear = criarSorteio(90210)
  for (let i = 0; i < TAMANHO; i++) {
    ordem[i] = i
    valores[i] = sortear()
  }
  for (let i = TAMANHO - 1; i > 0; i--) {
    const j = Math.floor(sortear() * (i + 1))
    const troca = ordem[i]
    ordem[i] = ordem[j]
    ordem[j] = troca
  }
  ordem.copyWithin(TAMANHO, 0, TAMANHO)
}

const suave = (t: number) => t * t * (3 - 2 * t)
const mod = (n: number, m: number) => ((n % m) + m) % m
const casa = (x: number, y: number, z: number) => valores[ordem[(ordem[(ordem[x & 255] + y) & 255] + z) & 255]]

export const limitar = (n: number, de = 0, ate = 1) => Math.min(ate, Math.max(de, n))
export const misturar = (a: number, b: number, t: number) => a + (b - a) * t
export const degrau = (de: number, ate: number, n: number) => suave(limitar((n - de) / (ate - de)))

// Ruído de 0 a 1 que se repete a cada "periodo" casas: a textura emenda sem costura.
export function ruido(x: number, y: number, periodoX: number, periodoY = periodoX, semente = 0) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = suave(x - ix)
  const fy = suave(y - iy)
  const x0 = mod(ix, periodoX)
  const x1 = mod(ix + 1, periodoX)
  const y0 = mod(iy, periodoY)
  const y1 = mod(iy + 1, periodoY)
  const cima = misturar(casa(x0, y0, semente), casa(x1, y0, semente), fx)
  const baixo = misturar(casa(x0, y1, semente), casa(x1, y1, semente), fx)
  return misturar(cima, baixo, fy)
}

// Várias camadas de ruído somadas, da mancha grande ao grão fino. u e v vão de 0 a 1.
export function nuvem(u: number, v: number, vezesU: number, vezesV = vezesU, oitavas = 4, semente = 0) {
  let soma = 0
  let peso = 0.5
  let total = 0
  let fu = vezesU
  let fv = vezesV
  for (let i = 0; i < oitavas; i++) {
    soma += ruido(u * fu, v * fv, fu, fv, semente + i * 17) * peso
    total += peso
    peso *= 0.5
    fu *= 2
    fv *= 2
  }
  return soma / total
}

// Ruído no espaço, de -1 a 1, para entortar as formas.
export function ruido3(x: number, y: number, z: number, semente = 0) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const iz = Math.floor(z)
  const fx = suave(x - ix)
  const fy = suave(y - iy)
  const fz = suave(z - iz)
  const plano = (k: number) =>
    misturar(
      misturar(casa(ix + semente, iy, k), casa(ix + 1 + semente, iy, k), fx),
      misturar(casa(ix + semente, iy + 1, k), casa(ix + 1 + semente, iy + 1, k), fx),
      fy,
    )
  return misturar(plano(iz), plano(iz + 1), fz) * 2 - 1
}

// Células irregulares (farinha de rosca, floretes): distância ao centro da mais
// próxima, à segunda e um número sorteado para a célula.
export function celulas(u: number, v: number, vezes: number, semente = 0): [number, number, number] {
  const x = u * vezes
  const y = v * vezes
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  // compara as distâncias ao quadrado; a raiz só entra no fim
  let perto = 81
  let segundo = 81
  let qual = 0
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = mod(ix + dx, vezes)
      const cy = mod(iy + dy, vezes)
      const px = ix + dx + casa(cx, cy, semente)
      const py = iy + dy + casa(cx, cy, semente + 71)
      const distancia = (px - x) * (px - x) + (py - y) * (py - y)
      if (distancia < perto) {
        segundo = perto
        perto = distancia
        qual = casa(cx, cy, semente + 139)
      } else if (distancia < segundo) segundo = distancia
    }
  }
  return [Math.sqrt(perto), Math.sqrt(segundo), qual]
}
