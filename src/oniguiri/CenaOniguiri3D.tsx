import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import {
  CanvasTexture,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  MathUtils,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  Object3D,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import Luzes from '../components/Luzes'
import Desempenho from '../components/Desempenho'
import { useAnimacao } from '../components/animacao'
import { useVigiarContexto } from '../components/falha3d'
import { useEconomia } from '../components/useEconomia'
import { criarSorteio } from '../components/terreno'
import { texturaNori } from '../sushi/formas'
import { useNivel, useParado } from '../qualidade'
import { sabores, type IdDoSabor } from './sabores'

const semAnimacao = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Cantos do triângulo de arroz e o quanto cada um é arredondado.
const TOPO = new Vector2(0, 0.95)
const ESQUERDA = new Vector2(-1, -0.7)
const DIREITA = new Vector2(1, -0.7)

function criarTriangulo() {
  const cantos = [TOPO, ESQUERDA, DIREITA]
  const forma = new Shape()
  cantos.forEach((canto, i) => {
    const antes = canto.clone().lerp(cantos[(i + 2) % 3], 0.2)
    const depois = canto.clone().lerp(cantos[(i + 1) % 3], 0.2)
    if (i === 0) forma.moveTo(antes.x, antes.y)
    else forma.lineTo(antes.x, antes.y)
    forma.quadraticCurveTo(canto.x, canto.y, depois.x, depois.y)
  })
  forma.closePath()
  return forma
}

const bolinho = new ExtrudeGeometry(criarTriangulo(), {
  depth: 0.42,
  bevelThickness: 0.14,
  bevelSize: 0.1,
  bevelSegments: 6,
  curveSegments: 18,
}).translate(0, 0, -0.21)

// Cada metade do plástico que envolve o bolinho.
function criarMetade(lado: -1 | 1) {
  const forma = new Shape()
  forma.moveTo(0, 1.17)
  forma.lineTo(lado * 1.25, -0.82)
  forma.lineTo(0, -0.82)
  forma.closePath()
  return new ExtrudeGeometry(forma, { depth: 0.92, bevelEnabled: false }).translate(0, 0, -0.46)
}

const metades = { esquerda: criarMetade(-1), direita: criarMetade(1) }
const formaDoGrao = new SphereGeometry(1, 7, 5)
const painelDeAlga = new RoundedBoxGeometry(1.08, 0.92, 0.025, 2, 0.01).translate(0, 0.46, 0)

// Arroz soltinho: grãos nas duas faces e em volta das bordas.
function Graos() {
  const ref = useRef<InstancedMesh>(null)
  const leve = useNivel() === 'leve'
  const quantidade = leve ? 320 : 800
  const matrizes = useMemo(() => {
    const sortear = criarSorteio(8123)
    const cantos = [TOPO, ESQUERDA, DIREITA]
    return Array.from({ length: quantidade }, (_, i) => {
      const grao = new Object3D()
      let normal: Vector3
      if (i % 3 === 2) {
        // borda
        const lado = Math.floor(sortear() * 3)
        const a = cantos[lado]
        const b = cantos[(lado + 1) % 3]
        const ponto = a.clone().lerp(b, 0.14 + sortear() * 0.72)
        const fora = new Vector2(-(a.y - b.y), a.x - b.x).normalize()
        if (fora.dot(ponto) < 0) fora.negate()
        normal = new Vector3(fora.x, fora.y, 0)
        grao.position.set(ponto.x + fora.x * 0.1, ponto.y + fora.y * 0.1, (sortear() - 0.5) * 0.42)
      } else {
        // uma das faces: ponto sorteado dentro do triângulo
        let u = sortear()
        let v = sortear()
        if (u + v > 1) {
          u = 1 - u
          v = 1 - v
        }
        const face = i % 2 ? 1 : -1
        normal = new Vector3(0, 0, face)
        grao.position.set(
          (TOPO.x + u * (ESQUERDA.x - TOPO.x) + v * (DIREITA.x - TOPO.x)) * 0.92,
          (TOPO.y + u * (ESQUERDA.y - TOPO.y) + v * (DIREITA.y - TOPO.y)) * 0.92,
          face * 0.352,
        )
      }
      grao.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), normal)
      grao.rotateY(sortear() * Math.PI * 2)
      const tamanho = (leve ? 1.35 : 1) * (0.85 + sortear() * 0.3)
      grao.scale.set(0.07 * tamanho, 0.028 * tamanho, 0.034 * tamanho)
      grao.updateMatrix()
      return grao.matrix.clone()
    })
  }, [quantidade, leve])

  useLayoutEffect(() => {
    const malha = ref.current
    if (!malha) return
    const tons = ['#fffdf6', '#f6f0e2', '#efe8d8'].map((cor) => new Color(cor))
    matrizes.forEach((matriz, i) => {
      malha.setMatrixAt(i, matriz)
      malha.setColorAt(i, tons[i % tons.length])
    })
    malha.instanceMatrix.needsUpdate = true
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true
    malha.computeBoundingSphere()
  }, [matrizes])

  return (
    <instancedMesh ref={ref} args={[formaDoGrao, undefined, quantidade]} dispose={null} castShadow>
      <meshPhysicalMaterial roughness={0.45} clearcoat={leve ? 0 : 0.35} />
    </instancedMesh>
  )
}

