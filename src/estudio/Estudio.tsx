// Estúdio das fotos do cardápio: monta uma coisa por vez (um ingrediente, um poke da
// casa na caixa ou um oniguiri) e tira a foto. Usado só por
// ferramentas/fotos-dos-ingredientes.mjs; não entra no site publicado.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  InstancedMesh,
  LatheGeometry,
  MeshStandardMaterial,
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
import CaixaPapel3D from '../components/CaixaPapel3D'
import Crocante3D, { estilosDosCrocantes, type TipoCrocante } from '../components/Crocante3D'
import Molho3D from '../components/Molho3D'
import Porcao3D from '../components/Porcao3D'
import { texturaDaMesa } from '../components/Mesa3D'
import { SemAnimacao } from '../components/animacao'
import { haModeloChegando, useModelos } from '../components/modelos'
import { receitaPronta, usePorcoes } from '../components/porcoes'
import { TAMANHO, setorDaProteina, setorDoComplemento, vagasDeComplemento } from '../components/arranjo'
import { receitas, type Receita } from '../components/receitas'
import { recipiente } from '../components/recipiente'
import { criarSorteio } from '../components/terreno'
import { etapas } from '../data/cardapio'
import { idsDaCamada, ingredientesDe } from '../data/pedido'
import { pokesProntos, type PokePronto } from '../data/prontos'
import type { Camada, Ingrediente } from '../data/tipos'
import { Oniguiri } from '../oniguiri/CenaOniguiri3D'
import { sabores, type IdDoSabor } from '../oniguiri/sabores'

const TELA = 400 // pixels do desenho; no fim, cada foto é reduzida ao seu tamanho
const ABERTURA = 3 // para medir, a câmera enxerga uma área três vezes maior

type Pasta = 'ingredientes' | 'pokes' | 'oniguiri'

type Ajuste = {
  saida: number // pixels da foto pronta
  encher: number // quanto da foto a peça ocupa
  elevacao: number // graus da câmera acima do chão
  giro: number // graus da câmera em volta da peça
  distancia: number
  alvo: number // altura do ponto para onde a câmera olha
  alcance: number // área que recebe as sombras da luz principal
  sombra: number // largura da sombra de contato
}

const ajustes: Record<Pasta, Ajuste> = {
  ingredientes: { saida: 144, encher: 0.86, elevacao: 40, giro: 0, distancia: 5, alvo: 0.2, alcance: 1.6, sombra: 3.2 },
  // o poke fica na caixa, sobre a mesa azul, como nas fotos da loja
  pokes: { saida: 400, encher: 0.8, elevacao: 55, giro: 0, distancia: 9, alvo: 0.4, alcance: 2.6, sombra: 6 },
  oniguiri: { saida: 256, encher: 0.84, elevacao: 17, giro: 17, distancia: 7, alvo: 0.9, alcance: 2.4, sombra: 4 },
}

type Foto = { ingrediente: Ingrediente; camada: Camada }

type Pedido =
  | { pasta: 'ingredientes'; id: string; foto: Foto }
  | { pasta: 'pokes'; id: string; poke: PokePronto }
  | { pasta: 'oniguiri'; id: IdDoSabor }

// Todos os ingredientes que aparecem no pote, sem repetir, os pokes da casa e os oniguiris.
const pedidos: Pedido[] = [
  ...etapas
    .filter((etapa) => etapa.camada !== 'nenhuma')
    .flatMap((etapa) => etapa.opcoes.map((ingrediente) => ({ ingrediente, camada: etapa.camada })))
    .filter((foto, i, lista) => lista.findIndex((outra) => outra.ingrediente.id === foto.ingrediente.id) === i)
    .map((foto) => ({ pasta: 'ingredientes' as const, id: foto.ingrediente.id, foto })),
  ...pokesProntos.map((poke) => ({ pasta: 'pokes' as const, id: poke.id, poke })),
  ...(Object.keys(sabores) as IdDoSabor[]).map((id) => ({ pasta: 'oniguiri' as const, id })),
]

