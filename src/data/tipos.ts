// Formato do cardápio, igual para qualquer loja.

export type Ingrediente = {
  id: string // também escolhe o desenho em 3D
  nome: string
  cor: string
  preco: number
  curto?: string // nome curto para o rótulo da bisnaga
  consistencia?: 'fino' | 'grosso' | 'cremoso' // só para molhos
}

// Em que altura do pote a escolha aparece.
export type Camada = 'base' | 'proteina' | 'complemento' | 'molho' | 'crocante' | 'nenhuma'

export type Etapa = {
  id: string
  titulo: string
  camada: Camada
  minimo: number
  maximo: number
  opcoes: Ingrediente[]
}
