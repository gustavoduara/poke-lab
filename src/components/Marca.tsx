// Marca desenhada para a demonstração. Para usar o arquivo oficial da loja,
// troque o conteúdo deste componente por uma imagem.
export default function Marca({ tamanho, className }: { tamanho: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" width={tamanho} height={tamanho} aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="#fdf9e1" />
      <rect x="11" y="36" width="34" height="28" rx="14" fill="#0d0d0d" />
      <rect x="26.2" y="43" width="3.6" height="14" rx="1.8" fill="#fdf9e1" />
      <path d="M48 36h10v10.5L66 36h12L68 49.5 79 64H67l-9-12.5V64H48z" fill="#0d0d0d" />
      <rect x="81" y="36" width="9" height="28" rx="1.5" fill="#0d0d0d" />
    </svg>
  )
}
