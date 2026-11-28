import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  MAXIMO_DA_OBSERVACAO,
  MAXIMO_POR_ITEM,
  itemValido,
  type ItemCarrinho,
  type PedidoConfirmado,
  type Recebimento,
  type Selecao,
} from '../data/pedido'
import { CarrinhoContext } from './carrinho'
import { novoId } from './novoId'
import { guardarUltimoPedido } from '../vendas/ultimoPedido'
import { semExtras, type Extras } from '../data/adicionais'
import { loja } from '../loja'

// Cada loja guarda o próprio carrinho.
const CHAVE = `${loja.id}:carrinho`

// O carrinho fica salvo no navegador. Se isso não for possível, o site funciona sem salvar.
function carregar(): ItemCarrinho[] {
  try {
    const salvo: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    return Array.isArray(salvo) ? salvo.filter(itemValido) : []
  } catch {
    return []
  }
}

export default function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [selecao, setSelecao] = useState<Selecao>({ tamanho: ['tradicional'] })
  const [itens, setItens] = useState<ItemCarrinho[]>(carregar)
  const [extras, setExtras] = useState<Extras>(semExtras)
  const [recebimento, setRecebimento] = useState<Recebimento>('entrega')
  const [confirmado, setConfirmado] = useState<PedidoConfirmado | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens))
    } catch {
      // armazenamento indisponível
    }
  }, [itens])

  const adicionar = useCallback((nova: Selecao, pronto?: string, extrasDoItem?: Extras) => {
    const item = { id: novoId(), selecao: nova, pronto, extras: extrasDoItem, quantidade: 1 }
    setItens((atual) => [...atual, item])
    setConfirmado(null)
  }, [])

  // O mesmo item do cardápio pedido de novo só aumenta a quantidade.
  const adicionarProduto = useCallback((produtoId: string) => {
    setItens((atual) => {
      // Um item com observação não é somado a outro sem ela.
      const existente = atual.find((item) => item.produto === produtoId && !item.observacao)
      if (!existente) {
        return [...atual, { id: novoId(), selecao: {}, produto: produtoId, quantidade: 1 }]
      }
      return atual.map((item) =>
        item === existente
          ? { ...item, quantidade: Math.min(MAXIMO_POR_ITEM, item.quantidade + 1) }
          : item,
      )
    })
    setConfirmado(null)
  }, [])

  const mudarQuantidade = useCallback((id: string, quantidade: number) => {
    const limitada = Math.min(MAXIMO_POR_ITEM, Math.max(1, quantidade))
    setItens((atual) =>
      atual.map((item) => (item.id === id ? { ...item, quantidade: limitada } : item)),
    )
  }, [])

  const remover = useCallback((id: string) => {
    setItens((atual) => atual.filter((item) => item.id !== id))
  }, [])

  const mudarObservacao = useCallback((id: string, texto: string) => {
    const observacao = texto.slice(0, MAXIMO_DA_OBSERVACAO) || undefined
    setItens((atual) => atual.map((item) => (item.id === id ? { ...item, observacao } : item)))
  }, [])

  const repetir = useCallback((anteriores: ItemCarrinho[]) => {
    setItens((atual) => [...atual, ...anteriores.map((item) => ({ ...item, id: novoId() }))])
    setConfirmado(null)
  }, [])

  const concluir = useCallback((pedido: PedidoConfirmado) => {
    guardarUltimoPedido(pedido.itens)
    setConfirmado(pedido)
    setItens([])
  }, [])

  return (
    <CarrinhoContext.Provider
      value={{
        selecao,
        setSelecao,
        itens,
        recebimento,
        setRecebimento,
        adicionar,
        extras,
        setExtras,
        adicionarProduto,
        mudarQuantidade,
        remover,
        confirmado,
        concluir,
        mudarObservacao,
        repetir,
      }}
    >
      {children}
    </CarrinhoContext.Provider>
  )
}
