import { itemValido, type ItemCarrinho } from '../data/pedido'
import { loja } from '../loja'

// Só os itens ficam guardados, neste aparelho. Nome, telefone e endereço não.
const CHAVE = `${loja.id}:ultimo-pedido`

export function guardarUltimoPedido(itens: ItemCarrinho[]) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(itens))
  } catch {
    // armazenamento indisponível
  }
}

// Itens que saíram do cardápio são descartados, e o preço é sempre o de hoje.
export function lerUltimoPedido(): ItemCarrinho[] {
  try {
    const salvo: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    return Array.isArray(salvo) ? salvo.filter(itemValido) : []
  } catch {
    return []
  }
}

export function esquecerUltimoPedido() {
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    // armazenamento indisponível
  }
}
