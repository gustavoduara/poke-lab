// Estúdio das fotos dos ingredientes: monta um ingrediente por vez, sozinho e com o
// fundo transparente, e tira a foto. Usado só por ferramentas/fotos-dos-ingredientes.mjs;
// não entra no site publicado.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  InstancedMesh,
  LatheGeometry,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  TubeGeometry,
  Vector2,
  Vector3,
  type WebGLRenderer,
} from 'three'
import Luzes from '../components/Luzes'
import Base3D, { type TipoBase } from '../components/Base3D'
import { CamadaRepetida, receitaComModelo } from '../components/Porcao3D'
import { estilosDosCrocantes, type TipoCrocante } from '../components/Crocante3D'
import { SemAnimacao } from '../components/animacao'
import { haModeloChegando, useModelo } from '../components/modelos'
import { receitas, type Receita } from '../components/receitas'
import { criarSorteio } from '../components/terreno'
import { etapas, type Ingrediente } from '../data/cardapio'

const TELA = 400 // pixels do desenho; no fim, a foto é reduzida ao tamanho final
const SAIDA = 144 // pixels da foto pronta
const ENCHER = 0.86 // quanto da foto o ingrediente ocupa
const ABERTURA = 3 // para medir, a câmera enxerga uma área três vezes maior
const ELEVACAO = (40 * Math.PI) / 180
const DISTANCIA = 5

type Foto = { ingrediente: Ingrediente; etapa: string }

// Todos os ingredientes do montador, sem repetir.
const fotos: Foto[] = etapas
  .flatMap((etapa) => etapa.opcoes.map((ingrediente) => ({ ingrediente, etapa: etapa.id })))
  .filter((foto, i, lista) => lista.findIndex((outra) => outra.ingrediente.id === foto.ingrediente.id) === i)

declare global {
  interface Window {
    estudio?: {
      fotos: { pasta: string; id: string }[]
      fotografar: (pasta: string, id: string) => Promise<string>
    }
  }
}

// Tamanho de verdade de um pedaço: as formas redondas medem 2 de diâmetro, os cubos 1.
function tamanhoDaPeca(receita: Receita) {
  const { forma, escala } = receita.camadas[0]
  if (!forma.boundingBox) forma.computeBoundingBox()
  const caixa = forma.boundingBox!.getSize(new Vector3())
  return { largura: Math.sqrt(caixa.x * escala[0] * caixa.z * escala[2]), altura: caixa.y * escala[1] }
}

// A porção como vai para o pote, com o mesmo número de pedaços: a maioria lado a
// lado numa espiral e uns poucos por cima, no meio, formando um montinho.
function montar(receita: Receita) {
  const sortear = criarSorteio(4243)
  const media = 1.225 // os pedaços variam entre 1,1 e 1,35 do tamanho
  const peca = tamanhoDaPeca(receita)
  const largura = peca.largura * media
  const espaco = largura * 0.92 * 0.53 // cada pedaço ocupa o seu lugar na espiral
  const total = receita.quantidade
  const deCima = Math.floor(total * 0.25)
  const embaixo = total - deCima
  const raioDeBaixo = espaco * Math.sqrt(embaixo)
  const lugares = [
    ...Array.from({ length: embaixo }, (_, k) => ({ k, andar: 0 })),
    ...Array.from({ length: deCima }, (_, k) => ({ k, andar: 1 })),
  ]
  const objeto = new Object3D()
  const pecas = lugares.map(({ k, andar }) => {
    const raio = espaco * Math.sqrt(k + 0.5)
    const angulo = k * 2.39996 + andar * 1.2
    const subida = (1 - Math.min(1, raio / raioDeBaixo) ** 2) * peca.altura * media * (andar ? 0.75 : 0.25)
    objeto.position.set(
      Math.cos(angulo) * raio + (sortear() - 0.5) * espaco * 0.3,
      receita.altura + andar * peca.altura * media * 0.55 + subida,
      Math.sin(angulo) * raio + (sortear() - 0.5) * espaco * 0.3,
    )
    const inclinacao = receita.inclinacao * (andar ? 1.4 : 1)
    objeto.rotation.set((sortear() - 0.5) * inclinacao, sortear() * Math.PI * 2, (sortear() - 0.5) * inclinacao)
    objeto.scale.setScalar(1.1 + sortear() * 0.25)
    objeto.updateMatrix()
    return objeto.matrix.clone()
  })
  return { pecas, raio: raioDeBaixo + largura * 0.5 }
}

// Os pedaços com o mesmo material do pote; com o modelo pronto, ele entra no lugar.
function Montinho({ receita: original }: { receita: Receita }) {
  const modelo = useModelo(original.modelo?.url)
  const receita = useMemo(() => receitaComModelo(original, modelo), [original, modelo])
  const { pecas, raio } = useMemo(() => montar(receita), [receita])
  return (
    <group scale={1 / raio}>
      {receita.camadas.map((camada, i) => (
        <CamadaRepetida key={`${i}-${camada.forma.uuid}`} camada={camada} pecas={pecas} />
      ))}
    </group>
  )
}

