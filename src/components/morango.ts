import { LatheGeometry, Shape, ShapeGeometry, Vector2 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { criarTextura } from './formas'

// Contorno do morango, da ponta até o lado do cabinho: [raio, altura].
const contorno: [number, number][] = [
  [0, -0.5],
  [0.16, -0.4],
  [0.3, -0.22],
  [0.4, -0.03],
  [0.45, 0.15],
  [0.43, 0.31],
  [0.34, 0.43],
  [0.18, 0.5],
  [0, 0.52],
]

// Meio morango cortado no comprimento, deitado com o corte para cima.
// A casca usa a metade esquerda da textura e o corte, a metade direita.
function criarMeioMorango() {
  const casca = new LatheGeometry(
    contorno.map(([r, y]) => new Vector2(r, y)),
    14,
    0,
    Math.PI,
  )
  const uvCasca = casca.getAttribute('uv')
  for (let i = 0; i < uvCasca.count; i++) uvCasca.setX(i, uvCasca.getX(i) * 0.5)

  const perfil = new Shape()
  perfil.moveTo(0, contorno[0][1])
  for (const [r, y] of contorno.slice(1)) perfil.lineTo(r, y)
  for (const [r, y] of [...contorno].reverse().slice(1)) perfil.lineTo(-r, y)
  const corte = new ShapeGeometry(perfil, 4).rotateY(-Math.PI / 2)
  const uvCorte = corte.getAttribute('uv')
  for (let i = 0; i < uvCorte.count; i++) {
    uvCorte.setXY(i, 0.5 + (uvCorte.getX(i) + 0.5) * 0.5, uvCorte.getY(i) + 0.5)
  }

  const forma = mergeGeometries([casca, corte])!
  forma.rotateZ(-Math.PI / 2).center()
  return forma
}

export const meioMorango = criarMeioMorango()

// Casca vermelha com sementinhas e, do outro lado, o miolo claro do corte.
export const texturaMorango = criarTextura(4409, (ctx, lado, sortear) => {
  const metade = lado / 2
  const casca = ctx.createLinearGradient(0, lado, 0, 0)
  casca.addColorStop(0, '#e8413e')
  casca.addColorStop(0.6, '#cf1f30')
  casca.addColorStop(1, '#b0142a')
  ctx.fillStyle = casca
  ctx.fillRect(0, 0, metade, lado)
  // sementes em fileiras tortas
  for (let linha = 0; linha < 15; linha++) {
    for (let coluna = 0; coluna < 7; coluna++) {
      const x = ((coluna + (linha % 2) * 0.5 + (sortear() - 0.5) * 0.35) / 7) * metade
      const y = ((linha + 0.5 + (sortear() - 0.5) * 0.3) / 15) * lado
      ctx.fillStyle = 'rgba(120,12,20,0.55)'
      ctx.beginPath()
      ctx.ellipse(x, y, 4.2, 5.2, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = sortear() < 0.5 ? '#f3d36a' : '#e8c254'
      ctx.beginPath()
      ctx.ellipse(x, y - 0.5, 1.9, 2.6, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // O corte: o contorno desenhado na mesma posição em que a forma usa a textura.
  const caminho = (fator: number, subir = 0) => {
    ctx.beginPath()
    const pontos = [...contorno.map(([r, y]) => [r, y]), ...[...contorno].reverse().map(([r, y]) => [-r, y])]
    pontos.forEach(([r, y], i) => {
      const px = metade + (r * fator + 0.5) * metade
      const py = (1 - (y * fator + subir + 0.5)) * lado
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    })
    ctx.closePath()
  }
  ctx.fillStyle = '#c41c2e'
  ctx.fillRect(metade, 0, metade, lado)
  ctx.filter = 'blur(5px)'
  const aneis: [number, string][] = [
    [0.92, '#e64a55'],
    [0.8, '#f4939a'],
    [0.6, '#fbc6c2'],
    [0.38, '#fff0ea'],
  ]
  for (const [fator, cor] of aneis) {
    caminho(fator, 0.03)
    ctx.fillStyle = cor
    ctx.fill()
  }
  // fibras que saem do miolo
  ctx.filter = 'blur(1px)'
  ctx.strokeStyle = 'rgba(255,236,230,0.5)'
  ctx.lineWidth = 1.6
  for (let i = 0; i < 16; i++) {
    const angulo = (i / 16) * Math.PI * 2
    const cx = metade * 1.5
    const cy = lado * 0.5
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(angulo) * 10, cy + Math.sin(angulo) * 16)
    ctx.lineTo(cx + Math.cos(angulo) * 40, cy + Math.sin(angulo) * 70)
    ctx.stroke()
  }
  ctx.filter = 'none'
})
