import { Link } from 'react-router'
import { loja } from '../loja'

export default function Sobre() {
  return (
    <section className="conteudo texto">
      <h1>{loja.nome}</h1>
      <p>{loja.endereco}</p>
      {loja.sobre.map((paragrafo) => (
        <p key={paragrafo}>{paragrafo}</p>
      ))}
      {loja.instagram && (
        <p>
          <a href={loja.instagram} target="_blank" rel="noreferrer">
            Instagram da loja
          </a>
        </p>
      )}

      <h2>Sobre esta versão</h2>
      <p>{loja.aviso}</p>
      <div className="acoes">
        <Link to="/montar" className="botao">
          Experimentar o montador
        </Link>
      </div>
    </section>
  )
}
