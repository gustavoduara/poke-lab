import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, DoubleSide, InstancedMesh, LatheGeometry, Mesh, Object3D, Vector2, Vector3 } from 'three'
import { pecasDaBase } from '../comida/base'
import { materialDe } from '../comida/superficies'
import { useAnimacao, useQueda } from './animacao'
import { estilos, mix, salada } from './estilosBase'
import { useNivel } from '../qualidade'
import { RAIO_BASE, alturaBase, criarSorteio, fatorDaBoca, normalDaParede, pontoNoRecipiente } from './terreno'
import { recipiente } from './recipiente'

export type TipoBase = keyof typeof estilos

// Lateral da base, rente à parte de dentro do recipiente [raio, altura].
const lateral = recipiente.lateral

const redondo = recipiente.expoente === 2
// No recipiente redondo o fundo é curvo; na caixa, reto, rente ao papel.
const fundoDoMonte: [number, number][] = redondo
  ? [[0, -0.48], [0.5, -0.48], [0.64, -0.54], [0.9, -0.545]]
  : [[0, recipiente.fundo[0][1] + 0.005], [lateral[0][0] - 0.04, recipiente.fundo[0][1] + 0.005]]

const perfilMonte = [
  ...fundoDoMonte.map(([x, y]) => new Vector2(x, y)),
  ...lateral.map(([x, y]) => new Vector2(x, y)),
  ...Array.from({ length: 17 }, (_, i) => {
    const raio = RAIO_BASE * (1 - i / 16)
    return new Vector2(raio, alturaBase(raio))
  }),
]

// O corpo da base, girado; na caixa, cada volta é levada para a boca quadrada.
const formaDoMonte = (() => {
  const forma = new LatheGeometry(perfilMonte, redondo ? 64 : 128)
  if (redondo) return forma
  const posicoes = forma.attributes.position
  for (let i = 0; i < posicoes.count; i++) {
    const x = posicoes.getX(i)
    const z = posicoes.getZ(i)
    const fator = fatorDaBoca(Math.atan2(z, x))
    posicoes.setXYZ(i, x * fator, posicoes.getY(i), z * fator)
  }
  forma.computeVertexNormals()
  return forma
})()

// Ponto da lateral conforme o avanço de 0 (embaixo) a 1 (em cima).
function pontoLateral(avanco: number) {
  const posicao = avanco * (lateral.length - 1)
  const i = Math.min(lateral.length - 2, Math.floor(posicao))
  const [r0, y0] = lateral[i]
  const [r1, y1] = lateral[i + 1]
  const parte = posicao - i
  // A normal aponta para fora da base.
  const normal = new Vector2(y1 - y0, r0 - r1).normalize()
  return { raio: r0 + (r1 - r0) * parte, altura: y0 + (y1 - y0) * parte, normal }
}

type Parte = { folhas: boolean; quinoa?: boolean; cores: string[]; inicio: number; arco: number }

const PRA_CIMA = new Vector3(0, 1, 0)
const AO_LONGO = new Vector3(1, 0, 0)

// Folhas em pé junto à parede, passando da borda, como no poke servido.
function folhaEmPe(sortear: () => number, inicio: number, arco: number, cor: string, reforco: number) {
  const angulo = inicio + sortear() * arco
  const [nx, nz] = normalDaParede(angulo)
  const [x, z] = pontoNoRecipiente(1.36 + sortear() * 0.08, angulo)
  const direcao = PRA_CIMA.clone().multiplyScalar(0.94).add(new Vector3(nx, 0, nz).multiplyScalar(0.34)).normalize()
  // atrás elas sobem; na frente ficam baixas, para não esconder o poke
  const atras = 0.5 - Math.sin(angulo) * 0.5
  const tamanho = (0.44 + atras * 0.22 + sortear() * 0.2) * reforco
  const objeto = new Object3D()
  objeto.quaternion.setFromUnitVectors(AO_LONGO, direcao)
  objeto.rotateX(sortear() * Math.PI * 2)
  objeto.position.set(x, 0.12 + sortear() * 0.06, z).addScaledVector(direcao, tamanho * 0.45)
  objeto.scale.setScalar(tamanho)
  objeto.updateMatrix()
  return { matriz: objeto.matrix.clone(), cor: new Color(cor) }
}

