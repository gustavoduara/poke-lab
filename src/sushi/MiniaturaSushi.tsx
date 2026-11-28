import type { ReactNode } from 'react'
import type { SushiProduto, TipoPeca } from '../data/sushi'

// Uma peça vista de cima, desenhada em SVG, com o centro na origem.
function desenho(tipo: TipoPeca): ReactNode {
  if (tipo.startsWith('temaki')) {
    const crocante = tipo === 'temakiHot' || tipo === 'temakiChefe'
    const cor = tipo === 'temakiAtum' ? '#b3203a' : tipo === 'temakiCamarao' ? '#f7a374' : '#f57f45'
    return (
      <g transform="rotate(-32) scale(1.5)">
        <path d="M -17 5 L 7 -11 L 11 9 Z" fill={crocante ? '#d58f34' : '#123020'} stroke="#ffffff22" />
        <ellipse cx={9} cy={-1} rx={6} ry={10.5} fill="#f4efe2" />
        <circle cx={10} cy={-5} r={3.6} fill={cor} />
        <circle cx={11} cy={2} r={3.6} fill={cor} />
        <circle cx={7} cy={5} r={2.6} fill="#fff6e2" />
        {tipo.startsWith('temakiFlambado') && <circle cx={11} cy={-3} r={2} fill="#6b2604" />}
        <circle cx={8} cy={-1} r={1.3} fill="#6fb546" />
      </g>
    )
  }
  if (tipo.startsWith('hot')) {
    const doce = tipo === 'hotDoce'
    return (
      <g>
        <circle r={11} fill="#d58f34" stroke="#8a4a10" strokeWidth={1.6} strokeDasharray="3 2" />
        <circle r={6.5} fill={doce ? '#3a1c0c' : '#f4efe2'} />
        <circle r={3.4} fill={doce ? '#d4283a' : tipo === 'hotRollCamarao' ? '#f7a374' : '#f57f45'} />
        <path d="M -9 -4 L 7 -7 M -9 3 L 9 0" stroke={doce ? '#3b1a08' : '#6e300b'} strokeWidth={2} />
      </g>
    )
  }
  if (tipo === 'uramakiCapa' || tipo === 'uramakiFlambado' || tipo === 'joeFlambado') {
    return (
      <g>
        <circle r={11} fill={tipo === 'joeFlambado' ? '#f57f45' : '#f4efe2'} />
        <circle r={8.5} fill="#f57f45" />
        <path d="M -6 -4 L 5 -6 M -7 2 L 7 0" stroke="#ffe3d0" strokeWidth={1.2} />
        {tipo === 'uramakiCapa' ? (
          <path d="M -6 5 Q 0 -2 6 4" fill="none" stroke="#7a2f10" strokeWidth={1.8} />
        ) : (
          <g fill="#6b2604" opacity={0.85}>
            <circle cx={-3} cy={-2} r={2.8} />
            <circle cx={4} cy={3} r={2.2} />
          </g>
        )}
      </g>
    )
  }
  if (tipo.startsWith('nigiri')) {
    const cor = tipo === 'nigiriAtum' ? '#b3203a' : tipo === 'nigiriCamarao' ? '#f7a374' : '#f57f45'
    return (
      <g transform="rotate(-28)">
        <rect x={-8} y={-13} width={16} height={26} rx={7} fill="#f4efe2" />
        <rect x={-7} y={-14} width={14} height={27} rx={6} fill={cor} />
        <path d="M -6 -8 L 6 -3 M -6 -1 L 6 4 M -6 6 L 5 10" stroke="#ffe3d0" strokeWidth={1.2} opacity={0.8} />
        {tipo === 'nigiriMacaricado' && (
          <g fill="#6b2604" opacity={0.85}>
            <circle cx={-2} cy={-7} r={3} />
            <circle cx={3} cy={1} r={2.4} />
            <circle cx={-3} cy={7} r={2} />
          </g>
        )}
      </g>
    )
  }
  if (tipo.startsWith('sashimi')) {
    return (
      <g transform="rotate(-35)">
        <rect x={-6} y={-13} width={13} height={26} rx={4} fill="#f57f45" />
        <path d="M -5 -7 L 6 -3 M -5 0 L 6 4 M -5 7 L 6 11" stroke="#ffe3d0" strokeWidth={1.4} />
        {tipo === 'sashimiFlambado' && (
          <g fill="#6b2604" opacity={0.85}>
            <circle cx={-1} cy={-6} r={3} />
            <circle cx={2} cy={5} r={2.6} />
          </g>
        )}
      </g>
    )
  }
  if (tipo === 'joe') {
    return (
      <g>
        <circle r={11} fill="#f57f45" />
        <circle r={7} fill="#fff6e2" />
        <g fill="#4f9a2f">
          <circle cx={-2} cy={-1} r={1.6} />
          <circle cx={3} cy={2} r={1.6} />
          <circle cx={1} cy={-4} r={1.4} />
        </g>
      </g>
    )
  }
  const uramaki = tipo === 'uramaki'
  return (
    <g>
      <circle r={11} fill={uramaki ? '#f4efe2' : '#102518'} />
      <circle r={uramaki ? 6.5 : 8.5} fill={uramaki ? '#102518' : '#f4efe2'} />
      <circle r={uramaki ? 5 : 3.6} fill="#f57f45" />
      {uramaki && (
        <>
          <path d="M 0 0 L 5 -1 A 5 5 0 0 1 1 5 Z" fill="#b9d466" />
          <g fill="#241a12">
            <circle cx={-9} cy={-2} r={0.9} />
            <circle cx={7} cy={-6} r={0.9} />
            <circle cx={2} cy={9} r={0.9} />
          </g>
        </>
      )}
    </g>
  )
}

export default function MiniaturaSushi({ sushi }: { sushi: SushiProduto }) {
  // Mostra no máximo nove peças, alternando os tipos do produto.
  const filas = sushi.pecas.map(({ tipo, quantidade }) => Array<TipoPeca>(quantidade).fill(tipo))
  const pecas: TipoPeca[] = []
  while (pecas.length < 9 && filas.some((fila) => fila.length)) {
    for (const fila of filas) {
      const tipo = fila.pop()
      if (tipo && pecas.length < 9) pecas.push(tipo)
    }
  }
  const colunas = pecas.length === 1 ? 1 : pecas.length <= 4 ? 2 : 3
  const linhas = Math.ceil(pecas.length / colunas)

  return (
    <svg className="miniatura" viewBox="-50 -50 100 100" aria-hidden="true">
      <rect x={-46} y={-40} width={92} height={80} rx={9} fill="#232a2e" />
      {pecas.map((tipo, i) => {
        const x = ((i % colunas) - (colunas - 1) / 2) * 28
        const y = (Math.floor(i / colunas) - (linhas - 1) / 2) * 25
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${pecas.length === 1 ? 1.9 : 1})`}>
            {desenho(tipo)}
          </g>
        )
      })}
    </svg>
  )
}
