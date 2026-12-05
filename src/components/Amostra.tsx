// Foto do ingrediente, tirada do próprio 3D (npm run fotos). Sem foto, fica a bolinha de cor.
const arquivos = import.meta.glob<string>('../assets/ingredientes/*.webp', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
})

const fotos = new Map(
  Object.entries(arquivos).map(([caminho, url]) => [caminho.slice(caminho.lastIndexOf('/') + 1, -'.webp'.length), url]),
)

export default function Amostra({ id, cor }: { id: string; cor: string }) {
  const foto = fotos.get(id)
  if (!foto) return <span className="amostra" style={{ background: cor }} />
  return <img className="amostra foto" src={foto} alt="" width={48} height={48} loading="lazy" decoding="async" />
}
