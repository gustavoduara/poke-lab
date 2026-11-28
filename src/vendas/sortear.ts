import { disponivel, etapas, limites } from '../data/cardapio'
import type { Selecao } from '../data/pedido'

// Monta um poke ao acaso respeitando as regras da loja.
// O tamanho escolhido pela pessoa é mantido: o sorteio nunca troca para um maior.
export function sortearPoke(atual: Selecao, acaso: () => number = Math.random): Selecao {
  const inteiro = (de: number, ate: number) => de + Math.floor(acaso() * (ate - de + 1))
  let sorteado: Selecao = {}

  for (const etapa of etapas) {
    if (etapa.camada === 'nenhuma') {
      sorteado = { ...sorteado, [etapa.id]: atual[etapa.id] ?? [etapa.opcoes[0].id] }
      continue
    }
    const { minimo, maximo } = limites(etapa, sorteado)
    // Complementos vêm completos; nas outras etapas, pelo menos uma escolha.
    const quantos =
      etapa.camada === 'complemento' ? maximo : inteiro(Math.max(1, minimo), Math.max(1, maximo))
    const restantes = etapa.opcoes.filter((opcao) => disponivel(etapa, opcao.id, sorteado))
    const escolhidos: string[] = []
    while (escolhidos.length < quantos && restantes.length) {
      escolhidos.push(restantes.splice(inteiro(0, restantes.length - 1), 1)[0].id)
    }
    sorteado = { ...sorteado, [etapa.id]: escolhidos }
  }

  return sorteado
}
