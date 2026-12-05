import { useLayoutEffect, useMemo, useRef, type Ref } from 'react'
import {
  DoubleSide,
  InstancedMesh,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
  type BufferGeometry,
} from 'three'
import { cuboSalmao, texturaSalmao } from '../components/salmao'
import { texturaAtum, texturaCamarao } from '../components/proteinas'
import type { TipoPeca } from '../data/sushi'
import { useNivel } from '../qualidade'
import {
  COMPRIMENTO_DO_CONE,
  blocoDeArroz,
  bolinhoDeCamarao,
  casca,
  cone,
  laminaDoRolinho,
  recheioDoCone,
  texturaCasquinha,
  caudasDoNigiri,
  faixaDoJoe,
  fatiaCamarao,
  fatiaNigiri,
  fatiaSashimi,
  graosDaLateral,
  graosDoBloco,
  graosDoTopo,
  texturaNori,
  texturaTostado,
  type Grao,
} from './formas'

const formaGrao = new SphereGeometry(1, 7, 5)

function sorteio(semente: number) {
  let estado = semente * 7919 + 13
  return () => {
    estado = (estado * 16807) % 2147483647
    return estado / 2147483647
  }
}
const formaGraoLeve = new SphereGeometry(1, 5, 4)
const AUMENTO = new Vector3(1.45, 1.3, 1.45)

function Graos({ graos: todos }: { graos: Grao[] }) {
  const ref = useRef<InstancedMesh>(null)
  const leve = useNivel() === 'leve'
  // No modo leve ficam 2 de cada 5 grãos, um pouco maiores.
  const graos = useMemo(
    () =>
      leve
        ? todos
            .filter((_, i) => i % 5 < 2)
            .map((grao) => ({ ...grao, matriz: grao.matriz.clone().scale(AUMENTO) }))
        : todos,
    [todos, leve],
  )

  useLayoutEffect(() => {
    const malha = ref.current
    if (!malha) return
    graos.forEach((grao, i) => {
      malha.setMatrixAt(i, grao.matriz)
      malha.setColorAt(i, grao.cor)
    })
    malha.instanceMatrix.needsUpdate = true
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true
    malha.computeBoundingSphere()
  }, [graos])

  return (
    <instancedMesh
      ref={ref}
      args={[leve ? formaGraoLeve : formaGrao, undefined, graos.length]}
      dispose={null}
      castShadow
      receiveShadow
    >
      <meshPhysicalMaterial roughness={0.45} clearcoat={leve ? 0 : 0.35} />
    </instancedMesh>
  )
}

// Peixe com a textura da carne, relevo e um leve brilho interno.
function Peixe({ textura, translucido = 0.08 }: { textura: typeof texturaSalmao; translucido?: number }) {
  const leve = useNivel() === 'leve'
  return (
    <meshPhysicalMaterial
      map={textura}
      bumpMap={textura}
      bumpScale={1.2}
      emissive="#ffffff"
      emissiveMap={textura}
      emissiveIntensity={translucido}
      roughness={0.38}
      clearcoat={leve ? 0 : 0.75}
      clearcoatRoughness={0.22}
    />
  )
}

function Arroz({ semente }: { semente: number }) {
  const graos = useMemo(() => graosDoBloco(230, semente), [semente])
  return (
    <group position-y={0.13} scale={[1, 0.88, 1]}>
      <mesh geometry={blocoDeArroz} scale={0.96} castShadow receiveShadow dispose={null}>
        <meshStandardMaterial color="#f1ead9" roughness={0.7} />
      </mesh>
      <Graos graos={graos} />
    </group>
  )
}

function Cebolinha({ posicoes }: { posicoes: [number, number, number][] }) {
  return (
    <>
      {posicoes.map((posicao, i) => (
        <mesh key={i} position={posicao} rotation={[Math.PI / 2, 0, i * 1.9]} castShadow>
          <cylinderGeometry args={[0.028, 0.028, 0.035, 10]} />
          <meshStandardMaterial color={i % 2 ? '#4f9a2f' : '#8cc63f'} roughness={0.5} />
        </mesh>
      ))}
    </>
  )
}

