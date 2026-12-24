import { useCallback, useEffect, useMemo, useRef } from 'react'
import { CatmullRomCurve3, Group, MathUtils, Mesh } from 'three'
import { caminhoDoMolho, fioDeMolho } from '../comida/base'
import Bisnaga3D, { type EstiloBisnaga } from './Bisnaga3D'
import { useAnimacao } from './animacao'
import { meiaLarguraNaFaixa } from './terreno'
import type { Relevo } from './relevo'
import type { Ingrediente } from '../data/tipos'

const consistencias = {
  fino: { espessura: 0.024, aspereza: 0.12, opacidade: 0.92 },
  grosso: { espessura: 0.031, aspereza: 0.15, opacidade: 1 },
  cremoso: { espessura: 0.036, aspereza: 0.35, opacidade: 1 },
}

const SEGMENTOS = 520
const LADOS = 8

// Tempos em segundos: a bisnaga chega, despeja e vai embora.
const ENTRADA = 0.55
const DESPEJO = 2.4
const SAIDA = 0.6
const TOTAL = ENTRADA + DESPEJO + SAIDA

const FIO = { fio: true } // a tampa reconhece o molho por esta marca

const ALTURA_BICO = 0.36
const INCLINACAO = -0.62 // radianos: o corpo da bisnaga pende para o lado

type Props = {
  molho: Ingrediente
  relevo: Relevo
  encerrado?: boolean // a tampa vai fechar: o molho termina na hora
}

// Um fio de molho em vaivém, que escorre por cima dos ingredientes.
export default function Molho3D({ molho, relevo, encerrado = false }: Props) {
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

  const caminho = useMemo(
    () =>
      new CatmullRomCurve3(
        caminhoDoMolho(
          (z) => meiaLarguraNaFaixa(z, 1.28),
          (x, z) => relevo.topo(x, z) - 0.012,
          260,
        ),
      ),
    [relevo],
  )

  const geometria = useMemo(
    () => fioDeMolho(caminho.getSpacedPoints(SEGMENTOS), espessura, LADOS),
    [caminho, espessura],
  )

  // Libera a memória quando o caminho muda ou o molho sai do pedido.
  useEffect(() => () => geometria.dispose(), [geometria])

  const despejar = useCallback(
    (decorrido: number) => {
      const tempo = encerrado ? TOTAL : decorrido
      const progresso = MathUtils.clamp((tempo - ENTRADA) / DESPEJO, 0, 1)
      // Cada trecho do fio tem LADOS x 6 índices.
      geometria.setDrawRange(0, Math.floor(SEGMENTOS * progresso) * LADOS * 6)

      const grupo = bisnaga.current
      const fio = filete.current
      if (!grupo || !fio) return
      grupo.visible = tempo > 0 && tempo < TOTAL
      const despejando = tempo > ENTRADA && tempo < ENTRADA + DESPEJO
      fio.visible = despejando
      if (!grupo.visible) return

      const ponta = caminho.getPointAt(progresso)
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
    [geometria, caminho, espessura, encerrado],
  )
  useAnimacao(TOTAL, despejar)

  return (
    <>
      <mesh geometry={geometria} userData={FIO} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={cor}
          roughness={aspereza}
          clearcoat={0.8}
          clearcoatRoughness={0.12}
          transparent={opacidade < 1}
          opacity={opacidade}
        />
      </mesh>
      <Bisnaga3D estilo={estiloDaBisnaga} ref={bisnaga} filete={filete} corMolho={cor} />
    </>
  )
}
