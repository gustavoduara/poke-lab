import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { loja } from '../loja'

// A embalagem é desenhada em vetor, com as cores da loja. Medidas em uma grade de 704 x 720.
const TOPO = '352,262 578,360 352,462 126,360'
const FRENTE_ESQUERDA = '126,360 352,462 352,632 126,530'
const FRENTE_DIREITA = '352,462 578,360 578,530 352,632'
const ABA_ESQUERDA = '126,360 352,262 352,112 126,210'
const ABA_DIREITA = '352,262 578,360 578,210 352,112'
// Por cima da borda da frente, o poke fica escondido como dentro de uma caixa.
const RECORTE_DO_POKE = '126,100 578,100 578,360 352,462 126,360'

const firme = { damping: 200 }

export default function PalcoEmbalagem({ pokeImageUrl }: { pokeImageUrl?: string }) {
  const quadro = useCurrentFrame()
  const { fps } = useVideoConfig()
  const cores = loja.embalagem

  const entrada = spring({ frame: quadro, fps, config: firme, durationInFrames: 22 })
  const abas = spring({ frame: quadro - 14, fps, config: firme, durationInFrames: 22 })
  const poke = spring({ frame: quadro - 18, fps, config: { damping: 15 }, durationInFrames: 24 })
  const selo = spring({
    frame: quadro - 40,
    fps,
    config: { damping: 18, stiffness: 190 },
    durationInFrames: 16,
  })
  const limitar = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
  // Os hashis chegam, dão um pequeno ajuste e param.
  const hashis = interpolate(quadro, [24, 34, 40, 46], [460, -14, 6, 0], limitar)
  const brilho = interpolate(quadro, [40, 62], [-200, 900], {
    ...limitar,
    easing: Easing.inOut(Easing.ease),
  })

  return (
    <svg width="100%" height="100%" viewBox="0 0 704 720">
      <defs>
        <clipPath id="recorte-poke">
          <polygon points={RECORTE_DO_POKE} />
        </clipPath>
        <clipPath id="recorte-frente">
          <polygon points={FRENTE_ESQUERDA} />
          <polygon points={FRENTE_DIREITA} />
        </clipPath>
        <linearGradient id="faixa-brilho" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id="desfoque" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>

      <g transform={`translate(${(1 - entrada) * -520} 0)`} opacity={Math.min(1, entrada * 1.6)}>
        <ellipse cx={366} cy={628} rx={270} ry={42} fill="#000" opacity={0.14} filter="url(#desfoque)" />

        {/* abas de trás, que se levantam */}
        <g transform={`translate(0 ${(1 - abas) * 120})`} opacity={abas}>
          <polygon points={ABA_ESQUERDA} fill={cores.aba} stroke="#0003" strokeWidth={2} />
          <polygon points={ABA_DIREITA} fill={cores.caixa} stroke="#0002" strokeWidth={2} />
          <text
            transform="translate(239 238) skewY(-23.4)"
            textAnchor="middle"
            fill={cores.letra}
            fontFamily={cores.fonte}
            fontSize={loja.nome.length > 10 ? 29 : 40}
          >
            {loja.nome}
          </text>
        </g>

        <polygon points={TOPO} fill={cores.dentro} />

        <g clipPath="url(#recorte-poke)">
          <g transform={`translate(0 ${(1 - poke) * -150})`} opacity={Math.min(1, poke * 1.5)}>
            {pokeImageUrl ? (
              <image href={pokeImageUrl} x={160} y={165} width={384} height={384} />
            ) : (
              // sem 3D, um desenho simples do pote
              <g transform="translate(352 358)">
                <ellipse rx={150} ry={72} fill="#e9e2cf" />
                {['#fa8a5c', '#ffb627', '#a4c46c', '#fa8a5c', '#4c8c4a'].map((cor, i) => (
                  <ellipse key={i} cx={(i - 2) * 52} cy={(i % 2) * 22 - 12} rx={42} ry={24} fill={cor} />
                ))}
              </g>
            )}
          </g>
        </g>

        <polygon points={FRENTE_ESQUERDA} fill={cores.caixa} />
        <polygon points={FRENTE_DIREITA} fill={cores.lado} />
        <polyline points="126,360 352,462 578,360" fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={4} />
        {/* selo redondo na frente da caixa */}
        <g transform="translate(239 496) skewY(24.3)" fill={cores.letra} stroke="none">
          <defs>
            <path id="volta-do-selo" d="M -66 0 A 66 66 0 1 1 66 0 A 66 66 0 1 1 -66 0" />
          </defs>
          <circle r={86} fill="none" stroke={cores.letra} strokeWidth={5} />
          <circle r={51} fill="none" stroke={cores.letra} strokeWidth={3} />
          <text fontFamily={cores.fonte} fontSize={17}>
            <textPath href="#volta-do-selo" textLength={410} lengthAdjust="spacing">
              {cores.seloDaCaixa.repeat(2)}
            </textPath>
          </text>
          <text y={14} textAnchor="middle" fontFamily={cores.fonte} fontSize={42}>
            OKI
          </text>
        </g>
        <g clipPath="url(#recorte-frente)">
          <rect x={brilho} y={300} width={110} height={400} fill="url(#faixa-brilho)" transform={`rotate(18 ${brilho} 480)`} />
        </g>

        {/* hashis no envelope da loja */}
        <g transform={`translate(${hashis} 0) translate(250 642) rotate(-9)`}>
          <rect x={250} y={9} width={120} height={9} rx={4} fill="#d9b07a" />
          <rect x={250} y={24} width={120} height={9} rx={4} fill="#c99c64" />
          <rect width={290} height={42} rx={9} fill="#fff" stroke="#0000001f" strokeWidth={2} />
          <text x={145} y={28} textAnchor="middle" fill="#16242e" fontFamily={cores.fonte} fontSize={22} fontWeight={700}>
            {loja.nome}
          </text>
        </g>

        {/* selo de pedido fechado */}
        <g
          transform={`translate(590 122) rotate(-8) scale(${selo})`}
          opacity={Math.min(1, selo * 2)}
          fontFamily="system-ui, sans-serif"
          textAnchor="middle"
        >
          <circle r={92} fill="#0f2942" />
          <circle r={79} fill="none" stroke={cores.detalhe} strokeWidth={4} strokeDasharray="7 6" />
          <path d="M -23 -30 L -7 -14 L 26 -47" fill="none" stroke={cores.detalhe} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
          <text y={18} fill="#fff" fontSize={22} fontWeight={800}>
            {cores.selo[0]}
          </text>
          <text y={46} fill="#fff" fontSize={20} fontWeight={800}>
            {cores.selo[1]}
          </text>
        </g>
      </g>
    </svg>
  )
}
