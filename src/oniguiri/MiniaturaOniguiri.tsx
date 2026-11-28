import { sabores, type IdDoSabor } from './sabores'

// Desenho leve do oniguiri para os cartões, sem carregar o 3D.
export default function MiniaturaOniguiri({ sabor }: { sabor: IdDoSabor }) {
  const { recheio, molho, verde } = sabores[sabor]
  return (
    <svg className="miniatura" viewBox="-50 -50 100 100" aria-hidden="true">
      <path
        d="M -9 -33 Q 0 -45 9 -33 L 37 17 Q 43 32 27 33 L -27 33 Q -43 32 -37 17 Z"
        fill="#fbf8ee"
        stroke="#d9d3c0"
        strokeWidth={1.5}
      />
      <g stroke="#e4dec9" strokeWidth={2} strokeLinecap="round">
        <path d="M -17 -4 l 4 -2 M 13 -9 l 4 2 M -3 -27 l 4 1 M 24 17 l -3 3 M -26 18 l 4 2" />
      </g>
      <ellipse cx={0} cy={-10} rx={12} ry={9} fill={recheio} />
      <path d="M -8 -12 q 4 5 8 0 t 8 1" fill="none" stroke={molho} strokeWidth={2.4} strokeLinecap="round" />
      {verde && (
        <g fill="#5a9a30">
          <circle cx={-4} cy={-16} r={1.8} />
          <circle cx={6} cy={-7} r={1.8} />
        </g>
      )}
      <rect x={-17} y={4} width={34} height={30} rx={3} fill="#163524" />
    </svg>
  )
}
