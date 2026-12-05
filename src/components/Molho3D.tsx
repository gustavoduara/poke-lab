import { useCallback, useEffect, useMemo, useRef } from 'react'
import { CatmullRomCurve3, Group, MathUtils, Mesh, TubeGeometry, Vector3 } from 'three'
import Bisnaga3D, { type EstiloBisnaga } from './Bisnaga3D'
import { useAnimacao } from './animacao'
import { meiaLarguraNaFaixa } from './terreno'
import type { Relevo } from './relevo'
import type { Ingrediente } from '../data/tipos'

const consistencias = {
  fino: { espessura: 0.026, aspereza: 0.12, opacidade: 0.92 },
  grosso: { espessura: 0.034, aspereza: 0.15, opacidade: 1 },
  cremoso: { espessura: 0.04, aspereza: 0.35, opacidade: 1 },
}

// O fio assenta e fica mais largo do que alto, como molho de verdade.
const ACHATADO = 0.55

const SEGMENTOS = 900
const LADOS = 8

// Tempos em segundos: a bisnaga chega, despeja e vai embora.
const ENTRADA = 0.55
const DESPEJO = 2.4
const SAIDA = 0.6
const TOTAL = ENTRADA + DESPEJO + SAIDA

const ALTURA_BICO = 0.36
const INCLINACAO = -0.62 // radianos: o corpo da bisnaga pende para o lado

type Props = { molho: Ingrediente; relevo: Relevo }

// Um fio de molho em zigue-zague, que escorre por cima dos ingredientes.
export default function Molho3D({ molho, relevo }: Props) {
  const consistencia = molho.consistencia ?? 'fino'
  const { espessura, aspereza, opacidade } = consistencias[consistencia]
  const cor = molho.cor
  // Molhos cremosos usam bisnaga da própria cor; os demais, bisnaga escura.
  const estiloDaBisnaga = useMemo<EstiloBisnaga>(
    () => ({
      nome: (molho.curto ?? molho.nome).toUpperCase(),
      corpo: consistencia === 'cremoso' ? molho.cor : '#241008',
      rotulo: '#f8fafc',
      letra: '#16242e',
    }),
    [molho, consistencia],
  )
  const bisnaga = useRef<Group>(null)
  const filete = useRef<Mesh>(null)

  // O caminho fica com a altura dividida por ACHATADO; a malha inteira é
  // achatada na hora de desenhar, e o fio volta a encostar nos ingredientes.
  const caminho = useMemo(() => {
    const voltas = 6
    const passos = 44
    const pontos: Vector3[] = []
    for (let linha = 0; linha <= voltas; linha++) {
      const z = -1.05 + (2.1 * linha) / voltas
      const meiaLargura = meiaLarguraNaFaixa(z, 1.28)
      for (let p = 0; p <= passos; p++) {
        // Cada linha vai no sentido contrário da anterior.
        const avanco = p / passos
        const x = (linha % 2 ? 1 - 2 * avanco : 2 * avanco - 1) * meiaLargura
        const desvio = z + (2.1 / voltas) * avanco * 0.8
        const altura = relevo.manto(x, desvio) + espessura * ACHATADO * 0.75
        pontos.push(new Vector3(x, altura / ACHATADO, desvio))
      }
    }
    return new CatmullRomCurve3(pontos)
  }, [relevo, espessura])

  const geometria = useMemo(
    () => new TubeGeometry(caminho, SEGMENTOS, espessura, LADOS, false),
    [caminho, espessura],
  )

  // Libera a memória quando o caminho muda ou o molho sai do pedido.
  useEffect(() => () => geometria.dispose(), [geometria])

  const despejar = useCallback(
    (tempo: number) => {
      const progresso = MathUtils.clamp((tempo - ENTRADA) / DESPEJO, 0, 1)
      // Cada trecho do tubo tem LADOS x 6 índices.
      geometria.setDrawRange(0, Math.floor(SEGMENTOS * progresso) * LADOS * 6)

      const grupo = bisnaga.current
      const fio = filete.current
      if (!grupo || !fio) return
      grupo.visible = tempo > 0 && tempo < TOTAL
      const despejando = tempo > ENTRADA && tempo < ENTRADA + DESPEJO
      fio.visible = despejando
      if (!grupo.visible) return

      const ponta = caminho.getPointAt(progresso)
      ponta.y *= ACHATADO
      const chegada = MathUtils.smootherstep(tempo / ENTRADA, 0, 1)
      const partida = MathUtils.smootherstep((tempo - ENTRADA - DESPEJO) / SAIDA, 0, 1)
      // Chega vindo do alto e de lado; no fim, sobe e diminui até sumir.
      const longe = 1 - chegada + partida
      grupo.position.set(ponta.x + longe * 0.7, ponta.y + ALTURA_BICO + longe * 0.9, ponta.z)
      grupo.rotation.z = INCLINACAO - (1 - chegada) * 0.9 + partida * 0.5
      // Um pequeno aperto na bisnaga enquanto o molho sai.
      const aperto = despejando ? Math.sin(tempo * 14) * 0.015 : 0
      const escala = 0.82 * Math.min(1, 0.4 + chegada * 0.6) * (1 - partida * 0.75)
      grupo.scale.set(escala * (1 - aperto), escala * (1 + aperto), escala * (1 - aperto))

      fio.position.set(ponta.x, ponta.y + ALTURA_BICO / 2, ponta.z)
      fio.scale.set(espessura * 0.75, ALTURA_BICO, espessura * 0.75)
    },
    [geometria, caminho, espessura],
  )
  useAnimacao(TOTAL, despejar)

  return (
    <>
      <mesh geometry={geometria} scale-y={ACHATADO} castShadow receiveShadow>
        <meshStandardMaterial
          color={cor}
          roughness={aspereza}
          transparent={opacidade < 1}
          opacity={opacidade}
        />
      </mesh>
      <Bisnaga3D estilo={estiloDaBisnaga} ref={bisnaga} filete={filete} corMolho={cor} />
    </>
  )
}
