import { Link } from 'react-router'
import Menu from './Menu'
import Miniatura from './Miniatura'
import Marca from './Marca'
import MiniaturaSushi from '../sushi/MiniaturaSushi'
import { loja, textoDaTaxa } from '../loja'
import type { Recebimento } from '../data/pedido'
import { pokesProntos } from '../data/prontos'
import { gruposEm3D } from '../data/sushi'
import { useCarrinho } from '../estado/carrinho'
import { useSituacaoDaLoja } from '../horario'

// A capa é desenhada com as próprias ilustrações do cardápio, sem usar fotos.
function Arte() {
  if (loja.arteDaCapa === 'sushi') {
    const pratos = gruposEm3D().flatMap((grupo) => grupo.itens)
    return pratos.slice(0, 6).map((prato) => <MiniaturaSushi key={prato.id} sushi={prato} />)
  }
  return [...pokesProntos, ...pokesProntos.slice(0, 2)].map((poke, i) => (
    <Miniatura key={i} selecao={poke.selecao} />
  ))
}

// Topo da página inicial: capa ilustrada, identificação da loja e forma de entrega.
export default function Capa() {
  const { recebimento, setRecebimento } = useCarrinho()
  const entrega = recebimento === 'entrega'
  const situacao = useSituacaoDaLoja()

  return (
    <>
      <header className="capa">
        <div className={`capa-arte arte-${loja.arteDaCapa}`} aria-hidden="true">
          <Arte />
        </div>

        <div className="faixa-central capa-conteudo">
          <div className="capa-menu">
            <Menu />
          </div>

          <div className="loja">
            <Marca className="loja-logo" tamanho={76} />
            <div className="loja-dados">
              <h1>{loja.nome}</h1>
              <p>{loja.endereco}</p>
              <p className={situacao.aberta ? 'situacao' : 'situacao fechada'}>{situacao.texto}</p>
            </div>
            <Link to="/sobre" className="loja-link">
              Mais informações
            </Link>
          </div>
        </div>
      </header>

      <div className="barra">
        <div className="faixa-central barra-conteudo">
          <label className="modo">
            <svg viewBox="0 0 32 24" width="32" height="24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="7" cy="17" r="4" />
                <circle cx="25" cy="17" r="4" />
                <path d="M7 17h10l4-8h3M21 9l4 8M10 9h7" />
              </g>
            </svg>
            <span className="somente-leitor">Como você quer receber</span>
            <select
              value={recebimento}
              onChange={(evento) => setRecebimento(evento.target.value as Recebimento)}
            >
              <option value="entrega">ENTREGA</option>
              <option value="retirada">RETIRADA</option>
            </select>
          </label>
          <p className="prazo" aria-live="polite">
            <span>{entrega ? `${loja.prazoEntrega} · ${textoDaTaxa()}` : loja.prazoRetirada}</span>
            <strong>{entrega ? 'O endereço é informado ao finalizar' : 'Retirada no balcão'}</strong>
          </p>
        </div>
      </div>
    </>
  )
}