declare global {
  interface Window {
    estudio?: {
      fotos: { pasta: Pasta; id: string }[]
      fotografar: (pasta: Pasta, id: string) => Promise<string>
    }
  }
}

// Tamanho de verdade de um pedaço: as formas redondas medem 2 de diâmetro, os cubos 1.
function tamanhoDaPeca(receita: Receita) {
  if (receita.peca) return receita.peca
  const { forma, escala } = receita.camadas[0]
  if (!forma.boundingBox) forma.computeBoundingBox()
  const caixa = forma.boundingBox!.getSize(new Vector3())
  return { largura: Math.sqrt(caixa.x * escala[0] * caixa.z * escala[2]), altura: caixa.y * escala[1] }
}

// A porção como vai para o pote, com o mesmo número de pedaços: a maioria lado a
// lado numa espiral e uns poucos por cima, no meio, formando um montinho.
function montar(receita: Receita) {
  const sortear = criarSorteio(4243)
  const media = 1.225 * TAMANHO // os pedaços variam entre 1,1 e 1,35 do tamanho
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
      receita.altura * TAMANHO + andar * peca.altura * media * 0.55 + subida,
      Math.sin(angulo) * raio + (sortear() - 0.5) * espaco * 0.3,
    )
    const inclinacao = receita.inclinacao * (andar ? 1.4 : 1)
    objeto.rotation.set((sortear() - 0.5) * inclinacao, sortear() * Math.PI * 2, (sortear() - 0.5) * inclinacao)
    objeto.scale.setScalar((1.1 + sortear() * 0.25) * TAMANHO)
    objeto.updateMatrix()
    return objeto.matrix.clone()
  })
  return { pecas, raio: raioDeBaixo + largura * 0.5 }
}

function Montinho({ receita: original }: { receita: Receita }) {
  const url = original.modelo?.url
  const modelos = useModelos(url ? [url] : [])
  const receita = receitaPronta(original, url ? modelos.get(url) : undefined)
  const { pecas, raio } = useMemo(() => montar(receita), [receita])
  return (
    <group scale={1 / raio}>
      <Porcao3D receita={receita} pecas={pecas} />
    </group>
  )
}

// Crocantes amontoados: são muitos e miúdos, como uma pitada.
function Crocantes({ tipo }: { tipo: TipoCrocante }) {
  const { forma, cores, escala, aspereza } = estilosDosCrocantes[tipo]
  const ref = useRef<InstancedMesh>(null)
  // pela área de cada pedaço: os compridos e finos, como a batata palha, ficam juntinhos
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

// O molho no potinho; os grossos e cremosos ganham um fio em espiral por cima.
function Molho({ cor, consistencia }: { cor: string; consistencia: Ingrediente['consistencia'] }) {
  const espesso = consistencia === 'grosso' || consistencia === 'cremoso'
  const fio = useMemo(() => {
    const pontos: Vector3[] = []
    for (let i = 0; i <= 90; i++) {
      const t = i / 90
      const angulo = t * Math.PI * 5
      const raio = 0.62 * (1 - t * 0.85)
      pontos.push(new Vector3(Math.cos(angulo) * raio, 0.19, Math.sin(angulo) * raio))
    }
    return new TubeGeometry(new CatmullRomCurve3(pontos), 220, consistencia === 'cremoso' ? 0.05 : 0.04, 8, false)
  }, [consistencia])
  useEffect(() => () => fio.dispose(), [fio])
  return (
    <>
      <mesh geometry={potinho} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f5f1ea" roughness={0.3} clearcoat={0.6} />
      </mesh>
      <mesh position-y={0.17} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.8, 48]} />
        <meshPhysicalMaterial color={cor} roughness={0.15} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
      {espesso && (
        <mesh geometry={fio} scale-y={0.6} position-y={0.07}>
          <meshPhysicalMaterial color={cor} roughness={0.2} clearcoat={1} />
        </mesh>
      )}
    </>
  )
}

