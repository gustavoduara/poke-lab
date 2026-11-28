import { moeda } from '../data/moeda'
import MiniaturaOniguiri from './MiniaturaOniguiri'
import type { Oniguiri } from './VitrineOniguiri'

type Props = { produto: Oniguiri; aoAbrir: () => void }

export default function CartaoOniguiri({ produto, aoAbrir }: Props) {
  return (
    <button type="button" className="produto" onClick={aoAbrir}>
      <span className="produto-corpo">
        <span className="produto-texto">
          <strong>{produto.nome}</strong>
          <span className="produto-descricao">{produto.descricao}</span>
          <span className="produto-preco">
            <b>{moeda(produto.preco)}</b> · ver em 3D
          </span>
        </span>
        <span className="produto-foto foto-sushi">
          <MiniaturaOniguiri sabor={produto.oniguiri} />
        </span>
      </span>
    </button>
  )
}
