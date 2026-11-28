import { useState } from 'react'
import { gruposEm3D, type SushiProduto } from '../data/sushi'
import CartaoSushi from '../sushi/CartaoSushi'
import VitrineSushi from '../sushi/VitrineSushi'
import { carregar } from '../carregamento/carregar'

export default function Sushi() {
  const [aberto, setAberto] = useState<SushiProduto | null>(null)

  return (
    <div className="faixa-central pagina-sushi">
      <h1>Sushi em 3D</h1>
      <p className="suave">
        Toque em uma opção para ver as peças em 3D. As imagens são ilustrativas.
      </p>

      {gruposEm3D().map((grupo) => (
        <section key={grupo.id} className="secao">
          <h2>{grupo.nome}</h2>
          <ul className="produtos">
            {grupo.itens.map((sushi) => (
              <li key={sushi.id}>
                <CartaoSushi
                  sushi={sushi}
                  aoAbrir={() =>
                    carregar('Preparando o sushi...', {
                      aguardar: import('../sushi/CenaSushi3D'),
                      aoTerminar: () => setAberto(sushi),
                    })
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {aberto && <VitrineSushi sushi={aberto} aoFechar={() => setAberto(null)} />}
    </div>
  )
}
