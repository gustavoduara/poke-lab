import { lazy, Suspense } from 'react'
import { useMontagem } from './useMontagem'
import Miniatura from './Miniatura'
import Protegido3D from './Protegido3D'
import { pokesProntos } from '../data/prontos'
import { useNivel, useParado } from '../qualidade'

const Bowl3D = lazy(() => import('./Bowl3D'))

const nada = () => {}

function BowlQueSeMonta() {
  const { parcial } = useMontagem(pokesProntos[1].selecao, 650, 900)

  return (
    <div className="bowl apresentacao" role="img" aria-label="Um poke sendo montado em 3D">
      <Protegido3D reserva={<Miniatura selecao={pokesProntos[1].selecao} />}>
        <Suspense fallback={<p>Preparando o bowl...</p>}>
          <Bowl3D pedido={parcial} separado={false} fechado={false} aoClicar={nada} />
        </Suspense>
      </Protegido3D>
    </div>
  )
}

// O poke da abertura do site. Em aparelho fraco vira um desenho, e o 3D nem é baixado
// antes de a pessoa abrir o montador.
export default function BowlApresentacao() {
  const leve = useNivel() === 'leve'
  const parado = useParado()
  if (leve || parado) {
    return (
      <div className="bowl apresentacao desenho" role="img" aria-label="Desenho de um poke">
        <Miniatura selecao={pokesProntos[1].selecao} />
      </div>
    )
  }
  return <BowlQueSeMonta />
}
