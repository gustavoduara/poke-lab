import MiniaturaSushi from './MiniaturaSushi'
import { moeda } from '../data/moeda'
import { composicao, contarPecas, totalDePecas, type SushiProduto } from '../data/sushi'

type Props = { sushi: SushiProduto; aoAbrir: () => void }

export default function CartaoSushi({ sushi, aoAbrir }: Props) {
  const combinado = sushi.pecas.length > 1
  return (
    <button type="button" className="produto" onClick={aoAbrir}>
      <span className="produto-corpo">
        <span className="produto-texto">
          <strong>{sushi.nome}</strong>
          <span className="produto-descricao">
            {sushi.descricao ?? composicao(sushi)}
          </span>
          <span className="produto-preco">
            {sushi.aPartir && 'A partir de '}
            <b>{moeda(sushi.preco)}</b> · ver em 3D
          </span>
        </span>
        <span className="produto-foto foto-sushi">
          <MiniaturaSushi sushi={sushi} />
        </span>
      </span>
      <span className="produto-faixa" style={{ background: sushi.cor }}>
        {sushi.destaque ? `${sushi.destaque} · ` : ''}
        {combinado ? 'Combinado · ' : ''}
        {contarPecas(totalDePecas(sushi))} em 3D
      </span>
    </button>
  )
}
