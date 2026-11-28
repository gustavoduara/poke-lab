import { Link } from 'react-router'
import { moeda } from '../data/moeda'
import { nomeDoItem, precoDoItem, totalDoCarrinho } from '../data/pedido'
import { useCarrinho } from '../estado/carrinho'
import { loja } from '../loja'

// Resumo do pedido ao lado do cardápio, em telas largas.
export default function Sacola() {
  const { itens, recebimento, remover } = useCarrinho()
  const subtotal = totalDoCarrinho(itens)
  const cobraTaxa = recebimento === 'entrega' && itens.length > 0
  const taxa = cobraTaxa ? (loja.taxaEntrega ?? 0) : 0

  return (
    <aside className="sacola" aria-label="Sua sacola">
      <h2>Sua sacola</h2>
      {itens.length === 0 ? (
        <p className="sacola-vazia">Sacola vazia</p>
      ) : (
        <ul>
          {itens.map((item) => (
            <li key={item.id}>
              <span>
                {item.quantidade}x {nomeDoItem(item)}
              </span>
              <b>{moeda(precoDoItem(item) * item.quantidade)}</b>
              <button type="button" className="remover" onClick={() => remover(item.id)}>
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="linha">
        Subtotal <span>{moeda(subtotal)}</span>
      </p>
      <p className="linha">
        Taxa de entrega{' '}
        <span>{cobraTaxa && loja.taxaEntrega === null ? 'a confirmar' : moeda(taxa)}</span>
      </p>
      <p className="linha subtotal">
        Total <strong>{moeda(subtotal + taxa)}</strong>
      </p>
      {itens.length > 0 && (
        <Link to="/carrinho" className="botao">
          Ver sacola e finalizar
        </Link>
      )}
    </aside>
  )
}
