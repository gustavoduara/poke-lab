// Cores de cada base. Fica separado para o desenho em SVG não carregar o 3D.
const arroz = ['#fffdf4', '#f4efe2', '#ebe4d0']
// Verdes de vários tons e algumas folhas roxas, como em um mix de verdade.
export const mix = ['#8fd13f', '#3f8a2c', '#6fb52f', '#5a2a45', '#b5e35a', '#2f6e28', '#7a3a55']
export const salada = ['#a8dc52', '#7fbd34', '#e8802a', '#c4e878', '#7b3f8c', '#5a9a30']

// "folhas" diz o que desenhar: folhas no lugar dos grãos. "metade" divide o pote em dois.
export const estilos = {
  gohan: { fundo: '#e6dfcc', cores: arroz, folhas: false, metade: false },
  integral: { fundo: '#a98658', cores: ['#d8b988', '#c9a876', '#b08a57'], folhas: false, metade: false },
  quinoa: { fundo: '#c2a470', cores: ['#e6d0a0', '#b98a50', '#f2e2bc', '#8a4a2a'], folhas: false, metade: false },
  folhas: { fundo: '#3c6a2a', cores: mix, folhas: true, metade: false },
  salada: { fundo: '#4f7a2a', cores: salada, folhas: true, metade: false },
  alface: { fundo: '#5c8a30', cores: ['#a8dc52', '#8cc83c', '#c4e878', '#6fae30'], folhas: true, metade: false },
  meioAMeio: { fundo: '#a9b886', cores: arroz, folhas: false, metade: true },
  folhasGohan: { fundo: '#a9b886', cores: arroz, folhas: false, metade: true },
  saladaGohan: { fundo: '#b0ba88', cores: arroz, folhas: false, metade: true },
}
