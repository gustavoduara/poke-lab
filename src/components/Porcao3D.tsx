import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, InstancedMesh, Matrix4, MeshPhysicalMaterial, Quaternion, Vector3, type Texture } from 'three'
import { pecasDaCamada, type Camada, type Receita } from './receitas'
import { useQueda } from './animacao'
import { useNivel } from '../qualidade'
import { materialDe, temperar } from '../comida/superficies'

type Props = { receita: Receita; pecas: Matrix4[] }

const materiaisDeModelo = new Map<string, MeshPhysicalMaterial>()

// Os modelos prontos trazem a própria textura.
function materialDoModelo(textura: Texture, leve: boolean) {
  const chave = `${textura.uuid}|${leve}`
  let material = materiaisDeModelo.get(chave)
  if (!material) {
    material = new MeshPhysicalMaterial({ map: textura, roughness: 0.36, clearcoat: leve ? 0 : 0.5, clearcoatRoughness: 0.2 })
    temperar(material, { tinta: false, varia: false, luz: [0.45, 0.24, 0.16] })
    materiaisDeModelo.set(chave, material)
  }
  return material
}

function CamadaRepetida({ camada, pecas: todas }: { camada: Camada; pecas: Matrix4[] }) {
  const ref = useRef<InstancedMesh>(null)
  const leve = useNivel() === 'leve'
  const pecas = useMemo(() => pecasDaCamada(camada, todas), [camada, todas])
  const material = camada.superficie ? materialDe(camada.superficie, leve) : materialDoModelo(camada.textura!, leve)

  const matrizes = useMemo(() => {
    const local = new Matrix4().compose(new Vector3(), new Quaternion(), new Vector3(...camada.escala))
    return pecas.map((peca) => new Matrix4().multiplyMatrices(peca, local))
  }, [camada, pecas])

  useLayoutEffect(() => {
    const malha = ref.current
    if (!malha) return
    pecas.forEach((_, i) => malha.setColorAt(i, new Color(camada.cores[i % camada.cores.length])))
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true
  }, [camada, pecas])

  useQueda(ref, matrizes)

  if (!pecas.length) return null
  return (
    <instancedMesh
      ref={ref}
      args={[camada.forma, material, pecas.length]}
      dispose={null}
      frustumCulled={false}
      castShadow
      receiveShadow
    />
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
