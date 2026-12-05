import { useCallback, useRef } from 'react'
import { CapsuleGeometry, CylinderGeometry, Group, MathUtils } from 'three'
import { useAnimacao } from './animacao'
import { recipiente } from './recipiente'

// Vareta afinando para a ponta, deitada ao longo do eixo x (ponta no lado negativo).
const vareta = new CylinderGeometry(0.017, 0.032, 2.3, 12).rotateZ(Math.PI / 2)
// Descanso de cerâmica onde as pontas se apoiam.
const descanso = new CapsuleGeometry(0.06, 0.26, 6, 14).rotateX(Math.PI / 2)

const DURACAO = 1.2

// Quando o poke fica pronto, os hashis pousam na mesa, ao lado da tigela.
export default function Hashi3D() {
  const grupo = useRef<Group>(null)
  const pousar = useCallback((tempo: number) => {
    const g = grupo.current
    if (!g) return
    const p = Math.min(1, tempo / DURACAO)
    const queda = p < 0.75 ? 1 - (p / 0.75) ** 2 : 0
    const quique = p >= 0.75 ? Math.sin(((p - 0.75) / 0.25) * Math.PI) * 0.05 : 0
    g.position.y = recipiente.chao + queda * 2.4 + quique
    g.rotation.y = 0.62 + queda * 1.1
    g.rotation.z = MathUtils.lerp(0, 0.5, queda)
  }, [])
  useAnimacao(DURACAO, pousar)

  const chao = recipiente.chao
  return (
    <group ref={grupo} position={[1.95, chao, 1.75]} rotation-y={0.62}>
      <mesh geometry={descanso} position={[-0.85, 0.06, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#efe5d2" roughness={0.3} clearcoat={0.6} />
      </mesh>
      {[-0.07, 0.07].map((z) => (
        <mesh
          key={z}
          geometry={vareta}
          position={[0.1, 0.092, z]}
          // a ponta descansa no apoio e o cabo encosta na mesa
          rotation-z={-0.042}
          castShadow
        >
          <meshStandardMaterial color="#d8ad74" roughness={0.55} />
        </mesh>
      ))}
    </group>
  )
}
