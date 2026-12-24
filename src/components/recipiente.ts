// O pote em que o poke é montado. A posição de todos os ingredientes sai daqui.
type Formato = {
  expoente: number // 2 deixa a boca redonda; números maiores, quadrada com cantos arredondados
  fundo: [number, number][] // parte de dentro [raio, altura], usada quando não há base
  lateral: [number, number][] // lateral da base, rente à parede, de baixo para cima
  raioBase: number // até onde vai o topo da base
  topoBase: [number, number] // altura do topo da base no centro e na beira
}

export const recipiente: Formato = {
  expoente: 2,
  fundo: [[0, -0.53], [0.35, -0.52], [0.75, -0.45], [1.17, -0.26], [1.46, 0.05], [1.62, 0.4]],
  lateral: [[1.04, -0.5], [1.26, -0.36], [1.45, -0.11], [1.54, 0.08], [1.5, 0.15]],
  raioBase: 1.5,
  topoBase: [0.4, 0.15],
}