type PropsPeca = {
  tipo: TipoPeca
  semente: number
  // Camada de marcas do maçarico, controlada de fora pela animação.
  tostado?: Ref<MeshStandardMaterial>
}

function Nigiri({ tipo, semente, tostado }: PropsPeca) {
  const camarao = tipo === 'nigiriCamarao'
  const forma = camarao ? fatiaCamarao : fatiaNigiri
  const textura = tipo === 'nigiriAtum' ? texturaAtum : camarao ? texturaCamarao : texturaSalmao

  return (
    <>
      <Arroz semente={semente} />
      <group position-y={0.36}>
        <mesh geometry={forma} castShadow receiveShadow dispose={null}>
          <Peixe textura={textura} />
        </mesh>
        {camarao &&
          caudasDoNigiri.map((cauda, k) => (
            <mesh key={k} geometry={cauda} castShadow dispose={null}>
              <meshPhysicalMaterial color="#ee5f22" roughness={0.4} clearcoat={0.6} />
            </mesh>
          ))}
        {tipo === 'nigiriMacaricado' && (
          <Tostado material={tostado} geometry={forma} position={[0, 0.007, 0]} scale={[1.006, 1, 1.014]} />
        )}
      </group>
    </>
  )
}

function Hossomaki({ semente }: { semente: number }) {
  const graos = useMemo(() => graosDoTopo(120, 0.1, 0.27, 0.17, semente), [semente])
  return (
    <group position-y={0.19}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.31, 0.31, 0.38, 40, 1, true]} />
        <meshStandardMaterial map={texturaNori} bumpMap={texturaNori} bumpScale={0.8} roughness={0.55} side={DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.165} receiveShadow>
        <circleGeometry args={[0.305, 40]} />
        <meshStandardMaterial color="#efe8d8" roughness={0.7} />
      </mesh>
      <Graos graos={graos} />
      <mesh geometry={cuboSalmao} position-y={0.18} scale={[0.19, 0.08, 0.18]} castShadow dispose={null}>
        <Peixe textura={texturaSalmao} />
      </mesh>
    </group>
  )
}

type Recheio = 'salmao' | 'grelhado' | 'skin' | 'empanado'

// Uramaki: arroz por fora com gergelim, nori em volta do recheio.
function Uramaki({ semente, recheio = 'salmao' }: { semente: number; recheio?: Recheio }) {
  const graos = useMemo(
    () => [...graosDaLateral(230, 0.315, 0.34, semente), ...graosDoTopo(100, 0.19, 0.31, 0.18, semente + 5)],
    [semente],
  )
  const gergelim = useMemo(
    () =>
      graosDaLateral(46, 0.34, 0.3, semente + 11).map((grao) => ({
        ...grao,
        cor: grao.cor.clone().set(grao.matriz.elements[13] > 0 ? '#1d1712' : '#d9bf85'),
      })),
    [semente],
  )
  return (
    <group position-y={0.2}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.31, 0.31, 0.36, 40]} />
        <meshStandardMaterial color="#f1ead9" roughness={0.7} />
      </mesh>
      <Graos graos={graos} />
      <Graos graos={gergelim} />
      {/* anel de nori em volta do recheio */}
      <mesh position-y={0.192} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.18, 0.022, 10, 40]} />
        <meshStandardMaterial map={texturaNori} roughness={0.55} />
      </mesh>
      {recheio === 'salmao' && (
        <>
          <mesh geometry={cuboSalmao} position={[-0.055, 0.19, -0.04]} scale={[0.14, 0.08, 0.15]} dispose={null} castShadow>
            <Peixe textura={texturaSalmao} />
          </mesh>
          <mesh position={[0.08, 0.2, -0.03]} rotation-y={0.5} castShadow>
            <boxGeometry args={[0.1, 0.07, 0.14]} />
            <meshStandardMaterial color="#b9d466" roughness={0.45} />
          </mesh>
        </>
      )}
      {recheio === 'grelhado' && (
        <mesh geometry={cuboSalmao} position={[-0.04, 0.19, -0.03]} scale={[0.17, 0.08, 0.16]} dispose={null} castShadow>
          <meshStandardMaterial color="#f2a27e" map={texturaSalmao} roughness={0.7} />
        </mesh>
      )}
      {recheio === 'skin' &&
        [-0.07, 0.03, 0.09].map((x, i) => (
          <mesh key={x} position={[x, 0.2, -0.04 + i * 0.02]} rotation={[0.2, i * 0.9, 0.1]} castShadow>
            <boxGeometry args={[0.13, 0.04, 0.06]} />
            <meshStandardMaterial color={i % 2 ? '#7a4a26' : '#94603a'} roughness={0.55} />
          </mesh>
        ))}
      {recheio === 'empanado' && (
        <mesh geometry={cuboSalmao} position={[-0.04, 0.19, -0.03]} scale={[0.17, 0.08, 0.16]} dispose={null} castShadow>
          <meshStandardMaterial map={texturaCasquinha} bumpMap={texturaCasquinha} bumpScale={2} roughness={0.75} />
        </mesh>
      )}
      <mesh position={[0.01, 0.195, 0.09]} rotation-y={-0.3} castShadow>
        <boxGeometry args={[0.16, 0.065, 0.09]} />
        <meshStandardMaterial color="#fff8e8" roughness={0.35} />
      </mesh>
    </group>
  )
}