// Um pouco do recheio por cima, para reconhecer o sabor.
function Recheio({ sabor }: { sabor: IdDoSabor }) {
  const { recheio, molho, verde } = sabores[sabor]
  return (
    <group position={[0, 0.3, 0.37]}>
      {[
        [-0.12, -0.02, 0.15],
        [0.11, -0.03, 0.14],
        [0, 0.1, 0.14],
        [0.01, -0.07, 0.12],
      ].map(([x, y, raio]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0.02]} scale={[1, 0.85, 0.55]} castShadow>
          <icosahedronGeometry args={[raio, 2]} />
          <meshPhysicalMaterial color={recheio} roughness={0.4} clearcoat={0.5} />
        </mesh>
      ))}
      {[-0.07, 0.05].map((y, i) => (
        <mesh key={y} position={[0, y, 0.12]} rotation-z={Math.PI / 2 + (i ? 0.3 : -0.25)}>
          <cylinderGeometry args={[0.018, 0.018, 0.34, 8]} />
          <meshPhysicalMaterial color={molho} roughness={0.15} clearcoat={1} />
        </mesh>
      ))}
      {verde &&
        [
          [-0.11, 0.05],
          [0.09, 0.07],
          [0.02, -0.1],
          [0.14, -0.06],
        ].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x, y, 0.14]} rotation-x={0.4}>
            <torusGeometry args={[0.028, 0.012, 6, 12]} />
            <meshStandardMaterial color="#5a9a30" roughness={0.5} />
          </mesh>
        ))}
    </group>
  )
}

