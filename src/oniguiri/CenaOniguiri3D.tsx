import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import {
  CanvasTexture,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  MathUtils,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  Shape,
  SRGBColorSpace,
  Vector2,
} from 'three'
import Luzes from '../components/Luzes'
import Desempenho from '../components/Desempenho'
import { useAnimacao } from '../components/animacao'
import { useVigiarContexto } from '../components/falha3d'
import { useEconomia } from '../components/useEconomia'
import { folhaDeAlga, graosDoTriangulo, recheioDoOniguiri } from '../comida/oniguiri'
import { materialDe } from '../comida/superficies'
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

const painelDeAlga = folhaDeAlga(1.08, 0.92)

// Arroz soltinho: grãos nas duas faces e em volta das bordas.
function Graos() {
  const leve = useNivel() === 'leve'
  const forma = useMemo(() => graosDoTriangulo(criarTriangulo().getSpacedPoints(240).slice(0, -1), leve), [leve])
  useEffect(() => () => forma.dispose(), [forma])
  return <mesh geometry={forma} material={materialDe('arroz', leve)} castShadow receiveShadow dispose={null} />
}

// Um pouco do recheio por cima, para reconhecer o sabor.
function Recheio({ sabor }: { sabor: IdDoSabor }) {
  const leve = useNivel() === 'leve'
  const { carne, molho, verde } = sabores[sabor]
  const partes = useMemo(() => recheioDoOniguiri(carne, molho, verde, leve), [carne, molho, verde, leve])
  useEffect(() => () => partes.forEach(({ forma }) => forma.dispose()), [partes])
  return (
    // deitado de frente para quem olha
    <group position={[0, 0.27, 0.34]} rotation-x={Math.PI / 2} scale={1.22}>
      {partes.map(({ superficie, forma }) => (
        <mesh key={superficie} geometry={forma} material={materialDe(superficie, leve)} castShadow receiveShadow dispose={null} />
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
  const leve = useNivel() === 'leve'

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
    <mesh geometry={painelDeAlga} material={materialDe('nori', leve)} castShadow receiveShadow dispose={null} />
  )

  return (
    <>
      <group position-y={0.84}>
        <mesh geometry={bolinho} castShadow receiveShadow dispose={null}>
          <meshStandardMaterial color="#f3ecdd" roughness={0.75} />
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
