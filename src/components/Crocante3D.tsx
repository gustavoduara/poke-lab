import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  IcosahedronGeometry,
  InstancedMesh,
  Object3D,
  SphereGeometry,
  TorusGeometry,
} from 'three'
import { criarSorteio, pontoNoRecipiente } from './terreno'
import type { Relevo } from './relevo'
import { useQueda } from './animacao'

export type TipoCrocante = keyof typeof estilosDosCrocantes

export const estilosDosCrocantes = {
  gergelim: {
    forma: new SphereGeometry(1, 8, 6),
    cores: ['#f2e2b6', '#e8d6a8', '#d9bf85', '#3a2e22'],
    escala: [0.042, 0.018, 0.027],
    quantidade: 170,
    aspereza: 0.5,
  },
  nori: {
    forma: new BoxGeometry(1, 1, 1),
    cores: ['#1f3d2b', '#152e20', '#2a4d36'],
    escala: [0.2, 0.012, 0.035],
    quantidade: 75,
    aspereza: 0.4,
  },
  couve: {
    // Poucas faces dão o aspecto irregular e quebradiço.
    forma: new IcosahedronGeometry(1, 0),
    cores: ['#2f5d34', '#3f7a3a', '#244a29'],
    escala: [0.1, 0.035, 0.075],
    quantidade: 55,
    aspereza: 0.85,
  },
  cebolinha: {
    // rodelinhas finas, mais largas do que altas
    forma: new TorusGeometry(1, 0.26, 6, 14).rotateX(Math.PI / 2),
    cores: ['#4f9a34', '#6fb546', '#3d8428', '#8cc85a'],
    escala: [0.045, 0.032, 0.045],
    quantidade: 75,
    aspereza: 0.5,
  },
  algaPicada: {
    forma: new BoxGeometry(1, 1, 1),
    cores: ['#14301f', '#1f4a30', '#0f2618'],
    escala: [0.09, 0.012, 0.07],
    quantidade: 90,
    aspereza: 0.35,
  },
  alhoPoro: {
    forma: new BoxGeometry(1, 1, 1),
    cores: ['#d9c26a', '#c4a94e', '#ecd98e', '#a8923c'],
    escala: [0.22, 0.012, 0.018],
    quantidade: 130,
    aspereza: 0.7,
  },
  batataCrispy: {
    forma: new BoxGeometry(1, 1, 1),
    cores: ['#d9682a', '#c4581e', '#ec8438'],
    escala: [0.24, 0.018, 0.022],
    quantidade: 110,
    aspereza: 0.7,
  },
  cebolaCrispy: {
    forma: new IcosahedronGeometry(1, 0),
    cores: ['#c8832e', '#a8661c', '#e0a04a'],
    escala: [0.08, 0.035, 0.05],
    quantidade: 80,
    aspereza: 0.75,
  },
  coco: {
    forma: new BoxGeometry(1, 1, 1),
    cores: ['#fdf8ec', '#f2e8d0', '#e8d4ac'],
    escala: [0.12, 0.014, 0.045],
    quantidade: 95,
    aspereza: 0.6,
  },
  chipsAipim: {
    forma: new CylinderGeometry(1, 1, 1, 14),
    cores: ['#f0d68a', '#e4c470', '#f7e2a2'],
    escala: [0.2, 0.016, 0.15],
    quantidade: 24,
    aspereza: 0.65,
  },
  chipsDoce: {
    forma: new CylinderGeometry(1, 1, 1, 14),
    cores: ['#e0882a', '#c9721c', '#f09c3c', '#7a3a5e'],
    escala: [0.2, 0.016, 0.16],
    quantidade: 24,
    aspereza: 0.65,
  },
  chipsSalsa: {
    forma: new CylinderGeometry(1, 1, 1, 14),
    cores: ['#f2b93a', '#e4a52a', '#f8cc5c'],
    escala: [0.19, 0.016, 0.15],
    quantidade: 24,
    aspereza: 0.65,
  },
}

type Props = { tipo: TipoCrocante; ordem: number; relevo: Relevo }

// Os crocantes são salpicados por cima de tudo e pousam onde caem.
export default function Crocante3D({ tipo, ordem, relevo }: Props) {
  const ref = useRef<InstancedMesh>(null)
  const { forma, cores, escala, quantidade, aspereza } = estilosDosCrocantes[tipo]

  const itens = useMemo(() => {
    const sortear = criarSorteio(7001 + ordem * 3571)
    return Array.from({ length: quantidade }, (_, i) => {
      const raio = Math.sqrt(sortear()) * 1.28
      const angulo = sortear() * Math.PI * 2
      const [x, z] = pontoNoRecipiente(raio, angulo)
      const objeto = new Object3D()
      objeto.position.set(x, relevo.topo(x, z) + escala[1] * 0.7 + sortear() * 0.012 + ordem * 0.006, z)
      objeto.rotation.set(
        (sortear() - 0.5) * 0.8,
        sortear() * Math.PI * 2,
        (sortear() - 0.5) * 0.8,
      )
      objeto.scale.set(escala[0], escala[1], escala[2])
      objeto.updateMatrix()
      return { matriz: objeto.matrix.clone(), cor: new Color(cores[i % cores.length]) }
    })
  }, [ordem, relevo, quantidade, cores, escala])

  useLayoutEffect(() => {
    const malha = ref.current
    if (!malha) return
    itens.forEach((item, i) => malha.setColorAt(i, item.cor))
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true
  }, [itens])

  const matrizes = useMemo(() => itens.map((item) => item.matriz), [itens])
  useQueda(ref, matrizes, { espalhamento: 0.8 })

  return (
    <instancedMesh
      ref={ref}
      args={[forma, undefined, quantidade]}
      dispose={null}
      frustumCulled={false}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial roughness={aspereza} side={DoubleSide} />
    </instancedMesh>
  )
}
