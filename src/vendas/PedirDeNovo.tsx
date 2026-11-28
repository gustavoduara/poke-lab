import { useState } from 'react'
import { useNavigate } from 'react-router'
import { moeda } from '../data/moeda'
import { nomeDoItem, totalDoCarrinho } from '../data/pedido'
import { useCarrinho } from '../estado/carrinho'
import { carregar } from '../carregamento/carregar'
import { esquecerUltimoPedido, lerUltimoPedido } from './ultimoPedido'

export default function PedirDeNovo() {
  const [ultimo, setUltimo] = useState(lerUltimoPedido)
  const { repetir } = useCarrinho()
  const navegar = useNavigate()
  if (ultimo.length === 0) return null

  return (
    <section className="pedir-de-novo" aria-labelledby="titulo-de-novo">
      <div>
        <h2 id="titulo-de-novo">Seu último pedido</h2>
        <p>{ultimo.map((item) => `${item.quantidade}x ${nomeDoItem(item)}`).join(', ')}</p>
        <p>
          Hoje fica em <b>{moeda(totalDoCarrinho(ultimo))}</b>, sem a taxa de entrega.
        </p>
      </div>
      <div className="pedir-de-novo-acoes">
        <button
          type="button"
          className="botao"
          onClick={() =>
            carregar('Colocando na sacola...', {
              duracao: 800,
              aoTerminar: () => {
                repetir(ultimo)
                navegar('/carrinho', { state: { semTela: true } })
              },
            })
          }
        >
          Pedir de novo
        </button>
        <button
          type="button"
          className="remover"
          onClick={() => {
            esquecerUltimoPedido()
            setUltimo([])
          }}
        >
          Esquecer
        </button>
      </div>
    </section>
  )
}
