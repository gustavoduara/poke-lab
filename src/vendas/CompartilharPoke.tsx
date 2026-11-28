import { useState } from 'react'
import type { Selecao } from '../data/pedido'
import { loja } from '../loja'
import { enderecoDoPoke } from './link'

type Props = { selecao: Selecao; liberado: boolean }

export default function CompartilharPoke({ selecao, liberado }: Props) {
  // Guarda o endereço junto com o aviso: se o poke mudar, o aviso some.
  const [feito, setFeito] = useState<{ endereco: string; copiado: boolean } | null>(null)
  if (!liberado) return null
  const endereco = enderecoDoPoke(selecao)
  const atual = feito?.endereco === endereco ? feito : null

  async function compartilhar() {
    // No celular abre as opções do aparelho; no computador, copia o endereço.
    if (navigator.share) {
      try {
        await navigator.share({ title: `Meu poke na ${loja.nome}`, url: endereco })
        return
      } catch (erro) {
        if ((erro as Error).name === 'AbortError') return // a pessoa desistiu
      }
    }
    try {
      await navigator.clipboard.writeText(endereco)
      setFeito({ endereco, copiado: true })
    } catch {
      // Sem permissão para copiar: o endereço aparece para copiar à mão.
      setFeito({ endereco, copiado: false })
    }
  }

  return (
    <div className="compartilhar">
      <button type="button" className="remover" onClick={compartilhar}>
        Compartilhar este poke
      </button>
      <p className="dica" role="status">
        {atual && (atual.copiado ? 'Link copiado!' : 'Copie o link abaixo.')}
      </p>
      {atual && !atual.copiado && (
        <input
          readOnly
          aria-label="Link do poke"
          value={endereco}
          onFocus={(evento) => evento.target.select()}
        />
      )}
    </div>
  )
}
