import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { ItemCarrinho, PedidoConfirmado, Recebimento, Selecao } from '../data/pedido'
import type { Extras } from '../data/adicionais'

export type Estado = {
  // O poke que está sendo montado, mantido ao trocar de página.
  selecao: Selecao
  setSelecao: Dispatch<SetStateAction<Selecao>>
  itens: ItemCarrinho[]
  recebimento: Recebimento
  setRecebimento: (valor: Recebimento) => void
  adicionar: (selecao: Selecao, pronto?: string, extras?: Extras) => void
  // Adicionais do poke que está sendo montado.
  extras: Extras
  setExtras: (extras: Extras) => void
  adicionarProduto: (produtoId: string) => void
  mudarQuantidade: (id: string, quantidade: number) => void
  remover: (id: string) => void
  mudarObservacao: (id: string, texto: string) => void
  // Coloca na sacola uma cópia dos itens de um pedido anterior.
  repetir: (itens: ItemCarrinho[]) => void
  // Último pedido finalizado. Fica só na memória, até recarregar a página.
  confirmado: PedidoConfirmado | null
  concluir: (pedido: PedidoConfirmado) => void
}

export const CarrinhoContext = createContext<Estado | null>(null)

export function useCarrinho() {
  const estado = useContext(CarrinhoContext)
  if (!estado) throw new Error('useCarrinho precisa estar dentro do CarrinhoProvider')
  return estado
}