// Palitinhos de batata frita por cima da peça.
function CrispyDeBatata({ altura, semente }: { altura: number; semente: number }) {
  const palitos = useMemo(() => {
    const sortear = sorteio(semente)
    return Array.from({ length: 11 }, (_, i) => ({
      posicao: [(sortear() - 0.5) * 0.3, altura + sortear() * 0.05, (sortear() - 0.5) * 0.3] as [number, number, number],
      giro: [(sortear() - 0.5) * 0.5, sortear() * Math.PI, (sortear() - 0.5) * 0.5] as [number, number, number],
      cor: i % 3 ? '#e7a43c' : '#f2c25a',
    }))
  }, [altura, semente])
  return (
    <>
      {palitos.map((palito, i) => (
        <mesh key={i} position={palito.posicao} rotation={palito.giro} castShadow>
          <boxGeometry args={[0.2, 0.014, 0.018]} />
          <meshStandardMaterial color={palito.cor} roughness={0.6} />
        </mesh>
      ))}
    </>
  )
}

// Uramaki de salmão grelhado, com lâmina de salmão cru e crispy de batata.
function UramakiGrelhado({ semente }: { semente: number }) {
  return (
    <>
      <Uramaki semente={semente} recheio="grelhado" />
      <mesh geometry={laminaDoRolinho} position-y={0.42} castShadow dispose={null}>
        <Peixe textura={texturaSalmao} />
      </mesh>
      <CrispyDeBatata altura={0.53} semente={semente} />
    </>
  )
}

// Uramaki skin com uma colherada de molho de maracujá, com as sementes.
function UramakiSkin({ semente }: { semente: number }) {
  return (
    <>
      <Uramaki semente={semente} recheio="skin" />
      <mesh position-y={0.41} scale={[1, 0.32, 1]} castShadow>
        <sphereGeometry args={[0.15, 24, 12]} />
        <meshPhysicalMaterial color="#f0a91e" roughness={0.12} clearcoat={1} transparent opacity={0.94} />
      </mesh>
      {[[0.04, 0.03], [-0.05, 0.02], [0.01, -0.06], [-0.02, 0.07], [0.07, -0.03]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.455, z]} scale={[1, 0.6, 1.3]}>
          <sphereGeometry args={[0.017, 8, 6]} />
          <meshStandardMaterial color="#1c140c" roughness={0.3} />
        </mesh>
      ))}
    </>
  )
}

type PropsFogo = { tostado?: Ref<MeshStandardMaterial>; flambado?: boolean }

