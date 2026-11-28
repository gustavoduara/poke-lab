import { useState } from 'react'
import { MAXIMO_DA_OBSERVACAO, type ItemCarrinho } from '../data/pedido'
import { useCarrinho } from '../estado/carrinho'

type Props = { item: ItemCarrinho; numero: number }

// Recado de um item para a cozinha. Fica recolhido até a pessoa querer escrever.
export default function Observacao({ item, numero }: Props) {
  const { mudarObservacao } = useCarrinho()
  const [aberta, setAberta] = useState(Boolean(item.observacao))

  if (!aberta) {
    return (
      <button type="button" className="remover" onClick={() => setAberta(true)}>
        Adicionar observação
      </button>
    )
  }

  return (
    <label className="observacao">
      Observação do item {numero}
      <input
        autoFocus={!item.observacao}
        maxLength={MAXIMO_DA_OBSERVACAO}
        placeholder="Ex.: sem cebola, molho separado"
        value={item.observacao ?? ''}
        onChange={(evento) => mudarObservacao(item.id, evento.target.value)}
      />
    </label>
  )
}