function Ingrediente3D({ foto }: { foto: Foto }) {
  const { ingrediente, camada } = foto
  if (camada === 'base') {
    // a base é feita para o pote: diminuída, vira um montinho de arroz ou folhas
    return (
      <group scale={0.62} position-y={0.31}>
        <Base3D tipo={ingrediente.id as TipoBase} />
      </group>
    )
  }
  if (camada === 'molho') return <Molho cor={ingrediente.cor} consistencia={ingrediente.consistencia ?? 'fino'} />
  if (camada === 'crocante') return <Crocantes tipo={ingrediente.id as TipoCrocante} />
  return <Montinho receita={receitas[ingrediente.id]} />
}

// O poke da casa pronto na caixa de papel, com tudo no lugar, como sai da cozinha.
function PokeNaCaixa({ poke }: { poke: PokePronto }) {
  const { selecao } = poke
  const base = idsDaCamada(selecao, 'base')[0] as TipoBase | undefined
  const idDoMolho = idsDaCamada(selecao, 'molho')[0]
  const molho = ingredientesDe(selecao).find((item) => item.id === idDoMolho)
  const proteinas = idsDaCamada(selecao, 'proteina')
  const lugares = [
    ...proteinas.map((id, i) => ({ id, setor: setorDaProteina(i, proteinas.length), semente: 101 + i * 977 })),
    ...idsDaCamada(selecao, 'complemento').map((id, i) => ({
      id,
      setor: setorDoComplemento(vagasDeComplemento[i]),
      semente: 2101 + vagasDeComplemento[i] * 977,
    })),
  ]
  const { porcoes, relevo } = usePorcoes(lugares, !!base)
  return (
    // a caixa assenta na mesa, que fica na altura zero
    <group position-y={-recipiente.chao}>
      <CaixaPapel3D />
      {base && <Base3D tipo={base} />}
      {porcoes.map(({ id, receita, pecas }) => (
        <Porcao3D key={id} receita={receita} pecas={pecas} />
      ))}
      {molho && <Molho3D molho={molho} relevo={relevo} />}
      {idsDaCamada(selecao, 'crocante').map((id, i) => (
        <Crocante3D key={id} tipo={id as TipoCrocante} ordem={i} relevo={relevo} />
      ))}
    </group>
  )
}

// A mesma mesa azul pintada do montador, sem a borda que some: a foto fica inteira.
function MesaDaFoto() {
  const material = useMemo(() => new MeshStandardMaterial({ map: texturaDaMesa(1024), roughness: 0.58 }), [])
  useEffect(
    () => () => {
      material.map?.dispose()
      material.dispose()
    },
    [material],
  )
  return (
    // começa escondida: a câmera mede só a caixa e depois a mesa aparece para a foto
    <mesh name="fundo-da-foto" rotation-x={-Math.PI / 2} position-y={-0.002} material={material} visible={false} receiveShadow>
      <planeGeometry args={[11.2, 11.2]} />
    </mesh>
  )
}

const nada = () => {}

function Cena({ pedido }: { pedido: Pedido }) {
  if (pedido.pasta === 'pokes') return <PokeNaCaixa poke={pedido.poke} />
  if (pedido.pasta === 'oniguiri') return <Oniguiri sabor={pedido.id} aoPasso={nada} />
  return <Ingrediente3D foto={pedido.foto} />
}

// Onde a peça apareceu na tela, pelo canal alfa (a sombra, clarinha, fica de fora).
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
function reduzir(origem: HTMLCanvasElement, lado: number) {
  const tela = document.createElement('canvas')
  tela.width = tela.height = lado
  const contexto = tela.getContext('2d')!
  contexto.imageSmoothingEnabled = true
  contexto.imageSmoothingQuality = 'high'
  contexto.drawImage(origem, 0, 0, lado, lado)
  return tela.toDataURL('image/webp', 0.84)
}

