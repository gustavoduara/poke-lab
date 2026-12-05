import { lazy, Suspense } from 'react'
import { useMontagem } from './useMontagem'
import Miniatura from './Miniatura'
import MiniaturaPoke from './MiniaturaPoke'
import Protegido3D from './Protegido3D'
import { pokesProntos } from '../data/prontos'
import type { Selecao } from '../data/pedido'
import { useNivel, useParado } from '../qualidade'

const Bowl3D = lazy(() => import('./Bowl3D'))

const nada = () => {}

type Props = { selecao?: Selecao }

// Sem o 3D: se for um poke da casa, a foto dele na caixa; senão, o desenho.
function Reserva({ selecao }: { selecao: Selecao }) {
  const poke = pokesProntos.find((item) => item.selecao === selecao)
  return poke ? <MiniaturaPoke poke={poke} logo /> : <Miniatura selecao={selecao} />
}

function BowlQueSeMonta({ selecao }: { selecao: Selecao }) {
  const { parcial } = useMontagem(selecao, 650, 900)

  return (
    <div className="bowl apresentacao" role="img" aria-label="Um poke sendo montado em 3D">
      <Protegido3D reserva={<Reserva selecao={selecao} />}>
        <Suspense fallback={<p>Preparando o bowl...</p>}>
          <Bowl3D pedido={parcial} separado={false} fechado={false} aoClicar={nada} />
        </Suspense>
      </Protegido3D>
    </div>
  )
}

// O poke da abertura do site. Em aparelho fraco vira uma foto (ou um desenho), e o 3D
// nem é baixado antes de a pessoa abrir o montador.
export default function BowlApresentacao({ selecao = pokesProntos[1].selecao }: Props) {
  const leve = useNivel() === 'leve'
  const parado = useParado()
  if (leve || parado) {
    return (
      <div className="bowl apresentacao desenho" role="img" aria-label="Um poke pronto">
        <Reserva selecao={selecao} />
      </div>
    )
  }
  return <BowlQueSeMonta selecao={selecao} />
}
