import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  BufferGeometry,
  Color,
  ExtrudeGeometry,
  InstancedMesh,
  LatheGeometry,
  MathUtils,
  Object3D,
  Path,
  Shape,
  Vector2,
} from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { criarSorteio } from '../components/terreno'

// Medidas da barca, em metades: comprimento e largura por fora e por dentro.
const FORA = { comprimento: 5.75, largura: 2.6 }
const DENTRO = { comprimento: 5.0, largura: 2.3 }
const ALTURA = 0.62 // das paredes
export const PISO = 0.12 // onde as peças pousam
// Tamanho total, para a câmera enquadrar.
export const MEDIDAS_DA_BARCA = { comprimento: FORA.comprimento * 2, largura: FORA.largura * 2 }

// Meia largura da barca num ponto do comprimento. A proa (x positivo) é mais fina.
function meiaLargura(x: number, comprimento: number, largura: number) {
  const t = Math.min(1, Math.abs(x) / comprimento)
  const expoente = x > 0 ? 7 : 9
  return largura * Math.max(0, 1 - t ** expoente) ** 0.55
}

// O contorno visto de cima, com mais pontos perto das pontas.
function contorno({ comprimento, largura }: typeof FORA, pontos = 72) {
  const lista: Vector2[] = []
  for (let i = 0; i <= pontos; i++) {
    const x = -comprimento * Math.cos((i / pontos) * Math.PI)
    lista.push(new Vector2(x, meiaLargura(x, comprimento, largura)))
  }
  for (let i = pontos - 1; i > 0; i--) {
    const x = -comprimento * Math.cos((i / pontos) * Math.PI)
    lista.push(new Vector2(x, -meiaLargura(x, comprimento, largura)))
  }
  return lista
}

// Quanto as pontas sobem: a proa bem alta, a popa um pouco.
const subida = (x: number) =>
  MathUtils.smoothstep(x, 3.95, 5.75) ** 1.6 * 1.2 + MathUtils.smoothstep(-x, 3.95, 5.75) ** 1.6 * 0.5

function criarCasco() {
  const borda = new Shape(contorno(FORA))
  borda.holes.push(new Path(contorno(DENTRO).reverse()))
  const paredes = new ExtrudeGeometry(borda, {
    depth: ALTURA,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3,
    steps: 1,
  })
  const piso = new ExtrudeGeometry(new Shape(contorno(DENTRO)), { depth: PISO, bevelEnabled: false })
  const casco = mergeGeometries([paredes, piso])!
  // de pé: a altura do desenho vira a altura da barca
  casco.rotateX(-Math.PI / 2)

  // As paredes abrem para cima e as pontas sobem, como num barco.
  const posicoes = casco.getAttribute('position')
  for (let i = 0; i < posicoes.count; i++) {
    const x = posicoes.getX(i)
    const y = posicoes.getY(i)
    const altura = MathUtils.clamp(y / ALTURA, 0, 1)
    posicoes.setXYZ(i, x, y + subida(x) * (0.3 + 0.7 * altura), posicoes.getZ(i) * (0.86 + 0.14 * altura))
  }
  // Superfície lisa, mas com as quinas da borda marcadas.
  return toCreasedNormals(casco, Math.PI / 5)
}

// Nabo ralado em fios, montinho clássico na proa.
function Nabo({ posicao }: { posicao: [number, number, number] }) {
  const ref = useRef<InstancedMesh>(null)
  const fios = useMemo(() => {
    const sortear = criarSorteio(5081)
    const objeto = new Object3D()
    return Array.from({ length: 220 }, () => {
      const r = Math.sqrt(sortear()) * 0.55
      const a = sortear() * Math.PI * 2
      objeto.position.set(Math.cos(a) * r, (1 - (r / 0.55) ** 2) * 0.3 + sortear() * 0.03, Math.sin(a) * r * 1.25)
      objeto.rotation.set((sortear() - 0.5) * 0.9, sortear() * Math.PI, (sortear() - 0.5) * 0.6)
      objeto.updateMatrix()
      return objeto.matrix.clone()
    })
  }, [])
  useLayoutEffect(() => {
    const malha = ref.current
    if (!malha) return
    fios.forEach((matriz, i) => {
      malha.setMatrixAt(i, matriz)
      malha.setColorAt(i, new Color(i % 4 ? '#fbfaf4' : '#ecebe2'))
    })
    malha.instanceMatrix.needsUpdate = true
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true
  }, [fios])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, fios.length]} position={posicao} castShadow receiveShadow>
      <boxGeometry args={[0.34, 0.014, 0.014]} />
      <meshStandardMaterial roughness={0.35} />
    </instancedMesh>
  )
}

