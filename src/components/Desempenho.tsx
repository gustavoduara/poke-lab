import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { parametro, registrarLentidao, registrarMuitaLentidao, useNivel } from '../qualidade'

// O começo é sempre mais lento. Cada etapa acaba por quadros ou por tempo, o que vier
// primeiro: contando só quadros, um aparelho muito lento demoraria demais para ser notado.
const AQUECIMENTO = { quadros: 30, segundos: 2 }
const AMOSTRA = { quadros: 75, segundos: 3 }
const MINIMO_DE_FPS = 24 // abaixo disto, modo leve
const MINIMO_NO_LEVE = 10 // abaixo disto já no modo leve, sem animação

const completou = (m: { quadros: number; soma: number }, etapa: typeof AMOSTRA) =>
  m.quadros >= etapa.quadros || (m.soma >= etapa.segundos && m.quadros >= 5)

// Se a animação ficar lenta, passa para o modo leve; se continuar, para o prato.
function Monitor() {
  const leve = useNivel() === 'leve'
  const medida = useRef({ aquecido: false, quadros: 0, soma: 0 })
  useFrame((_, delta) => {
    // Intervalos muito grandes são pausas (aba escondida), não lentidão.
    if (delta > 1.5) return
    const atual = medida.current
    atual.quadros += 1
    atual.soma += delta
    if (!completou(atual, atual.aquecido ? AMOSTRA : AQUECIMENTO)) return
    if (atual.aquecido) {
      const fps = atual.quadros / atual.soma
      if (leve && fps < MINIMO_NO_LEVE) registrarMuitaLentidao()
      else if (fps < MINIMO_DE_FPS) registrarLentidao()
    }
    medida.current = { aquecido: true, quadros: 0, soma: 0 }
  })
  return null
}

// Contador opcional para testar em um celular de verdade: acrescente ?fps ao endereço.
function Medidor() {
  const nivel = useNivel()
  const painel = useRef<HTMLDivElement | null>(null)
  const conta = useRef({ quadros: 0, desde: performance.now() })
  const renderizador = useThree((estado) => estado.gl)

  // Um quadro tem várias etapas (sombras, reflexos). Sem zerar sozinho, a conta soma todas.
  useEffect(() => {
    const informacoes = renderizador.info
    informacoes.autoReset = false
    return () => {
      informacoes.autoReset = true
    }
  }, [renderizador])

  useEffect(() => {
    const caixa = document.createElement('div')
    caixa.className = 'medidor-fps'
    caixa.textContent = 'medindo...'
    // dentro de uma janela aberta, o medidor precisa ficar nela para aparecer
    ;(document.querySelector('dialog[open]') ?? document.body).appendChild(caixa)
    painel.current = caixa
    return () => caixa.remove()
  }, [])

  useFrame(({ gl }) => {
    const atual = conta.current
    atual.quadros += 1
    // valores do quadro anterior inteiro
    const { triangles, calls } = gl.info.render
    gl.info.reset()
    const agora = performance.now()
    if (agora - atual.desde < 1000 || !painel.current) return
    const fps = Math.round((atual.quadros * 1000) / (agora - atual.desde))
    painel.current.textContent = `${fps} fps · modo ${nivel} · ${Math.round(triangles / 1000)} mil triângulos · ${calls} desenhos`
    conta.current = { quadros: 0, desde: agora }
  })
  return null
}

export default function Desempenho({ frameloop }: { frameloop: string }) {
  const invalidar = useThree((estado) => estado.invalidate)
  // Retoma o desenho quando o 3D volta a ficar ativo.
  useEffect(() => {
    if (frameloop === 'always') invalidar()
  }, [frameloop, invalidar])

  return (
    <>
      <Monitor />
      {parametro('fps') && <Medidor />}
    </>
  )
}
