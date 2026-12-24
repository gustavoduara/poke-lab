import { useCallback, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import {
  BufferGeometry,
  CanvasTexture,
  FrontSide,
  Group,
  LatheGeometry,
  MathUtils,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  Shape,
  ShapeGeometry,
  Vector2,
} from 'three'
import { acomodar, type Acomodacao } from './acomodar'
import { useAnimacao } from './animacao'
import { manchar, pintarFundo, pontilhar } from './formas'
import { criarSorteio, fatorDaBoca } from './terreno'
import { recipiente } from './recipiente'
import { loja } from '../loja'

const CHAO = recipiente.chao
const BORDA = recipiente.borda

const pontos = (lista: [number, number][]) => lista.map(([x, y]) => new Vector2(x, y))

// Parte de fora: do centro de baixo até a beira, com a parede abrindo para cima.
// Nessa ordem a face visível fica para fora.
const FORA = pontos([
  [0, CHAO], [1.38, CHAO], [1.41, CHAO + 0.008], [1.425, CHAO + 0.03],
  [1.52, (CHAO + BORDA) / 2], [1.615, BORDA - 0.02], [1.632, BORDA],
])

// Parte de dentro: da dobra da borda até o centro do fundo, rente ao arroz.
const DENTRO = pontos([
  [1.632, BORDA], [1.634, BORDA + 0.014], [1.622, BORDA + 0.022], [1.606, BORDA + 0.008],
  [1.598, BORDA - 0.02], [1.505, (CHAO + BORDA) / 2], [1.41, CHAO + 0.045], [1.395, CHAO + 0.024],
  [1.36, CHAO + 0.02], [0, CHAO + 0.02],
])

// Gira o perfil e leva cada volta para a boca quadrada, de cantos arredondados.
function girarNaBoca(perfil: Vector2[], lados = 160) {
  const forma = new LatheGeometry(perfil, lados)
  const posicoes = forma.attributes.position
  for (let i = 0; i < posicoes.count; i++) {
    const x = posicoes.getX(i)
    const z = posicoes.getZ(i)
    const fator = fatorDaBoca(Math.atan2(z, x))
    posicoes.setXYZ(i, x * fator, posicoes.getY(i), z * fator)
  }
  forma.computeVertexNormals()
  return forma
}

// Papel-cartão branco, com fibras e manchinhas bem leves.
function texturaDoPapel() {
  const lado = 512
  const tela = document.createElement('canvas')
  tela.width = tela.height = lado
  const ctx = tela.getContext('2d')!
  const sortear = criarSorteio(6113)
  pintarFundo(ctx, lado, '#fbfaf5')
  manchar(ctx, lado, sortear, 60, ['255,255,255', '236,233,222', '244,241,232'], 0.35)
  for (let i = 0; i < 900; i++) {
    ctx.strokeStyle = `rgba(150,140,120,${0.03 + sortear() * 0.05})`
    ctx.lineWidth = 0.6
    const x = sortear() * lado
    const y = sortear() * lado
    const angulo = sortear() * Math.PI
    const comprimento = 3 + sortear() * 9
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(angulo) * comprimento, y + Math.sin(angulo) * comprimento)
    ctx.stroke()
  }
  pontilhar(ctx, lado, sortear, 300, ['rgba(120,110,95,0.25)', 'rgba(170,160,140,0.3)'])
  const textura = new CanvasTexture(tela)
  textura.colorSpace = SRGBColorSpace
  textura.wrapS = RepeatWrapping
  textura.repeat.set(4, 1)
  textura.anisotropy = 4
  return textura
}

// A parede de fora fica translúcida: quase invisível de frente e firme no contorno,
// para dar para ver o que tem dentro sem perder a forma da caixa.
function criarParedeDeFora(map: CanvasTexture) {
  const material = new MeshPhysicalMaterial({
    color: '#f6f4ec',
    map,
    roughness: 0.85,
    sheen: 0.4,
    sheenColor: '#ffffff',
    transparent: true,
    depthWrite: false,
    side: FrontSide,
  })
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `#include <opaque_fragment>
      float contorno = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 1.6);
      gl_FragColor.a = mix(0.22, 1.0, contorno);`,
    )
  }
  return material
}

// Caixa de papel quadrada, de parede baixa, como a das fotos da loja.
export default function CaixaPapel3D() {
  const { fora, dentro, matFora, matDentro } = useMemo(() => {
    const textura = texturaDoPapel()
    return {
      fora: girarNaBoca(FORA),
      dentro: girarNaBoca(DENTRO),
      matFora: criarParedeDeFora(textura),
      matDentro: new MeshStandardMaterial({ color: '#f3f1e8', map: textura, roughness: 0.88 }),
    }
  }, [])

  return (
    <group>
      {/* Por dentro o papel é firme: o fundo e a parede de trás aparecem inteiros. */}
      <mesh geometry={dentro} material={matDentro} castShadow receiveShadow />
      <mesh geometry={fora} material={matFora} renderOrder={2} receiveShadow />
    </group>
  )
}

// ---------- tampa ----------

const TOPO = BORDA + 0.075 // o mais baixo que a tampa pode ser
const TOPO_MAXIMO = BORDA + 0.44
const ALTURA_DA_QUEDA = 2.6
const SAIA = 1.665 // raio da aba que desce por fora da borda

// Contorno da boca no plano, para o topo da tampa.
function contornoDaBoca(raio: number, lados = 160) {
  const forma = new Shape()
  for (let i = 0; i <= lados; i++) {
    const angulo = (i / lados) * Math.PI * 2
    const r = raio * fatorDaBoca(angulo)
    if (i === 0) forma.moveTo(Math.cos(angulo) * r, Math.sin(angulo) * r)
    else forma.lineTo(Math.cos(angulo) * r, Math.sin(angulo) * r)
  }
  return forma
}

