// Cores do recheio de cada sabor, usadas no desenho e no 3D.
import type { Carne } from '../comida/oniguiri'

export type Sabor = {
  carne: Carne
  recheio: string
  molho: string
  verde: boolean // finalizado com cebolinha e gergelim
}

export const sabores = {
  camaraoChipotle: { carne: 'camarao', recheio: '#f2905f', molho: '#a8431c', verde: false },
  atumSpicy: { carne: 'atum', recheio: '#b8354a', molho: '#e8702a', verde: true },
  atumChipotle: { carne: 'atum', recheio: '#a83246', molho: '#9a3a16', verde: true },
  atumTrufado: { carne: 'atum', recheio: '#a83a4c', molho: '#4a3a22', verde: false },
  salmaoDaCasa: { carne: 'salmao', recheio: '#f0a177', molho: '#fbf3df', verde: true },
  salmaoCream: { carne: 'salmao', recheio: '#f58a58', molho: '#fbf3df', verde: false },
  salmaoTrufado: { carne: 'salmao', recheio: '#f28a55', molho: '#4a3a22', verde: false },
  pupu: { carne: 'porco', recheio: '#8a4b28', molho: '#7a2418', verde: true },
} satisfies Record<string, Sabor>

export type IdDoSabor = keyof typeof sabores