// Folha de shissô com a borda serrilhada.
function criarFolha() {
  const folha = new Shape()
  const pontos = 28
  for (let i = 0; i <= pontos; i++) {
    const t = (i / pontos) * Math.PI * 2
    const dente = i % 2 ? 0.92 : 1
    const x = Math.cos(t) * 0.55 * dente
    const y = Math.sin(t) * 0.36 * dente * (1 - 0.35 * Math.cos(t))
    if (i === 0) folha.moveTo(x, y)
    else folha.lineTo(x, y)
  }
  return folha
}
const formaDaFolha = criarFolha()

// Pires de shoyu ao lado da barca.
const pires = new LatheGeometry(
  [
    [0, 0],
    [0.36, 0],
    [0.42, 0.02],
    [0.56, 0.1],
    [0.6, 0.14],
    [0.57, 0.15],
    [0.5, 0.1],
    [0.36, 0.05],
    [0, 0.05],
  ].map(([r, y]) => new Vector2(r, y)),
  40,
)

let cascoPronto: BufferGeometry | null = null

// A barca preta envernizada, com nabo, shissô, wasabi, gengibre e o shoyu ao lado.
export default function Barca3D() {
  const casco = useMemo(() => (cascoPronto ??= criarCasco()), [])
  return (
    <>
      <mesh geometry={casco} castShadow receiveShadow>
        <meshPhysicalMaterial color="#141313" roughness={0.3} clearcoat={1} clearcoatRoughness={0.12} />
      </mesh>

      {/* proa: folha de shissô por baixo do nabo */}
      <mesh position={[4.2, PISO + 0.05, 0.45]} rotation={[-Math.PI / 2 + 0.25, 0, 1.9]} castShadow receiveShadow>
        <shapeGeometry args={[formaDaFolha]} />
        <meshStandardMaterial color="#3d7d35" roughness={0.5} side={2} />
      </mesh>
      <Nabo posicao={[4.15, PISO + 0.02, -0.1]} />

      {/* popa: wasabi e gengibre */}
      <mesh position={[-4.2, PISO + 0.12, 0.6]} scale={[1.1, 0.7, 1]} castShadow>
        <icosahedronGeometry args={[0.24, 2]} />
        <meshStandardMaterial color="#8db93f" roughness={0.8} flatShading />
      </mesh>
      <group position={[-4.25, PISO + 0.02, -0.45]} scale={1.3}>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh
            key={i}
            position={[Math.sin(i * 2.2) * 0.1, i * 0.022, Math.cos(i * 1.7) * 0.1]}
            rotation={[-Math.PI / 2 + Math.sin(i) * 0.25, 0, i * 1.3]}
            castShadow
          >
            <circleGeometry args={[0.17, 20, 0, Math.PI * 1.6]} />
            <meshStandardMaterial color={i % 2 ? '#f4b3a8' : '#f8c9bb'} roughness={0.45} side={2} />
          </mesh>
        ))}
      </group>

      {/* shoyu na mesa, perto do lado da frente */}
      <group position={[1.6, -0.05, 3.4]}>
        <mesh geometry={pires} castShadow receiveShadow>
          <meshPhysicalMaterial color="#f3eee4" roughness={0.3} clearcoat={0.8} side={2} />
        </mesh>
        <mesh position-y={0.085} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.47, 32]} />
          <meshPhysicalMaterial color="#1c0b03" roughness={0.2} clearcoat={0.6} />
        </mesh>
      </group>
    </>
  )
}