// Crocantes amontoados: são muitos e miúdos, como uma pitada.
function Crocantes({ tipo }: { tipo: TipoCrocante }) {
  const { forma, cores, escala, aspereza } = estilosDosCrocantes[tipo]
  const ref = useRef<InstancedMesh>(null)
  // pela área de cada pedaço: os compridos e finos, como a alga em tiras, ficam juntinhos
  const tamanho = Math.sqrt(escala[0] * escala[2]) * 1.3
  const raio = tamanho * 6.5
  const quantidade = 300
  const matrizes = useMemo(() => {
    const sortear = criarSorteio(811)
    const objeto = new Object3D()
    return Array.from({ length: quantidade }, () => {
      const r = Math.sqrt(sortear()) * raio
      const angulo = sortear() * Math.PI * 2
      const altura = (1 - (r / raio) ** 2) * raio * 0.38
      objeto.position.set(Math.cos(angulo) * r, altura - sortear() * tamanho * 0.5 + escala[1], Math.sin(angulo) * r)
      objeto.rotation.set(sortear() * Math.PI, sortear() * Math.PI, sortear() * Math.PI)
      objeto.scale.set(escala[0], escala[1], escala[2])
      objeto.updateMatrix()
      return objeto.matrix.clone()
    })
  }, [raio, tamanho, escala])
  useLayoutEffect(() => {
    const malha = ref.current
    if (!malha) return
    matrizes.forEach((matriz, i) => {
      malha.setMatrixAt(i, matriz)
      malha.setColorAt(i, new Color(cores[i % cores.length]))
    })
    malha.instanceMatrix.needsUpdate = true
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true
  }, [matrizes, cores])
  return (
    <group scale={1 / raio}>
      <instancedMesh ref={ref} args={[forma, undefined, quantidade]} castShadow receiveShadow>
        <meshStandardMaterial roughness={aspereza} side={DoubleSide} />
      </instancedMesh>
    </group>
  )
}

// Potinho branco para os molhos.
const potinho = new LatheGeometry(
  [
    [0, 0],
    [0.62, 0],
    [0.7, 0.02],
    [0.9, 0.14],
    [0.98, 0.24],
    [1, 0.27],
    [0.96, 0.28],
    [0.86, 0.2],
    [0.7, 0.1],
    [0.6, 0.08],
    [0, 0.08],
  ].map(([r, y]) => new Vector2(r, y)),
  48,
)

// Os molhos mais grossos ganham um fio em espiral por cima.
const espessuras: Record<string, number> = { tare: 0.04, spicy: 0.05 }

// O molho no potinho.
function Molho({ cor, id }: { cor: string; id: string }) {
  const espessura = espessuras[id]
  const fio = useMemo(() => {
    if (!espessura) return null
    const pontos: Vector3[] = []
    for (let i = 0; i <= 90; i++) {
      const t = i / 90
      const angulo = t * Math.PI * 5
      const raio = 0.62 * (1 - t * 0.85)
      pontos.push(new Vector3(Math.cos(angulo) * raio, 0.19, Math.sin(angulo) * raio))
    }
    return new TubeGeometry(new CatmullRomCurve3(pontos), 220, espessura, 8, false)
  }, [espessura])
  useEffect(() => () => fio?.dispose(), [fio])
  return (
    <>
      <mesh geometry={potinho} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f5f1ea" roughness={0.3} clearcoat={0.6} />
      </mesh>
      <mesh position-y={0.17} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.8, 48]} />
        <meshPhysicalMaterial color={cor} roughness={0.15} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
      {fio && (
        <mesh geometry={fio} scale-y={0.6} position-y={0.07}>
          <meshPhysicalMaterial color={cor} roughness={0.2} clearcoat={1} />
        </mesh>
      )}
    </>
  )
}

function Cena({ foto }: { foto: Foto }) {
  const { ingrediente, etapa } = foto
  if (etapa === 'base') {
    // a base é feita para o pote: diminuída, vira um montinho de arroz ou folhas
    return (
      <group scale={0.62} position-y={0.31}>
        <Base3D tipo={ingrediente.id as TipoBase} />
      </group>
    )
  }
  if (etapa === 'molho') return <Molho cor={ingrediente.cor} id={ingrediente.id} />
  if (etapa === 'crocante') return <Crocantes tipo={ingrediente.id as TipoCrocante} />
  return <Montinho receita={receitas[ingrediente.id]} />
}

