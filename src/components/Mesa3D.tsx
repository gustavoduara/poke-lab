import { useMemo } from 'react'
import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace } from 'three'
import { manchar } from './formas'
import { criarSorteio } from './terreno'
import { useNivel } from '../qualidade'

// Veios de madeira clara, como a mesa das fotos da loja.
export function texturaDaMadeira(lado: number) {
  const tela = document.createElement('canvas')
  tela.width = tela.height = lado
  const ctx = tela.getContext('2d')!
  const sortear = criarSorteio(9127)
  const fundo = ctx.createLinearGradient(0, 0, 0, lado)
  fundo.addColorStop(0, '#b47c47')
  fundo.addColorStop(0.5, '#c08a52')
  fundo.addColorStop(1, '#a9723f')
  ctx.fillStyle = fundo
  ctx.fillRect(0, 0, lado, lado)
  manchar(ctx, lado, sortear, 50, ['150,92,46', '214,160,104', '170,110,60'], 0.28)
  const escala = lado / 1024
  for (let i = 0; i < 170; i++) {
    const base = sortear() * lado
    const amplitude = (2 + sortear() * 7) * escala
    const frequencia = (0.003 + sortear() * 0.009) / escala
    const fase = sortear() * 6
    const escuro = sortear() < 0.62
    ctx.strokeStyle = escuro
      ? `rgba(104,58,26,${0.08 + sortear() * 0.16})`
      : `rgba(240,196,146,${0.06 + sortear() * 0.12})`
    ctx.lineWidth = (0.8 + sortear() * 2.6) * escala
    ctx.beginPath()
    for (let x = 0; x <= lado; x += 6 * escala) {
      const y =
        base + Math.sin(x * frequencia + fase) * amplitude + Math.sin(x * frequencia * 3.1) * amplitude * 0.3
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  // emendas das tábuas
  ctx.fillStyle = 'rgba(70,38,16,0.35)'
  for (const y of [0.23, 0.51, 0.78]) ctx.fillRect(0, y * lado, lado, 2 * escala)
  const textura = new CanvasTexture(tela)
  textura.colorSpace = SRGBColorSpace
  textura.anisotropy = 8
  return textura
}

// Deixa a borda da mesa sumir no fundo, como uma luz de estúdio sobre ela.
function texturaDaBorda() {
  const tela = document.createElement('canvas')
  tela.width = tela.height = 256
  const ctx = tela.getContext('2d')!
  const luz = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  luz.addColorStop(0, '#fff')
  luz.addColorStop(0.5, '#fff')
  luz.addColorStop(1, '#000')
  ctx.fillStyle = luz
  ctx.fillRect(0, 0, 256, 256)
  return new CanvasTexture(tela)
}

let materialPronto: MeshStandardMaterial | null = null
let materialLeve: MeshStandardMaterial | null = null

function material(leve: boolean) {
  if (leve && materialLeve) return materialLeve
  if (!leve && materialPronto) return materialPronto
  const novo = new MeshStandardMaterial({
    map: texturaDaMadeira(leve ? 512 : 1024),
    alphaMap: texturaDaBorda(),
    transparent: true,
    depthWrite: false,
    roughness: 0.58,
  })
  if (leve) materialLeve = novo
  else materialPronto = novo
  return novo
}

type Props = { y: number; raio?: number; visivel?: boolean }

// Tampo de madeira sob o poke ou a barca.
export default function Mesa3D({ y, raio = 5.6, visivel = true }: Props) {
  const leve = useNivel() === 'leve'
  const mat = useMemo(() => material(leve), [leve])
  return (
    // desenhada antes das outras partes transparentes, para não cobrir a parede do pote
    <mesh rotation-x={-Math.PI / 2} position-y={y} material={mat} renderOrder={-1} visible={visivel} receiveShadow>
      <circleGeometry args={[raio, 72]} />
    </mesh>
  )
}
