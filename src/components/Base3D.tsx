import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, DoubleSide, InstancedMesh, Mesh, Object3D, Vector2, Vector3 } from 'three'
import { useAnimacao, useQueda } from './animacao'
import { folha, grao, graoLeve, texturaFolha } from './bases'
import { estilos, mix, salada } from './estilosBase'
import { useNivel } from '../qualidade'
import { RAIO_BASE, alturaBase, criarSorteio } from './terreno'

export type TipoBase = keyof typeof estilos

// Lateral da base, rente à parte de dentro do pote [raio, altura].
const lateral: [number, number][] = [
  [1.04, -0.5], [1.26, -0.36], [1.45, -0.11], [1.54, 0.08], [1.5, 0.15],
]

const perfilMonte = [
  ...[[0, -0.48], [0.5, -0.48], [0.64, -0.54], [0.9, -0.545]].map(
    ([x, y]) => new Vector2(x, y),
  ),
  ...lateral.map(([x, y]) => new Vector2(x, y)),
  ...Array.from({ length: 17 }, (_, i) => {
    const raio = RAIO_BASE * (1 - i / 16)
    return new Vector2(raio, alturaBase(raio))
  }),
]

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

type Parte = { folhas: boolean; cores: string[]; inicio: number; arco: number }

function Itens({ folhas: ehFolha, cores, inicio, arco }: Parte) {
  const ref = useRef<InstancedMesh>(null)
  const leve = useNivel() === 'leve'
  const fracao = arco / (Math.PI * 2)
  // No modo leve há bem menos itens; eles ficam maiores para cobrir o mesmo espaço.
  const noTopo = Math.round((ehFolha ? (leve ? 85 : 120) : leve ? 850 : 2000) * fracao)
  const naLateral = Math.round((ehFolha ? (leve ? 140 : 300) : leve ? 550 : 1700) * fracao)
  const reforco = leve ? (ehFolha ? 1.15 : 1.4) : 1
  const quantidade = noTopo + naLateral

  // Calcula posição, giro, tamanho e cor de cada grão ou folha.
  const itens = useMemo(() => {
    const sortear = criarSorteio(42)
    return Array.from({ length: quantidade }, (_, i) => {
      if (i >= noTopo) {
        const { raio, altura, normal } = pontoLateral(sortear())
        const angulo = inicio + sortear() * arco
        const fora = new Vector3(
          Math.cos(angulo) * normal.x,
          normal.y,
          Math.sin(angulo) * normal.x,
        )
        const objeto = new Object3D()
        // As folhas ficam um pouco mais para dentro para não atravessar o pote.
        const recuo = ehFolha ? -0.07 : 0
        objeto.position
          .set(Math.cos(angulo) * raio, altura, Math.sin(angulo) * raio)
          .addScaledVector(fora, recuo)
        // Deita o item na parede e depois gira em um ângulo qualquer.
        objeto.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), fora)
        objeto.rotateY(sortear() * Math.PI * 2)
        const tamanho = 0.8 + sortear() * 0.4
        if (ehFolha) objeto.scale.setScalar(0.34 * tamanho)
        else objeto.scale.set(0.072 * tamanho, 0.026 * tamanho, 0.031 * tamanho)
        objeto.scale.multiplyScalar(reforco)
        objeto.updateMatrix()
        return { matriz: objeto.matrix.clone(), cor: new Color(cores[i % cores.length]) }
      }
      // A raiz quadrada espalha os itens por igual no círculo.
      const raio = Math.sqrt(sortear()) * (RAIO_BASE - (ehFolha ? 0.2 : 0.06))
      const angulo = inicio + sortear() * arco
      const objeto = new Object3D()
      const x = Math.cos(angulo) * raio
      const z = Math.sin(angulo) * raio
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
      else objeto.scale.set(0.072 * tamanho, 0.03 * tamanho, 0.031 * tamanho)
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
      args={[ehFolha ? folha : leve ? graoLeve : grao, undefined, quantidade]}
      dispose={null}
      frustumCulled={false}
      castShadow
      receiveShadow
    >
      <meshPhysicalMaterial
        map={ehFolha ? texturaFolha : null}
        roughness={ehFolha ? 0.6 : 0.45}
        clearcoat={leve ? 0 : ehFolha ? 0.15 : 0.35}
        side={DoubleSide}
      />
    </instancedMesh>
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
      <mesh ref={monte} receiveShadow>
        <latheGeometry args={[perfilMonte, 64]} />
        <meshStandardMaterial color={fundo} roughness={0.9} side={DoubleSide} />
      </mesh>
      {metade ? (
        <>
          <Itens folhas={false} cores={cores} inicio={0} arco={Math.PI} />
          <Itens folhas cores={verdes} inicio={Math.PI} arco={Math.PI} />
        </>
      ) : (
        <Itens key={tipo} folhas={folhas} cores={cores} inicio={0} arco={Math.PI * 2} />
      )}
    </group>
  )
}
