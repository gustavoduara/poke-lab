import { useMemo } from 'react'
import {
  CanvasTexture,
  FrontSide,
  LatheGeometry,
  MeshPhysicalMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  Vector2,
} from 'three'
import { manchar, pintarFundo, pontilhar } from './formas'
import { criarSorteio } from './terreno'

const pontos = (lista: [number, number][]) => lista.map(([x, y]) => new Vector2(x, y))

// Parte de fora: do centro de baixo, passando pelo pé, até a beira da boca.
// Nessa ordem a face visível fica para fora.
const FORA = pontos([
  [0, -0.625], [0.4, -0.625], [0.63, -0.628], [0.665, -0.648], [0.69, -0.672],
  [0.88, -0.672], [0.91, -0.652], [0.94, -0.625], [1.1, -0.585], [1.24, -0.5],
  [1.4, -0.37], [1.53, -0.2], [1.63, 0.0], [1.7, 0.18], [1.745, 0.33], [1.79, 0.43],
  [1.812, 0.47],
])

// Parte de dentro: da beira, por cima da borda arredondada, até o centro do fundo.
// Fica um pouco por fora do arroz, para a base nunca atravessar a parede.
const DENTRO = pontos([
  [1.812, 0.47], [1.808, 0.51], [1.79, 0.542], [1.755, 0.56], [1.715, 0.558],
  [1.682, 0.538], [1.664, 0.5], [1.655, 0.45], [1.645, 0.38], [1.6, 0.15], [1.545, 0],
  [1.49, -0.135], [1.3, -0.385], [1.08, -0.525], [0.9, -0.553], [0.6, -0.56],
  [0.3, -0.562], [0, -0.562],
])

// Esmalte creme com pintinhas do barro e os anéis leves do torno.
function texturaDaCeramica() {
  const lado = 512
  const tela = document.createElement('canvas')
  tela.width = tela.height = lado
  const ctx = tela.getContext('2d')!
  const sortear = criarSorteio(3307)
  pintarFundo(ctx, lado, '#f2e9d8')
  manchar(ctx, lado, sortear, 70, ['255,251,242', '224,209,184', '236,223,202'], 0.4)
  for (let y = 0; y < lado; y += 3 + sortear() * 10) {
    ctx.fillStyle = sortear() < 0.5 ? 'rgba(120,94,66,0.035)' : 'rgba(255,255,255,0.05)'
    ctx.fillRect(0, y, lado, 1 + sortear() * 2)
  }
  pontilhar(ctx, lado, sortear, 1100, [
    'rgba(118,88,62,0.55)',
    'rgba(84,74,66,0.45)',
    'rgba(160,128,96,0.4)',
  ])
  const textura = new CanvasTexture(tela)
  textura.colorSpace = SRGBColorSpace
  textura.wrapS = RepeatWrapping
  // A volta do pote é bem mais comprida que a altura: sem isso as pintinhas esticam.
  textura.repeat.set(4, 1)
  textura.anisotropy = 4
  return textura
}

// A parede de fora fica translúcida: quase invisível de frente e firme no contorno,
// para dar para ver o que tem dentro sem perder a forma da tigela.
function criarParedeDeFora(map: CanvasTexture) {
  const material = new MeshPhysicalMaterial({
    color: '#efe4d0',
    map,
    roughness: 0.34,
    clearcoat: 0.5,
    clearcoatRoughness: 0.22,
    transparent: true,
    depthWrite: false,
    side: FrontSide,
  })
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `#include <opaque_fragment>
      float contorno = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 1.6);
      gl_FragColor.a = mix(0.2, 1.0, contorno);`,
    )
  }
  return material
}

// Tigela de cerâmica, como a usada nas fotos da loja.
export default function PoteCeramica() {
  const { fora, dentro, matFora, matDentro } = useMemo(() => {
    const textura = texturaDaCeramica()
    return {
      fora: new LatheGeometry(FORA, 128),
      dentro: new LatheGeometry(DENTRO, 128),
      matFora: criarParedeDeFora(textura),
      matDentro: new MeshPhysicalMaterial({
        color: '#f6eee0',
        map: textura,
        roughness: 0.3,
        clearcoat: 0.55,
        clearcoatRoughness: 0.2,
      }),
    }
  }, [])

  return (
    <group>
      {/* Por dentro a cerâmica é sólida: a parede do fundo e a borda ficam firmes. */}
      <mesh geometry={dentro} material={matDentro} castShadow receiveShadow />
      <mesh geometry={fora} material={matFora} renderOrder={2} receiveShadow />
    </group>
  )
}
