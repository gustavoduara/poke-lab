import { fotoDe } from '../fotos'

// Foto do ingrediente, tirada do próprio 3D (npm run fotos). Sem foto, fica a bolinha de cor.
export default function Amostra({ id, cor }: { id: string; cor: string }) {
  const foto = fotoDe('ingredientes', id)
  if (!foto) return <span className="amostra" style={{ background: cor }} />
  return <img className="amostra foto" src={foto} alt="" width={48} height={48} loading="lazy" decoding="async" />
}
