import { useState } from 'react'
import { moeda } from '../data/moeda'
import { produtoPorId } from '../data/produtos'
import { useCarrinho } from '../estado/carrinho'
import { carregar } from '../carregamento/carregar'
import { loja } from '../loja'

// A parte antes da barra no id é a categoria.
const categoriaDe = (id: string) => id.split('/')[0]
const MAXIMO = 3

// Oferece o que ainda falta no pedido: no máximo uma sugestão por categoria.
export default function Sugestoes() {
  const { itens, adicionarProduto } = useCarrinho()
  const [aviso, setAviso] = useState('')
  const jaTem = new Set(itens.flatMap((item) => (item.produto ? [categoriaDe(item.produto)] : [])))

  const sugestoes = loja.sugestoes
    .map(produtoPorId)
    .filter((produto) => produto !== undefined)
    .filter((produto, i, todos) => {
      const categoria = categoriaDe(produto.id)
      return !jaTem.has(categoria) && todos.findIndex((p) => categoriaDe(p.id) === categoria) === i
    })
    .slice(0, MAXIMO)

  return (
    <>
      {sugestoes.length > 0 && (
        <section className="sugestoes" aria-labelledby="titulo-sugestoes">
          <h2 id="titulo-sugestoes">Que tal acrescentar?</h2>
          <ul>
            {sugestoes.map((produto) => (
              <li key={produto.id}>
                <span>
                  <strong>{produto.nome}</strong>
                  <small>
                    {produto.aPartir && 'A partir de '}
                    {moeda(produto.preco)}
                  </small>
                </span>
                <button
                  type="button"
                  aria-label={`Adicionar ${produto.nome} à sacola`}
                  onClick={() =>
                    carregar('Colocando na sacola...', {
                      duracao: 500,
                      aoTerminar: () => {
                        adicionarProduto(produto.id)
                        setAviso(`${produto.nome} foi para a sacola.`)
                      },
                    })
                  }
                >
                  +
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="somente-leitor" role="status">
        {aviso}
      </p>
    </>
  )
}
