// Cores de cada base. Fica separado para o desenho em SVG não carregar o 3D.
const arroz = ['#ffffff', '#fffaf0', '#f8f1e2']
// Verdes de vários tons e algumas folhas roxas, como em um mix de verdade.
export const mix = ['#8cc63c', '#4d8f2e', '#a8d650', '#6e2440', '#74b234', '#3b7a2a', '#8f3350', '#c3e46e']
export const salada = ['#a8dc52', '#7fbd34', '#c4e878', '#6a3078', '#5a9a30', '#8f3a5c', '#b6e060']

// "folhas" diz o que desenhar: folhas no lugar dos grãos. "metade" divide o pote em dois.
export const estilos = {
  gohan: { fundo: '#f1ebdc', cores: arroz, folhas: false, metade: false },
  integral: { fundo: '#a98658', cores: ['#d8b988', '#c9a876', '#b08a57'], folhas: false, metade: false },
  quinoa: { fundo: '#c2a470', cores: ['#e6d0a0', '#b98a50', '#f2e2bc', '#8a4a2a'], folhas: false, metade: false },
  folhas: { fundo: '#3c6a2a', cores: mix, folhas: true, metade: false },
  salada: { fundo: '#4f7a2a', cores: salada, folhas: true, metade: false },
  alface: { fundo: '#5c8a30', cores: ['#a8dc52', '#8cc83c', '#c4e878', '#6fae30'], folhas: true, metade: false },
  meioAMeio: { fundo: '#dedcc6', cores: arroz, folhas: false, metade: true },
  folhasGohan: { fundo: '#dedcc6', cores: arroz, folhas: false, metade: true },
  saladaGohan: { fundo: '#dedcc6', cores: arroz, folhas: false, metade: true },
}
