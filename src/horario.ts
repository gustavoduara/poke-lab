import { useEffect, useState } from 'react'

// Horário da loja, igual todos os dias. Feriados e folgas não são considerados.
const ABRE = 18 * 60
const FECHA = 23 * 60 + 30

// Vale o horário de Lages, mesmo que o aparelho esteja em outro fuso.
const relogio = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function situacaoDaLoja(agora: Date) {
  const partes = relogio.formatToParts(agora)
  const valor = (tipo: string) => Number(partes.find((parte) => parte.type === tipo)?.value ?? 0)
  const minutos = valor('hour') * 60 + valor('minute')

  if (minutos >= ABRE && minutos < FECHA) {
    return { aberta: true, texto: 'Aberto agora · fecha às 23h30' }
  }
  const quando = minutos < ABRE ? 'hoje' : 'amanhã'
  return { aberta: false, texto: `Fechado agora · abre ${quando} às 18h` }
}

// Confere de novo a cada meio minuto, para mudar sem recarregar a página.
export function useSituacaoDaLoja() {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const relogioDaTela = setInterval(() => setAgora(new Date()), 30_000)
    return () => clearInterval(relogioDaTela)
  }, [])
  return situacaoDaLoja(agora)
}