// Topo plano com coordenadas de textura que cobrem a tampa inteira.
function criarTopo(): BufferGeometry {
  const forma = new ShapeGeometry(contornoDaBoca(SAIA - 0.02), 1)
  const posicoes = forma.attributes.position
  const coordenadas = forma.attributes.uv
  const extensao = SAIA * fatorDaBoca(Math.PI / 4)
  for (let i = 0; i < posicoes.count; i++) {
    coordenadas.setXY(i, posicoes.getX(i) / (extensao * 2) + 0.5, posicoes.getY(i) / (extensao * 2) + 0.5)
  }
  // deitada, com a face para cima; o eixo y do desenho vira o fundo da cena
  forma.rotateX(-Math.PI / 2)
  forma.translate(0, TOPO, 0)
  return forma
}

// O selo da loja impresso no meio da tampa.
function texturaDaTampa() {
  const lado = 1024
  const tela = document.createElement('canvas')
  tela.width = tela.height = lado
  const ctx = tela.getContext('2d')!
  const sortear = criarSorteio(8209)
  pintarFundo(ctx, lado, '#fbfaf5')
  manchar(ctx, lado, sortear, 60, ['255,255,255', '236,233,222'], 0.3)
  const { letra, detalhe, textoDoDetalhe, seloDaCaixa, fonte } = loja.embalagem
  const meio = lado / 2
  ctx.strokeStyle = letra
  ctx.lineWidth = 10
  ctx.beginPath()
  ctx.arc(meio, meio, 230, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = detalhe
  ctx.beginPath()
  ctx.arc(meio, meio, 150, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = textoDoDetalhe
  ctx.font = `150px ${fonte}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('OKI', meio, meio + 8)
  // a frase corre em volta do selo
  ctx.fillStyle = letra
  ctx.font = `46px ${fonte}`
  const frase = seloDaCaixa.repeat(2)
  for (let i = 0; i < frase.length; i++) {
    const angulo = (i / frase.length) * Math.PI * 2 - Math.PI / 2
    ctx.save()
    ctx.translate(meio + Math.cos(angulo) * 190, meio + Math.sin(angulo) * 190)
    ctx.rotate(angulo + Math.PI / 2)
    ctx.fillText(frase[i], 0, 0)
    ctx.restore()
  }
  const textura = new CanvasTexture(tela)
  textura.colorSpace = SRGBColorSpace
  textura.anisotropy = 8
  return textura
}

// Aba da tampa, que desce por fora da borda da caixa. O perfil vai de baixo
// para cima, para a face visível ficar para fora.
const perfilDaAba = (topo: number) =>
  pontos([
    [SAIA - 0.004, BORDA - 0.075], [SAIA + 0.016, BORDA - 0.07], [SAIA + 0.012, topo - 0.05],
    [SAIA, topo - 0.012], [SAIA - 0.02, topo],
  ])

const DURACAO = 1.1
const ENCOSTA = 0.8 // parte da descida em que a tampa chega à caixa
const ACOMODA = 0.35 // e em que a comida começa a se ajeitar
const SOBRA = 0.8 // segundos a mais, para o que ainda estava caindo

type PropsDaTampa = { comida: RefObject<Group | null>; espera?: number }

export function TampaDePapel({ comida, espera = 0 }: PropsDaTampa) {
  const grupo = useRef<Group>(null)
  const [arrumada, setArrumada] = useState<Acomodacao | null>(null)
  const topoDaTampa = arrumada?.altura ?? TOPO

  // A tampa tem a altura do poke montado; o que passa da caixa vai para dentro.
  useLayoutEffect(() => {
    if (!comida.current) return
    const nova = acomodar(comida.current, TOPO, TOPO_MAXIMO)
    setArrumada(nova)
    return () => nova.aplicar(0)
  }, [comida])

  const { topo, matTopo, matAba } = useMemo(() => {
    const papel = texturaDoPapel()
    return {
      topo: criarTopo(),
      matTopo: new MeshStandardMaterial({ map: texturaDaTampa(), roughness: 0.86 }),
      matAba: new MeshStandardMaterial({ color: '#f5f3ea', map: papel, roughness: 0.88 }),
    }
  }, [])
  const aba = useMemo(() => girarNaBoca(perfilDaAba(topoDaTampa)), [topoDaTampa])

  // Desce de cima, levemente inclinada, e encaixa com um quique.
  const descer = useCallback(
    (decorrido: number) => {
      const p = MathUtils.clamp((decorrido - espera) / DURACAO, 0, 1)
      if (!grupo.current) return
      grupo.current.visible = decorrido >= espera
      grupo.current.position.y =
        p < ENCOSTA
          ? ALTURA_DA_QUEDA * (1 - (p / ENCOSTA) ** 2)
          : 0.06 * Math.sin(((p - ENCOSTA) / (1 - ENCOSTA)) * Math.PI)
      grupo.current.rotation.z = 0.3 * (1 - Math.min(1, p / ENCOSTA))
      if (p > ACOMODA) arrumada?.aplicar(MathUtils.smoothstep(p, ACOMODA, ENCOSTA - 0.16))
    },
    [arrumada, espera],
  )
  useAnimacao(espera + DURACAO + SOBRA, descer)

  return (
    <group ref={grupo}>
      <mesh geometry={topo} material={matTopo} position-y={topoDaTampa - TOPO} castShadow receiveShadow />
      <mesh geometry={aba} material={matAba} castShadow />
    </group>
  )
}
