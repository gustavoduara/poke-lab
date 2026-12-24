import { useCallback, useMemo, useRef, type Ref } from 'react'
import { InstancedMesh, MathUtils, Matrix4, type BufferGeometry, type Material, type MeshStandardMaterial } from 'three'
import { pecaDeSushi, VERSOES } from '../comida/sushi'
import { materialDe } from '../comida/superficies'
import { useAnimacao } from '../components/animacao'
import { useNivel } from '../qualidade'
import type { TipoPeca } from '../data/sushi'
import { texturaTostado } from './tostado'

type PropsPeca = {
  tipo: TipoPeca
  semente: number
  // Camada de marcas do maçarico, controlada de fora pela animação.
  tostado?: Ref<MeshStandardMaterial>
}

// Uma peça sozinha (usada quando o maçarico precisa dourar cada uma na sua vez).
export default function Peca({ tipo, semente, tostado }: PropsPeca) {
  const leve = useNivel() === 'leve'
  const peca = pecaDeSushi(tipo, semente, leve)
  return (
    <>
      {peca.partes.map(({ superficie, forma }) => (
        <mesh key={superficie} geometry={forma} material={materialDe(superficie, leve)} castShadow receiveShadow dispose={null} />
      ))}
      {peca.tostado && (
        <mesh geometry={peca.tostado} renderOrder={2}>
          <meshStandardMaterial
            ref={tostado}
            map={texturaTostado}
            transparent
            opacity={0}
            roughness={0.28}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-4}
          />
        </mesh>
      )}
    </>
  )
}

export const DURACAO_DA_QUEDA = 0.55

// Quanto a peça ainda está acima do lugar: cai acelerando e quica de leve.
export function alturaDaPeca(tempo: number, ordem: number, intervalo: number) {
  const p = MathUtils.clamp((tempo - ordem * intervalo) / DURACAO_DA_QUEDA, 0, 1)
  if (p <= 0) return null
  return p < 0.78 ? 2.4 * (1 - (p / 0.78) ** 2) : 0.06 * Math.sin(((p - 0.78) / 0.22) * Math.PI)
}

export type PecaNoLugar = { tipo: TipoPeca; semente: number; ordem: number; matriz: Matrix4 }

const ESCONDIDA = new Matrix4().makeScale(0, 0, 0)

function Copias({ forma, material, lugares, intervalo }: { forma: BufferGeometry; material: Material; lugares: PecaNoLugar[]; intervalo: number }) {
  const ref = useRef<InstancedMesh>(null)
  const desenhar = useCallback(
    (tempo: number) => {
      const malha = ref.current
      if (!malha) return
      const matriz = new Matrix4()
      lugares.forEach(({ matriz: final, ordem }, i) => {
        const alto = alturaDaPeca(tempo, ordem, intervalo)
        if (alto === null) return malha.setMatrixAt(i, ESCONDIDA)
        matriz.copy(final)
        matriz.elements[13] += alto
        malha.setMatrixAt(i, matriz)
      })
      malha.instanceMatrix.needsUpdate = true
    },
    [lugares, intervalo],
  )
  useAnimacao(Math.max(...lugares.map((l) => l.ordem)) * intervalo + DURACAO_DA_QUEDA, desenhar)
  return (
    <instancedMesh ref={ref} args={[forma, material, lugares.length]} castShadow receiveShadow frustumCulled={false} dispose={null} />
  )
}

const MUITAS = 24

// Todas as peças que não vão ao maçarico: as iguais são desenhadas de uma vez só.
export function PecasRepetidas({ pecas, intervalo }: { pecas: PecaNoLugar[]; intervalo: number }) {
  const leve = useNivel() === 'leve'
  // com muitas peças elas aparecem pequenas: a forma simples basta
  const simples = leve || pecas.length > MUITAS
  const grupos = useMemo(() => {
    const porTipo = new Map<string, PecaNoLugar[]>()
    for (const peca of pecas) {
      const chave = `${peca.tipo}|${peca.ordem % VERSOES}`
      porTipo.set(chave, [...(porTipo.get(chave) ?? []), peca])
    }
    return [...porTipo]
  }, [pecas])
  return (
    <>
      {grupos.map(([chave, lugares]) =>
        pecaDeSushi(lugares[0].tipo, lugares[0].ordem, simples).partes.map(({ superficie, forma }) => (
          <Copias key={`${chave}|${superficie}|${lugares.length}`} forma={forma} material={materialDe(superficie, leve)} lugares={lugares} intervalo={intervalo} />
        )),
      )}
    </>
  )
}