function Itens({ folhas: ehFolha, quinoa = false, cores, inicio, arco }: Parte) {
  const ref = useRef<InstancedMesh>(null)
  const leve = useNivel() === 'leve'
  const fracao = arco / (Math.PI * 2)
  // No modo leve há bem menos itens; eles ficam maiores para cobrir o mesmo espaço.
  const noTopo = Math.round((ehFolha ? (leve ? 85 : 120) : leve ? 850 : 2000) * fracao)
  const naLateral = Math.round((ehFolha ? (leve ? 140 : 300) : leve ? 550 : 1700) * fracao)
  const reforco = leve ? (ehFolha ? 1.15 : 1.4) : 1
  const quantidade = noTopo + naLateral
  const { grao, quinoa: graoDeQuinoa, folha } = pecasDaBase(leve)

  // Calcula posição, giro, tamanho e cor de cada grão ou folha.
  const itens = useMemo(() => {
    const sortear = criarSorteio(42)
    return Array.from({ length: quantidade }, (_, i) => {
      if (i >= noTopo && ehFolha && i % 4 === 0) return folhaEmPe(sortear, inicio, arco, cores[(i >> 2) % cores.length], reforco)
      if (i >= noTopo) {
        const { raio, altura, normal } = pontoLateral(sortear())
        const angulo = inicio + sortear() * arco
        const [nx, nz] = normalDaParede(angulo)
        const fora = new Vector3(nx * normal.x, normal.y, nz * normal.x)
        const objeto = new Object3D()
        // As folhas ficam um pouco para dentro, para não atravessar o pote.
        const recuo = ehFolha ? -0.055 : 0
        const [px, pz] = pontoNoRecipiente(raio, angulo)
        objeto.position.set(px, altura, pz).addScaledVector(fora, recuo)
        // Deita o item na parede e depois gira em um ângulo qualquer.
        // A folha fica com as costas para fora: a curva dela acompanha a da parede.
        objeto.quaternion.setFromUnitVectors(PRA_CIMA, ehFolha ? fora.clone().negate() : fora)
        objeto.rotateY(sortear() * Math.PI * 2)
        const tamanho = 0.8 + sortear() * 0.4
        if (ehFolha) objeto.scale.set(0.4 * tamanho, 0.3 * tamanho, 0.4 * tamanho)
        else objeto.scale.setScalar(tamanho)
        objeto.scale.multiplyScalar(reforco)
        objeto.updateMatrix()
        return { matriz: objeto.matrix.clone(), cor: new Color(cores[i % cores.length]) }
      }
      // A raiz quadrada espalha os itens por igual no círculo.
      const raio = Math.sqrt(sortear()) * (RAIO_BASE - (ehFolha ? 0.2 : 0.06))
      const angulo = inicio + sortear() * arco
      const objeto = new Object3D()
      const [x, z] = pontoNoRecipiente(raio, angulo)
      // Pequenos montinhos deixam o arroz soltinho em vez de liso.
      const relevo = ehFolha ? 0 : Math.max(0, Math.sin(x * 7.5) * Math.cos(z * 6.5)) * 0.055
      objeto.position.set(x, alturaBase(raio) + relevo + sortear() * (ehFolha ? 0.08 : 0.045), z)
      const inclinacao = ehFolha ? 0.75 : 0.8
      objeto.rotation.set(
        (sortear() - 0.5) * inclinacao,
        sortear() * Math.PI * 2,
        (sortear() - 0.5) * inclinacao,
      )
      const tamanho = 0.8 + sortear() * 0.4
      if (ehFolha) objeto.scale.setScalar(0.48 * tamanho)
      else objeto.scale.setScalar(tamanho)
      objeto.scale.multiplyScalar(reforco)
      objeto.updateMatrix()
      return { matriz: objeto.matrix.clone(), cor: new Color(cores[i % cores.length]) }
    })
  }, [quantidade, noTopo, ehFolha, cores, reforco, inicio, arco])

  // Uma única malha repetida desenha todos os itens, o que é leve para o navegador.
  useLayoutEffect(() => {
    const malha = ref.current
    if (!malha) return
    itens.forEach((item, i) => malha.setColorAt(i, item.cor))
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true
  }, [itens])

  const matrizes = useMemo(() => itens.map((item) => item.matriz), [itens])
  useQueda(ref, matrizes, { espalhamento: 0.6 })

  return (
    <instancedMesh
      ref={ref}
      args={[ehFolha ? folha : quinoa ? graoDeQuinoa : grao, materialDe(ehFolha ? 'folha' : 'arroz', leve), quantidade]}
      dispose={null}
      frustumCulled={false}
      castShadow
      receiveShadow
    />
  )
}

export default function Base3D({ tipo }: { tipo: TipoBase }) {
  const { fundo, cores, folhas, metade } = estilos[tipo]
  // Na base dividida, um lado é arroz e o outro é de folhas.
  const verdes = tipo === 'saladaGohan' ? salada : mix
  const monte = useRef<Mesh>(null)
  const abrirMonte = useCallback((tempo: number) => {
    // Começa depois que os primeiros grãos chegam ao fundo.
    const progresso = Math.min(1, Math.max(0.001, (tempo - 0.4) / 0.6))
    monte.current?.scale.set(progresso, 1, progresso)
    if (monte.current) monte.current.visible = tempo > 0.4
  }, [])
  useAnimacao(1, abrirMonte)

  return (
    <group>
      {/* o miolo é menor quando a base é só de folhas, para elas aparecerem na lateral */}
      <group scale={folhas && !metade ? [0.9, 0.94, 0.9] : 1}>
        <mesh ref={monte} geometry={formaDoMonte} receiveShadow>
          <meshStandardMaterial color={fundo} roughness={0.9} side={DoubleSide} />
        </mesh>
      </group>
      {metade ? (
        <>
          <Itens folhas={false} cores={cores} inicio={0} arco={Math.PI} />
          <Itens folhas cores={verdes} inicio={Math.PI} arco={Math.PI} />
        </>
      ) : (
        <Itens key={tipo} folhas={folhas} quinoa={tipo === 'quinoa'} cores={cores} inicio={0} arco={Math.PI * 2} />
      )}
    </group>
  )
}
