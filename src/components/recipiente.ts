import { loja } from '../loja'

// O recipiente em que o poke é montado. A posição de todos os ingredientes sai daqui.
export type Formato = {
  expoente: number // 2 deixa a boca redonda; números maiores, quadrada com cantos arredondados
  fundo: [number, number][] // parte de dentro [raio, altura], usada quando não há base
  lateral: [number, number][] // lateral da base, rente à parede, de baixo para cima
  raioBase: number // até onde vai o topo da base
  topoBase: [number, number] // altura do topo da base no centro e na beira
  chao: number // altura em que o recipiente encosta na mesa
  borda: number // altura da borda
  camera: [number, number, number]
  mesa: boolean // tampo de madeira embaixo, como nas fotos da loja
}

const redondo = {
  expoente: 2,
  fundo: [[0, -0.53], [0.35, -0.52], [0.75, -0.45], [1.17, -0.26], [1.46, 0.05], [1.62, 0.4]],
  lateral: [[1.04, -0.5], [1.26, -0.36], [1.45, -0.11], [1.54, 0.08], [1.5, 0.15]],
  raioBase: 1.5,
  topoBase: [0.4, 0.15],
} satisfies Partial<Formato>

export type TipoDeRecipiente = 'plastico' | 'ceramica' | 'caixa'

const formatos: Record<TipoDeRecipiente, Formato> = {
  plastico: { ...redondo, chao: -0.59, borda: 0.75, camera: [0, 3.7, 5.3], mesa: false },
  // A borda da cerâmica é mais baixa: o poke fica montado acima dela, como no prato servido.
  ceramica: { ...redondo, chao: -0.672, borda: 0.56, camera: [0, 3.25, 4.65], mesa: true },
  // Caixa de papel quadrada, de cantos arredondados e parede baixa: o arroz fica
  // quase reto e as porções chegam à altura da borda.
  caixa: {
    expoente: 6,
    fundo: [[0, -0.475], [1.3, -0.475], [1.4, -0.45], [1.45, -0.3], [1.5, -0.1], [1.59, 0.27]],
    lateral: [[1.36, -0.47], [1.4, -0.44], [1.435, -0.3], [1.485, -0.1], [1.515, 0.02], [1.5, 0.04]],
    raioBase: 1.5,
    topoBase: [0.1, 0.04],
    chao: -0.5,
    borda: 0.3,
    camera: [0, 3.4, 4.85],
    mesa: true,
  },
}

export const TIPO_DE_RECIPIENTE = loja.recipiente
export const recipiente = formatos[TIPO_DE_RECIPIENTE]
