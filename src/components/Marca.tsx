// Marca desenhada para a demonstração. Para usar o arquivo oficial da loja,
// troque o conteúdo deste componente por uma imagem.
export default function Marca({ tamanho, className }: { tamanho: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" width={tamanho} height={tamanho} aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="#050505" />
      <text x="49" y="53" textAnchor="middle" fill="#fff" fontFamily="'Allura', cursive" fontSize="28">
        Temakeria
      </text>
      <text x="61" y="68" textAnchor="middle" fill="#fff" fontFamily="Poppins, sans-serif" fontSize="9" letterSpacing="2.4">
        LAGES
      </text>
    </svg>
  )
}
