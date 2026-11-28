import { moeda } from '../data/moeda'
import type { Produto } from '../data/catalogo'

type Props = { produto: Produto; aoAdicionar: () => void }

// Item do cardápio sem 3D: um toque no "+" coloca na sacola.
export default function CartaoProduto({ produto, aoAdicionar }: Props) {
  return (
    <div className="item">
      <div>
        <strong>{produto.nome}</strong>
        {produto.descricao && <p>{produto.descricao}</p>}
        <span className="produto-preco">
          {produto.aPartir && 'A partir de '}
          <b>{moeda(produto.preco)}</b>
        </span>
      </div>
      <button type="button" aria-label={`Adicionar ${produto.nome} à sacola`} onClick={aoAdicionar}>
        +
      </button>
    </div>
  )
}
