import logo from '../assets/logo-simbolo.png'

// Símbolo do restaurante. É o único lugar a mudar para trocar a logo.
export default function Marca({ tamanho, className }: { tamanho: number; className?: string }) {
  return <img src={logo} alt="" width={tamanho} height={tamanho} className={className} />
}
