import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, InstancedMesh, Matrix4, Object3D, Quaternion, Vector3 } from 'three'
import type { Camada, Receita } from './receitas'
import { useQueda } from './animacao'
import { useModelo, type Modelo } from './modelos'
import { useNivel } from '../qualidade'
import { apoio, centroFatia, criarSorteio } from './terreno'

type Props = { receita: Receita; fatia: number; temBase: boolean }

// Exportada também para o estúdio, que fotografa cada ingrediente sozinho.
export function CamadaRepetida({ camada, pecas }: { camada: Camada; pecas: Matrix4[] }) {
  const ref = useRef<InstancedMesh>(null)
  const leve = useNivel() === 'leve'

  const matrizes = useMemo(() => {
    const local = new Matrix4().compose(
      new Vector3(...(camada.posicao ?? [0, 0, 0])),
      new Quaternion(),
      new Vector3(...camada.escala),
    )
    return pecas.map((peca) => new Matrix4().multiplyMatrices(peca, local))
  }, [camada, pecas])

  useLayoutEffect(() => {
    const malha = ref.current
    if (!malha) return
    pecas.forEach((_, i) => malha.setColorAt(i, new Color(camada.cores[i % camada.cores.length])))
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true
  }, [camada, pecas])

  useQueda(ref, matrizes)

  return (
    <instancedMesh
      ref={ref}
      args={[camada.forma, undefined, pecas.length]}
      dispose={null}
      frustumCulled={false}
      castShadow
      receiveShadow
    >
      <meshPhysicalMaterial
        roughness={camada.brilho ?? 0.6}
        map={camada.textura ?? null}
        clearcoat={camada.molhado && !leve ? 0.7 : 0}
        clearcoatRoughness={0.25}
        // A própria textura serve de relevo: os veios saltam um pouco.
        bumpMap={camada.textura ?? null}
        bumpScale={camada.relevo ?? 0}
        // Um brilho interno bem leve imita a luz atravessando a carne.
        emissive={camada.translucido ? '#ffffff' : '#000000'}
        emissiveMap={camada.translucido ? (camada.textura ?? null) : null}
        emissiveIntensity={camada.translucido ?? 0}
      />
    </instancedMesh>
  )
}
// Com o modelo pronto, ele ocupa o lugar do desenho por código.
export function receitaComModelo(original: Receita, modelo: Modelo | null): Receita {
  if (!modelo || !original.modelo) return original
  const { tamanho, quantidade, altura, inclinacao } = original.modelo
  return {
    quantidade,
    altura,
    inclinacao,
    camadas: [
      {
        forma: modelo.forma,
        textura: modelo.textura,
        cores: ['#ffffff', '#fff3ec', '#ffece2'],
        escala: [tamanho, tamanho, tamanho],
        brilho: 0.42,
        molhado: true,
      },
    ],
  }
}

// Um punhado de um ingrediente, amontoado em uma fatia do bowl.
export default function Porcao3D({ receita: original, fatia, temBase }: Props) {
  const modelo = useModelo(original.modelo?.url)
  const receita = useMemo(() => receitaComModelo(original, modelo), [original, modelo])
  const pecas = useMemo(() => {
    const sortear = criarSorteio(101 + fatia * 977)
    const [cx, cz] = centroFatia(fatia)
    return Array.from({ length: receita.quantidade }, (_, i) => {
      // O ângulo áureo distribui os pedaços sem empilhar todos no mesmo ponto.
      const distancia = 0.4 * Math.sqrt((i + 0.5) / receita.quantidade)
      const giro = i * 2.4
      const x = cx + Math.cos(giro) * distancia
      const z = cz + Math.sin(giro) * distancia
      const objeto = new Object3D()
      objeto.position.set(
        x,
        apoio(Math.hypot(x, z), temBase) +
          receita.altura +
          // Quanto mais perto do centro da porção, mais alto o pedaço.
          Math.max(0, 1 - distancia / 0.38) * 0.15 +
          (i % 3) * 0.018,
        z,
      )
      objeto.rotation.set(
        (sortear() - 0.5) * receita.inclinacao,
        sortear() * Math.PI * 2,
        (sortear() - 0.5) * receita.inclinacao,
      )
      objeto.scale.setScalar(1.1 + sortear() * 0.25)
      objeto.updateMatrix()
      return objeto.matrix.clone()
    })
  }, [receita, fatia, temBase])

  return (
    <group>
      {receita.camadas.map((camada, i) => (
        // a chave pela forma recria a malha quando o modelo chega
        <CamadaRepetida key={`${i}-${camada.forma.uuid}`} camada={camada} pecas={pecas} />
      ))}
    </group>
  )
}
