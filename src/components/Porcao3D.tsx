import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three'
import type { Camada, Receita } from './receitas'
import { useQueda } from './animacao'
import { useNivel } from '../qualidade'

type Props = { receita: Receita; pecas: Matrix4[] }

function CamadaRepetida({ camada, pecas }: { camada: Camada; pecas: Matrix4[] }) {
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

// Uma porção de um ingrediente, com os pedaços já arrumados no seu setor.
export default function Porcao3D({ receita, pecas }: Props) {
  return (
    <group>
      {receita.camadas.map((camada, i) => (
        // a chave pela forma recria a malha quando o modelo chega
        <CamadaRepetida key={`${i}-${camada.forma.uuid}`} camada={camada} pecas={pecas} />
      ))}
    </group>
  )
}
