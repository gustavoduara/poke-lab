// Funções compartilhadas para posicionar os ingredientes dentro do recipiente.
import { recipiente } from './recipiente'

const P = recipiente.expoente

// Quanto a boca do recipiente se afasta de um círculo em cada direção (1 no redondo).
export function fatorDaBoca(angulo: number) {
  if (P === 2) return 1
  const c = Math.abs(Math.cos(angulo))
  const s = Math.abs(Math.sin(angulo))
  return 1 / (c ** P + s ** P) ** (1 / P)
}

// Leva um ponto pensado num círculo (raio e ângulo) para dentro do recipiente.
export function pontoNoRecipiente(raio: number, angulo: number): [number, number] {
  const r = raio * fatorDaBoca(angulo)
  return [Math.cos(angulo) * r, Math.sin(angulo) * r]
}

// O caminho inverso: a que raio do círculo corresponde um ponto do recipiente.
export function raioNoRecipiente(x: number, z: number) {
  if (P === 2) return Math.hypot(x, z)
  return (Math.abs(x) ** P + Math.abs(z) ** P) ** (1 / P)
}

// Direção da parede, para fora, em cada ângulo.
export function normalDaParede(angulo: number): [number, number] {
  const c = Math.cos(angulo)
  const s = Math.sin(angulo)
  if (P === 2) return [c, s]
  const gx = Math.sign(c) * Math.abs(c) ** (P - 1)
  const gz = Math.sign(s) * Math.abs(s) ** (P - 1)
  const n = Math.hypot(gx, gz) || 1
  return [gx / n, gz / n]
}

// Meia largura da boca numa faixa paralela ao eixo x, para um raio do círculo.
export function meiaLarguraNaFaixa(z: number, raio: number) {
  const resto = raio ** P - Math.abs(z) ** P
  return resto > 0 ? resto ** (1 / P) : 0
}

export const RAIO_BASE = recipiente.raioBase
const [CENTRO_DA_BASE, BEIRA_DA_BASE] = recipiente.topoBase

// Altura do monte da base conforme a distância do centro.
export const alturaBase = (raio: number) =>
  BEIRA_DA_BASE + (CENTRO_DA_BASE - BEIRA_DA_BASE) * Math.max(0, 1 - (raio / RAIO_BASE) ** 2)

const fundo = recipiente.fundo

function alturaFundo(raio: number) {
  const i = fundo.findIndex(([r]) => r >= raio)
  if (i <= 0) return i === 0 ? fundo[0][1] : fundo[fundo.length - 1][1]
  const [r0, y0] = fundo[i - 1]
  const [r1, y1] = fundo[i]
  return y0 + ((raio - r0) / (r1 - r0)) * (y1 - y0)
}

// Onde um ingrediente se apoia: sobre a base ou direto no fundo do recipiente.
export const apoio = (raio: number, temBase: boolean) =>
  temBase ? alturaBase(raio) : alturaFundo(raio)

// Sorteio com semente: o poke fica igual a cada vez que o item é escolhido.
export function criarSorteio(semente: number) {
  let estado = semente
  return () => {
    estado = (estado * 16807) % 2147483647
    return estado / 2147483647
  }
}

// Até onde as porções chegam, do centro para a borda (no raio do círculo).
export const R_DENTRO = 0.06
export const R_FORA = 1.47