function Joe({ semente, tostado, flambado }: { semente: number } & PropsFogo) {
  const graos = useMemo(() => graosDoTopo(90, 0, 0.25, 0.28, semente), [semente])
  return (
    <group>
      {/* a fatia de salmão abraça o arroz */}
      <mesh geometry={faixaDoJoe} position-y={0.21} castShadow receiveShadow dispose={null}>
        <meshPhysicalMaterial
          map={texturaSalmao}
          bumpMap={texturaSalmao}
          bumpScale={2}
          emissive="#ffffff"
          emissiveMap={texturaSalmao}
          emissiveIntensity={0.08}
          roughness={0.36}
          clearcoat={0.8}
          side={DoubleSide}
        />
      </mesh>
      <mesh position-y={0.17}>
        <cylinderGeometry args={[0.28, 0.28, 0.22, 32]} />
        <meshStandardMaterial color="#f1ead9" roughness={0.7} />
      </mesh>
      <Graos graos={graos} />
      <mesh position-y={0.31} scale={[1, 0.55, 1]} castShadow>
        <sphereGeometry args={[0.18, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#fff3dc" roughness={0.3} clearcoat={0.6} />
      </mesh>
      {flambado && (
        <>
          <mesh geometry={laminaDoRolinho} position-y={0.37} scale={0.86} castShadow dispose={null}>
            <Peixe textura={texturaSalmao} />
          </mesh>
          <Tostado material={tostado} geometry={laminaDoRolinho} position={[0, 0.378, 0]} scale={0.872} />
        </>
      )}
      {/* cubinhos de salmão sobre o cream cheese */}
      {[
        [-0.09, 0.39, -0.05, 0.4],
        [0.1, 0.38, 0.06, 1.3],
        [-0.02, 0.4, 0.1, 2.2],
      ].filter(() => !flambado).map(([x, y, z, giro]) => (
        <mesh
          key={giro}
          geometry={cuboSalmao}
          position={[x, y, z]}
          rotation={[0.2, giro, 0.15]}
          scale={0.095}
          castShadow
          dispose={null}
        >
          <Peixe textura={texturaSalmao} />
        </mesh>
      ))}
      <Cebolinha
        posicoes={[
          [0.03, 0.43, 0.02], [-0.07, 0.4, 0.04], [0.09, 0.39, -0.05],
          [-0.02, 0.41, -0.08], [0.04, 0.39, 0.1],
        ].map(([x, y, z]) => [x, flambado ? y + 0.06 : y, z] as [number, number, number])}
      />
    </group>
  )
}

function Sashimi({ tostado, flambado }: PropsFogo) {
  return (
    <group position-y={0.17} rotation={[0, 0, 0.3]}>
      <mesh geometry={fatiaSashimi} castShadow receiveShadow dispose={null}>
        <Peixe textura={texturaSalmao} translucido={0.1} />
      </mesh>
      {flambado && (
        <Tostado material={tostado} geometry={fatiaSashimi} position={[0, 0.008, 0]} scale={[1.008, 1, 1.016]} />
      )}
    </group>
  )
}

// Camada de marcas do maçarico: a mesma forma, um pouco acima da carne.
function Tostado({
  material,
  geometry,
  ...malha
}: {
  material?: Ref<MeshStandardMaterial>
  geometry: BufferGeometry
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
}) {
  return (
    <mesh geometry={geometry} renderOrder={2} dispose={null} {...malha}>
      <meshStandardMaterial
        ref={material}
        map={texturaTostado}
        transparent
        opacity={0}
        roughness={0.28}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-4}
      />
    </mesh>
  )
}

// Riscos de molho por cima (tarê ou chocolate).
function Fios({ altura, cor, largura = 0.44 }: { altura: number; cor: string; largura?: number }) {
  return (
    <>
      {[-0.11, 0.01, 0.12].map((z, i) => (
        <mesh key={z} position={[0, altura + i * 0.004, z]} rotation={[0, i % 2 ? 0.45 : -0.35, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.017, 0.017, largura * (i === 1 ? 1 : 0.8), 8]} />
          <meshPhysicalMaterial color={cor} roughness={0.12} clearcoat={1} />
        </mesh>
      ))}
    </>
  )
}

// Uramaki coberto com uma lâmina de salmão (o "dragon"), cru ou flambado.
function UramakiComCapa({ semente, tostado, flambado }: PropsPeca & { flambado: boolean }) {
  return (
    <>
      <Uramaki semente={semente} />
      <mesh geometry={laminaDoRolinho} position-y={0.42} castShadow dispose={null}>
        <Peixe textura={texturaSalmao} />
      </mesh>
      {flambado ? (
        <>
          <Tostado material={tostado} geometry={laminaDoRolinho} position={[0, 0.428, 0]} scale={1.012} />
          <Cebolinha posicoes={[[0.04, 0.53, 0.02], [-0.08, 0.5, 0.07], [0.06, 0.5, -0.09]]} />
        </>
      ) : (
        <Fios altura={0.51} cor="#7a2f10" largura={0.4} />
      )}
    </>
  )
}

type PropsHot = { semente: number; recheio: 'salmao' | 'camarao' | 'doce' }

// Rolinho empanado e frito, com molho por cima.
function HotRoll({ semente, recheio }: PropsHot) {
  const doce = recheio === 'doce'
  return (
    <group position-y={0.2} rotation-y={semente % 7}>
      <mesh geometry={casca} castShadow receiveShadow dispose={null}>
        <meshStandardMaterial map={texturaCasquinha} bumpMap={texturaCasquinha} bumpScale={3} roughness={0.75} />
      </mesh>
      <mesh position-y={0.178} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[0.25, 32]} />
        <meshStandardMaterial color={doce ? '#3a1c0c' : '#f1ead9'} roughness={0.6} />
      </mesh>
      {!doce && (
        <mesh position-y={0.182} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.15, 0.02, 8, 32]} />
          <meshStandardMaterial map={texturaNori} roughness={0.55} />
        </mesh>
      )}
      {recheio === 'salmao' && (
        <mesh geometry={cuboSalmao} position={[-0.03, 0.2, 0]} scale={[0.17, 0.08, 0.17]} castShadow dispose={null}>
          <Peixe textura={texturaSalmao} />
        </mesh>
      )}
      {recheio === 'camarao' && (
        <mesh geometry={cuboSalmao} position={[-0.03, 0.2, 0]} scale={[0.18, 0.08, 0.15]} castShadow dispose={null}>
          <Peixe textura={texturaCamarao} />
        </mesh>
      )}
      <mesh position={[0.07, 0.2, 0.04]} scale={[1, 0.5, 1]} castShadow>
        <sphereGeometry args={[doce ? 0.1 : 0.07, 16, 12]} />
        <meshStandardMaterial color={doce ? '#d4283a' : '#fff6e2'} roughness={0.35} />
      </mesh>
      <Fios altura={0.235} cor={doce ? '#3b1a08' : '#6e300b'} />
      {!doce && <Cebolinha posicoes={[[0.02, 0.27, 0.08], [-0.1, 0.26, -0.06], [0.12, 0.26, -0.03]]} />}
    </group>
  )
}

