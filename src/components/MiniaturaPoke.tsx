import Miniatura from './Miniatura'
import { fotoDe } from '../fotos'
import type { PokePronto } from '../data/prontos'

type Props = { poke: PokePronto; logo?: boolean }

// Poke da casa: a foto tirada do próprio 3D, pronto na caixa sobre a mesa azul.
// Sem foto, fica o desenho. "logo" é para o que aparece assim que a página abre.
export default function MiniaturaPoke({ poke, logo = false }: Props) {
  const foto = fotoDe('pokes', poke.id)
  if (!foto) return <Miniatura selecao={poke.selecao} />
  return (
    <img
      className="miniatura foto-3d"
      src={foto}
      alt=""
      width={400}
      height={400}
      loading={logo ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
