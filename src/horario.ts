import { useEffect, useState } from 'react'

// Horário publicado pela loja: terça a domingo, das 18h às 22h30. Segunda não abre.
// Feriados e folgas não são considerados.
const ABRE = 18 * 60
const FECHA = 22 * 60 + 30
const FECHADO_NA = 'Mon'

const DIAS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// Vale o horário de Lages, mesmo que o aparelho esteja em outro fuso.
const relogio = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function situacaoDaLoja(agora: Date) {
  const partes = relogio.formatToParts(agora)
  const valor = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value ?? ''
  const dia = valor('weekday')
  const minutos = Number(valor('hour')) * 60 + Number(valor('minute'))
  const abreHoje = dia !== FECHADO_NA

  if (abreHoje && minutos >= ABRE && minutos < FECHA) {
    return { aberta: true, texto: 'Aberto agora · fecha às 22h30' }
  }
  if (abreHoje && minutos < ABRE) {
    return { aberta: false, texto: 'Fechado agora · abre hoje às 18h' }
  }
  const amanha = DIAS[(DIAS.indexOf(dia) + 1) % 7]
  const quando = amanha === FECHADO_NA ? 'terça' : 'amanhã'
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
