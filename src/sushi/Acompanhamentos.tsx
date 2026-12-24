import { useMemo } from 'react'
import { gengibre, wasabi } from '../comida/sushi'
import { materialDe } from '../comida/superficies'
import { useNivel } from '../qualidade'

type Lugar = [number, number, number]

// O montinho de wasabi e o gengibre em conserva.
export default function Acompanhamentos({ wasabi: verde, gengibre: rosa, escala = 1 }: { wasabi: Lugar; gengibre: Lugar; escala?: number }) {
  const leve = useNivel() === 'leve'
  const [formaVerde, formaRosa] = useMemo(() => [wasabi(), gengibre()], [])
  return (
    <>
      <mesh geometry={formaVerde} material={materialDe('seca', leve)} position={verde} scale={escala} castShadow receiveShadow dispose={null} />
      <mesh geometry={formaRosa} material={materialDe('folha', leve)} position={rosa} scale={escala} castShadow receiveShadow dispose={null} />
    </>
  )
}