// Onde o ingrediente apareceu na tela, pelo canal alfa (a sombra, clarinha, fica de fora).
function areaOcupada(gl: WebGLRenderer) {
  const contexto = gl.getContext()
  gl.setRenderTarget(null)
  const pixels = new Uint8Array(TELA * TELA * 4)
  contexto.readPixels(0, 0, TELA, TELA, contexto.RGBA, contexto.UNSIGNED_BYTE, pixels)
  let [esquerda, direita, topo, baixo] = [TELA, -1, TELA, -1]
  for (let linha = 0; linha < TELA; linha++) {
    for (let coluna = 0; coluna < TELA; coluna++) {
      if (pixels[(linha * TELA + coluna) * 4 + 3] < 128) continue
      const y = TELA - 1 - linha // a leitura começa pela linha de baixo
      esquerda = Math.min(esquerda, coluna)
      direita = Math.max(direita, coluna + 1)
      topo = Math.min(topo, y)
      baixo = Math.max(baixo, y + 1)
    }
  }
  return direita < 0 ? null : { esquerda, direita, topo, baixo }
}

// Reduz o desenho ao tamanho da foto, com suavização boa, e grava em WebP.
function reduzir(origem: HTMLCanvasElement) {
  const tela = document.createElement('canvas')
  tela.width = tela.height = SAIDA
  const contexto = tela.getContext('2d')!
  contexto.imageSmoothingEnabled = true
  contexto.imageSmoothingQuality = 'high'
  contexto.drawImage(origem, 0, 0, SAIDA, SAIDA)
  return tela.toDataURL('image/webp', 0.84)
}

// Mede o ingrediente numa vista bem aberta, fecha a câmera em volta dele e tira a foto.
function Disparo({ aoFotografar }: { aoFotografar: (foto: string) => void }) {
  const passo = useRef<{ fase: 'abrir' | 'medir' | 'fotografar' | 'pronto'; quadros: number }>({
    fase: 'abrir',
    quadros: 0,
  })
  useFrame(({ gl, camera }) => {
    const estado = passo.current
    if (estado.fase === 'pronto' || haModeloChegando()) return
    const camara = camera as PerspectiveCamera
    const inicio = (-TELA * (ABERTURA - 1)) / 2
    if (estado.fase === 'abrir') {
      camara.setViewOffset(TELA, TELA, inicio, inicio, TELA * ABERTURA, TELA * ABERTURA)
      estado.fase = 'medir'
      estado.quadros = 0
      return
    }
    estado.quadros += 1
    if (estado.fase === 'medir' && estado.quadros === 10) {
      const area = areaOcupada(gl)
      if (area) {
        const [esquerda, direita] = [inicio + area.esquerda * ABERTURA, inicio + area.direita * ABERTURA]
        const [topo, baixo] = [inicio + area.topo * ABERTURA, inicio + area.baixo * ABERTURA]
        const lado = Math.max(direita - esquerda, baixo - topo) / ENCHER
        camara.setViewOffset(TELA, TELA, (esquerda + direita - lado) / 2, (topo + baixo - lado) / 2, lado, lado)
      }
      estado.fase = 'fotografar'
      estado.quadros = 0
    } else if (estado.fase === 'fotografar' && estado.quadros === 8) {
      estado.fase = 'pronto'
      aoFotografar(reduzir(gl.domElement))
      camara.clearViewOffset()
    }
  })
  return null
}

export default function Estudio() {
  const [pedido, setPedido] = useState<{ foto: Foto; responder: (foto: string) => void } | null>(null)

  useEffect(() => {
    window.estudio = {
      fotos: fotos.map((foto) => ({ pasta: 'ingredientes', id: foto.ingrediente.id })),
      fotografar: (pasta, id) =>
        new Promise((responder, falhar) => {
          const foto = pasta === 'ingredientes' && fotos.find((item) => item.ingrediente.id === id)
          if (foto) setPedido({ foto, responder })
          else falhar(new Error(`Foto desconhecida: ${pasta}/${id}`))
        }),
    }
  }, [])

  const id = pedido?.foto.ingrediente.id
  return (
    <div style={{ width: TELA, height: TELA }}>
      <Canvas
        dpr={1}
        shadows="percentage"
        gl={{ preserveDrawingBuffer: true, alpha: true, toneMapping: NeutralToneMapping }}
        camera={{ fov: 28, position: [0, Math.sin(ELEVACAO) * DISTANCIA, Math.cos(ELEVACAO) * DISTANCIA] }}
        onCreated={({ camera }) => camera.lookAt(0, 0.2, 0)}
      >
        <Luzes sombras alcance={1.6} />
        <SemAnimacao.Provider value={true}>{pedido && <Cena key={id} foto={pedido.foto} />}</SemAnimacao.Provider>
        <ContactShadows key={`sombra ${id}`} position={[0, -0.01, 0]} opacity={0.4} scale={3.2} blur={2.4} far={1.2} />
        {pedido && <Disparo key={`disparo ${id}`} aoFotografar={pedido.responder} />}
      </Canvas>
    </div>
  )
}