// Bolinha com o número do passo, colada no plástico.
function Numero({ valor, posicao }: { valor: number; posicao: [number, number, number] }) {
  const textura = useMemo(() => {
    const tela = document.createElement('canvas')
    tela.width = tela.height = 128
    const ctx = tela.getContext('2d')!
    ctx.fillStyle = '#c82a1e'
    ctx.beginPath()
    ctx.arc(64, 64, 62, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.font = '900 84px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(valor), 64, 70)
    const nova = new CanvasTexture(tela)
    nova.colorSpace = SRGBColorSpace
    return nova
  }, [valor])
  return (
    <mesh position={posicao}>
      <circleGeometry args={[0.15, 28]} />
      <meshBasicMaterial map={textura} transparent />
    </mesh>
  )
}

// Início e duração de cada passo, em segundos.
const FITA: [number, number] = [1.2, 1.1]
const LADO_A: [number, number] = [2.7, 1]
const LADO_B: [number, number] = [4.1, 1]
const ALGA: [number, number] = [5.5, 1.3]
const TOTAL = ALGA[0] + ALGA[1]

const avanco = (tempo: number, [inicio, duracao]: [number, number]) =>
  MathUtils.smootherstep((tempo - inicio) / duracao, 0, 1)

function Plastico({ lado, numero }: { lado: 'esquerda' | 'direita'; numero: number }) {
  const x = lado === 'esquerda' ? -0.62 : 0.62
  return (
    <>
      <mesh geometry={metades[lado]} renderOrder={3} dispose={null}>
        <meshPhysicalMaterial
          color="#dff4f7"
          transparent
          opacity={0.2}
          roughness={0.06}
          clearcoat={1}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      <Numero valor={numero} posicao={[x, -0.45, 0.475]} />
    </>
  )
}

type PropsPeca = { sabor: IdDoSabor; aoPasso: (passo: number) => void }

// Exportado também para o estúdio, que fotografa o oniguiri pronto para os cartões.
export function Oniguiri({ sabor, aoPasso }: PropsPeca) {
  const fita = useRef<Group>(null)
  const esquerda = useRef<Group>(null)
  const direita = useRef<Group>(null)
  const frente = useRef<Group>(null)
  const costas = useRef<Group>(null)
  const passo = useRef(-1)

  const animar = useCallback(
    (tempo: number) => {
      const puxada = avanco(tempo, FITA)
      if (fita.current) {
        fita.current.position.y = -2.3 * puxada
        fita.current.position.z = 0.5 * puxada
        fita.current.visible = puxada < 1
      }
      const sair = (grupo: Group | null, progresso: number, sentido: number) => {
        if (!grupo) return
        grupo.position.x = sentido * 2.6 * progresso
        grupo.rotation.z = -sentido * 0.5 * progresso
        grupo.visible = progresso < 1
        // o plástico some enquanto se afasta
        grupo.traverse((filho) => {
          const material = (filho as unknown as { material?: MeshPhysicalMaterial }).material
          if (!material) return
          material.userData.opacidade ??= material.opacity
          material.opacity = material.userData.opacidade * (1 - progresso ** 3)
        })
      }
      sair(esquerda.current, avanco(tempo, LADO_A), -1)
      sair(direita.current, avanco(tempo, LADO_B), 1)

      // a alga começa aberta sobre a tábua e sobe para abraçar o arroz
      const abraco = avanco(tempo, ALGA)
      if (frente.current) frente.current.rotation.x = (Math.PI / 2) * (1 - abraco)
      if (costas.current) costas.current.rotation.x = (-Math.PI / 2) * (1 - abraco)

      const atual =
        tempo >= TOTAL ? 4 : tempo >= ALGA[0] ? 3 : tempo >= LADO_B[0] ? 2 : tempo >= LADO_A[0] ? 1 : 0
      if (atual !== passo.current) {
        passo.current = atual
        aoPasso(atual)
      }
    },
    [aoPasso],
  )
  useAnimacao(TOTAL, animar)

  const alga = (
    <mesh geometry={painelDeAlga} castShadow receiveShadow dispose={null}>
      <meshStandardMaterial map={texturaNori} bumpMap={texturaNori} bumpScale={0.8} roughness={0.55} />
    </mesh>
  )

  return (
    <>
      <group position-y={0.84}>
        <mesh geometry={bolinho} castShadow receiveShadow dispose={null}>
          <meshStandardMaterial color="#efe9da" roughness={0.75} />
        </mesh>
        <Graos />
        <Recheio sabor={sabor} />
        <group ref={esquerda}>
          <Plastico lado="esquerda" numero={2} />
        </group>
        <group ref={direita}>
          <Plastico lado="direita" numero={3} />
        </group>
        <group ref={fita}>
          <mesh position={[0, 0.14, 0.482]}>
            <boxGeometry args={[0.11, 1.95, 0.012]} />
            <meshStandardMaterial color="#c82a1e" roughness={0.35} />
          </mesh>
          <Numero valor={1} posicao={[0, 1.12, 0.495]} />
        </group>
      </group>
      <group ref={frente} position={[0, 0.02, 0.405]}>
        {alga}
      </group>
      <group ref={costas} position={[0, 0.02, -0.405]}>
        {alga}
      </group>
    </>
  )
}

type Props = { sabor: IdDoSabor; aoPasso: (passo: number) => void }

export default function CenaOniguiri3D({ sabor, aoPasso }: Props) {
  const nivel = useNivel()
  const leve = nivel === 'leve'
  const parado = useParado()
  const vigiar = useVigiarContexto()
  const [abrindo, setAbrindo] = useState(!semAnimacao)
  const [mexeu, setMexeu] = useState(false)
  const { frameloop, observar } = useEconomia(nivel, abrindo)

  const passo = useCallback(
    (atual: number) => {
      if (atual === 4) setAbrindo(false)
      aoPasso(atual)
    },
    [aoPasso],
  )

  return (
    <Canvas
      key={nivel}
      frameloop={frameloop}
      shadows={leve ? false : 'percentage'}
      dpr={leve ? [1, 1.25] : [1, 2]}
      camera={{ fov: 36, position: [1.7, 2.6, 5.4] }}
      gl={{ toneMapping: NeutralToneMapping }}
      onCreated={({ gl, camera }) => {
        camera.lookAt(0, 0.8, 0)
        vigiar(gl)
        observar(gl.domElement)
      }}
    >
      <Desempenho frameloop={frameloop} />
      <Luzes sombras alcance={2.4} />
      <mesh position-y={-0.07} receiveShadow>
        <boxGeometry args={[3.2, 0.12, 2.4]} />
        <meshStandardMaterial color="#232a2e" roughness={0.78} />
      </mesh>
      <Oniguiri sabor={sabor} aoPasso={passo} />
      <OrbitControls
        target={[0, 0.8, 0]}
        enableZoom={false}
        enablePan={false}
        enableDamping
        autoRotate={!semAnimacao && !parado && !abrindo && !mexeu}
        autoRotateSpeed={1.2}
        maxPolarAngle={Math.PI / 2.1}
        onStart={() => setMexeu(true)}
      />
    </Canvas>
  )
}