const INCLINACAO_DO_CONE = 0.66 // radianos acima da tábua

type PropsTemaki = PropsPeca & { tipo: TipoPeca }

// Cone de alga (ou massa crocante) com arroz e recheio saindo pela boca.
function Temaki({ tipo, tostado }: PropsTemaki) {
  const crocante = tipo === 'temakiHot' || tipo === 'temakiChefe'
  const flambado = tipo === 'temakiFlambado' || tipo === 'temakiFlambadoCamarao'
  const atum = tipo === 'temakiAtum'
  const camarao = tipo === 'temakiCamarao'
  const textura = atum ? texturaAtum : camarao ? texturaCamarao : texturaSalmao

  return (
    <>
      {/* apoio de madeira, como o cone é servido */}
      <mesh position={[0.02, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.32, 0.46]} />
        <meshStandardMaterial color="#4a3626" roughness={0.75} />
      </mesh>
      <group position={[-0.5, 0.14, 0]} rotation-z={-(Math.PI / 2 - INCLINACAO_DO_CONE)}>
        <mesh geometry={cone} castShadow receiveShadow dispose={null}>
          <meshStandardMaterial
            map={crocante ? texturaCasquinha : texturaNori}
            bumpMap={crocante ? texturaCasquinha : texturaNori}
            bumpScale={crocante ? 3 : 0.8}
            roughness={crocante ? 0.75 : 0.5}
            side={DoubleSide}
          />
        </mesh>
        <mesh position-y={COMPRIMENTO_DO_CONE - 0.04} scale={[0.31, 0.12, 0.31]} castShadow>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#f1ead9" roughness={0.65} />
        </mesh>
        {recheioDoCone.map(([x, y, z, giro]) => (
          <mesh
            key={giro}
            geometry={cuboSalmao}
            position={[x, COMPRIMENTO_DO_CONE + y, z]}
            rotation={[0.3, giro, 0.2]}
            scale={0.15}
            castShadow
            dispose={null}
          >
            <Peixe textura={textura} />
          </mesh>
        ))}
        <mesh position={[0.04, COMPRIMENTO_DO_CONE + 0.15, -0.12]} scale={[1, 0.6, 1]} castShadow>
          <sphereGeometry args={[0.11, 16, 12]} />
          <meshPhysicalMaterial color="#fff3dc" roughness={0.3} clearcoat={0.5} />
        </mesh>
        {tipo === 'temakiFlambadoCamarao' && (
          <mesh geometry={bolinhoDeCamarao} position={[-0.14, COMPRIMENTO_DO_CONE + 0.2, 0.08]} rotation-z={0.5} castShadow dispose={null}>
            <meshStandardMaterial map={texturaCasquinha} bumpMap={texturaCasquinha} bumpScale={3} roughness={0.8} />
          </mesh>
        )}
        {tipo === 'temakiChefe' && (
          <>
            <Fios altura={COMPRIMENTO_DO_CONE + 0.23} cor="#9a5a14" largura={0.34} />
            <Fios altura={COMPRIMENTO_DO_CONE + 0.2} cor="#b02c18" largura={0.24} />
          </>
        )}
        {tipo === 'temakiHot' && <Fios altura={COMPRIMENTO_DO_CONE + 0.22} cor="#6e300b" largura={0.36} />}
      </group>

      {/* A lâmina flambada fica na horizontal, para o maçarico alcançar. */}
      {flambado && (
        <group position={[0.47, 1.0, 0]} rotation-z={-0.2}>
          <mesh geometry={fatiaSashimi} rotation-y={Math.PI / 2} scale={[0.92, 0.75, 1]} castShadow dispose={null}>
            <Peixe textura={texturaSalmao} />
          </mesh>
          <Tostado material={tostado} geometry={fatiaSashimi} position={[0, 0.008, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.928, 0.76, 1.012]} />
          <Fios altura={0.085} cor="#6e300b" largura={0.3} />
        </group>
      )}
      {tipo !== 'temakiChefe' && tipo !== 'temakiHot' && (
        <Cebolinha posicoes={[[0.44, flambado ? 1.11 : 1.03, 0.06], [0.56, flambado ? 1.1 : 0.99, -0.07], [0.37, flambado ? 1.13 : 1.06, -0.03]]} />
      )}
    </>
  )
}