// Mede a peça numa vista bem aberta, fecha a câmera em volta dela e tira a foto.
function Disparo({ pasta, aoFotografar }: { pasta: Pasta; aoFotografar: (foto: string) => void }) {
  const passo = useRef<{ fase: 'abrir' | 'medir' | 'fotografar' | 'pronto'; quadros: number }>({
    fase: 'abrir',
    quadros: 0,
  })
  useFrame(({ gl, camera, scene }) => {
    const estado = passo.current
    if (estado.fase === 'pronto' || haModeloChegando()) return
    const camara = camera as PerspectiveCamera
    const ajuste = ajustes[pasta]
    const inicio = (-TELA * (ABERTURA - 1)) / 2
    if (estado.fase === 'abrir') {
      const elevacao = (ajuste.elevacao * Math.PI) / 180
      const giro = (ajuste.giro * Math.PI) / 180
      const deitada = Math.cos(elevacao) * ajuste.distancia
      camara.position.set(
        Math.sin(giro) * deitada,
        ajuste.alvo + Math.sin(elevacao) * ajuste.distancia,
        Math.cos(giro) * deitada,
      )
      camara.lookAt(0, ajuste.alvo, 0)
      camara.setViewOffset(TELA, TELA, inicio, inicio, TELA * ABERTURA, TELA * ABERTURA)
      // a mesa fica escondida enquanto a câmera mede: só a peça conta
      const fundo = scene.getObjectByName('fundo-da-foto')
      if (fundo) fundo.visible = false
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
        const lado = Math.max(direita - esquerda, baixo - topo) / ajuste.encher
        camara.setViewOffset(TELA, TELA, (esquerda + direita - lado) / 2, (topo + baixo - lado) / 2, lado, lado)
      }
      // medida a peça, a mesa entra para a foto (só nos pokes da casa)
      const fundo = scene.getObjectByName('fundo-da-foto')
      if (fundo) fundo.visible = true
      estado.fase = 'fotografar'
      estado.quadros = 0
    } else if (estado.fase === 'fotografar' && estado.quadros === 8) {
      estado.fase = 'pronto'
      aoFotografar(reduzir(gl.domElement, ajuste.saida))
      camara.clearViewOffset()
    }
  })
  return null
}

export default function Estudio() {
  const [atual, setAtual] = useState<{ pedido: Pedido; responder: (foto: string) => void } | null>(null)

  useEffect(() => {
    window.estudio = {
      fotos: pedidos.map(({ pasta, id }) => ({ pasta, id })),
      fotografar: (pasta, id) =>
        new Promise((responder, falhar) => {
          const pedido = pedidos.find((item) => item.pasta === pasta && item.id === id)
          if (pedido) setAtual({ pedido, responder })
          else falhar(new Error(`Foto desconhecida: ${pasta}/${id}`))
        }),
    }
  }, [])

  const chave = atual ? `${atual.pedido.pasta}/${atual.pedido.id}` : undefined
  const pasta = atual?.pedido.pasta ?? 'ingredientes'
  const ajuste = ajustes[pasta]
  const poke = pasta === 'pokes'
  return (
    <div style={{ width: TELA, height: TELA }}>
      <Canvas
        dpr={1}
        shadows="percentage"
        gl={{ preserveDrawingBuffer: true, alpha: true, toneMapping: NeutralToneMapping }}
        camera={{ fov: 28, position: [0, 3.2, 3.8] }}
      >
        {/* a luz é refeita quando o tipo de foto muda, para a área das sombras acompanhar */}
        <Luzes key={pasta} sombras alcance={ajuste.alcance} />
        <SemAnimacao.Provider value={true}>{atual && <Cena key={chave} pedido={atual.pedido} />}</SemAnimacao.Provider>
        {poke && <MesaDaFoto key={`mesa ${chave}`} />}
        <ContactShadows
          key={`sombra ${chave}`}
          position={[0, poke ? 0.003 : -0.01, 0]}
          opacity={poke ? 0.34 : 0.4}
          scale={ajuste.sombra}
          blur={2.4}
          far={poke ? 2 : 1.2}
        />
        {atual && <Disparo key={`disparo ${chave}`} pasta={atual.pedido.pasta} aoFotografar={atual.responder} />}
      </Canvas>
    </div>
  )
}
