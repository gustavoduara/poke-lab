import { CanvasTexture, SRGBColorSpace } from 'three'
import { manchar } from '../components/formas'
import { criarSorteio } from '../components/terreno'

// Marcas de maçarico: fundo transparente com manchas douradas e pontos tostados.
function criarTostado() {
  const tela = document.createElement('canvas')
  tela.width = tela.height = 256
  const ctx = tela.getContext('2d')!
  const sortear = criarSorteio(5153)
  manchar(ctx, 256, sortear, 34, ['214,104,18', '176,70,8', '232,138,34'], 0.7)
  manchar(ctx, 256, sortear, 22, ['104,38,4', '140,54,6'], 0.75)
  for (let i = 0; i < 60; i++) {
    const x = sortear() * 256
    const y = sortear() * 256
    const raio = 3 + sortear() * 11
    const marca = ctx.createRadialGradient(x, y, 0, x, y, raio)
    marca.addColorStop(0, 'rgba(38,12,0,0.92)')
    marca.addColorStop(0.55, 'rgba(92,32,2,0.65)')
    marca.addColorStop(1, 'rgba(120,48,6,0)')
    ctx.fillStyle = marca
    ctx.fillRect(x - raio, y - raio, raio * 2, raio * 2)
  }
  const textura = new CanvasTexture(tela)
  textura.colorSpace = SRGBColorSpace
  return textura
}

export const texturaTostado = criarTostado()