export default function Peca(props: PropsPeca) {
  const { tipo, semente, tostado } = props
  if (tipo.startsWith('temaki')) return <Temaki {...props} />
  switch (tipo) {
    case 'hossomaki':
      return <Hossomaki semente={semente} />
    case 'uramaki':
      return <Uramaki semente={semente} />
    case 'uramakiCapa':
      return <UramakiComCapa {...props} flambado={false} />
    case 'uramakiFlambado':
      return <UramakiComCapa {...props} flambado />
    case 'uramakiGrelhado':
      return <UramakiGrelhado semente={semente} />
    case 'uramakiSkin':
      return <UramakiSkin semente={semente} />
    case 'uramakiEmpanado':
      return (
        <>
          <Uramaki semente={semente} recheio="empanado" />
          <Fios altura={0.4} cor="#5a2a0c" largura={0.36} />
        </>
      )
    case 'hotRoll':
      return <HotRoll semente={semente} recheio="salmao" />
    case 'hotRollCamarao':
      return <HotRoll semente={semente} recheio="camarao" />
    case 'hotDoce':
      return <HotRoll semente={semente} recheio="doce" />
    case 'joe':
      return <Joe semente={semente} />
    case 'joeFlambado':
      return <Joe semente={semente} tostado={tostado} flambado />
    case 'sashimi':
      return <Sashimi />
    case 'sashimiFlambado':
      return <Sashimi tostado={tostado} flambado />
    default:
      return <Nigiri {...props} />
  }
}
