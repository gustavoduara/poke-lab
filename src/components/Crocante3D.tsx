import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, InstancedMesh, Object3D, type BufferGeometry, type Matrix4 } from 'three'
import { crocante, type Crocante, type TipoCrocante } from '../comida/crocantes'
import { materialDe } from '../comida/superficies'
import { useNivel } from '../qualidade'
import { criarSorteio, pontoNoRecipiente } from './terreno'
import type { Relevo } from './relevo'
import { useQueda } from './animacao'

export type { TipoCrocante }

type Parte = { forma: BufferGeometry; estilo: Crocante; matrizes: Matrix4[]; primeira: number }

// Os pedacinhos de uma das formas do crocante.
export function Pitada({ forma, estilo, matrizes, primeira }: Parte) {
  const ref = useRef<InstancedMesh>(null)
  const leve = useNivel() === 'leve'
  useLayoutEffect(() => {
    const malha = ref.current
    if (!malha) return
    matrizes.forEach((_, i) => malha.setColorAt(i, new Color(estilo.cores[(i * 5 + primeira) % estilo.cores.length])))
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true
  }, [matrizes, estilo, primeira])
  useQueda(ref, matrizes, { espalhamento: 0.8 })
  return (
    <instancedMesh
      ref={ref}
      args={[forma, materialDe(estilo.superficie, leve), matrizes.length]}
      dispose={null}
      frustumCulled={false}
      castShadow
      receiveShadow
    />
  )
}

type Props = { tipo: TipoCrocante; ordem: number; relevo: Relevo }

// Os crocantes são salpicados por cima de tudo e pousam onde caem.
export default function Crocante3D({ tipo, ordem, relevo }: Props) {
  const estilo = crocante(tipo)
  const leve = useNivel() === 'leve'
  const quantidade = Math.round(estilo.quantidade * (leve ? 0.6 : 1))

  const partes = useMemo(() => {
    const sortear = criarSorteio(7001 + ordem * 3571)
    const objeto = new Object3D()
    const itens = Array.from({ length: quantidade }, () => {
      const raio = Math.sqrt(sortear()) * 1.3
      const angulo = sortear() * Math.PI * 2
      const [x, z] = pontoNoRecipiente(raio, angulo)
      objeto.position.set(x, relevo.topo(x, z) + 0.012 + ordem * 0.006, z)
      objeto.rotation.set((sortear() - 0.5) * estilo.tomba, sortear() * Math.PI * 2, (sortear() - 0.5) * estilo.tomba)
      objeto.scale.setScalar(0.85 + sortear() * 0.35)
      objeto.updateMatrix()
      return objeto.matrix.clone()
    })
    return estilo.formas.map((forma, n) => ({
      forma,
      matrizes: itens.filter((_, i) => i % estilo.formas.length === n),
    }))
  }, [ordem, relevo, quantidade, estilo])

  return (
    <>
      {partes.map(({ forma, matrizes }, n) => (
        <Pitada key={n} forma={forma} matrizes={matrizes} estilo={estilo} primeira={n} />
      ))}
    </>
  )
}
