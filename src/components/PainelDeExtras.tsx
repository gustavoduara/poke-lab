import {
  gruposDeAdicionais,
  perguntas,
  respostaDe,
  unidadesDoGrupo,
  type Extras,
} from '../data/adicionais'
import { moeda } from '../data/moeda'

type Props = {
  extras: Extras
  aoMudar: (extras: Extras) => void
  bloqueado?: boolean
}

// Adicionais com quantidade (recolhidos por grupo) e as perguntas de finalização.
export default function PainelDeExtras({ extras, aoMudar, bloqueado }: Props) {
  function mudar(id: string, quantidade: number) {
    const adicionais = { ...extras.adicionais, [id]: quantidade }
    if (quantidade <= 0) delete adicionais[id]
    aoMudar({ ...extras, adicionais })
  }

  return (
    <div className="extras">
      <h2>Quer turbinar seu poke?</h2>
      {gruposDeAdicionais.map((grupo) => {
        const unidades = unidadesDoGrupo(extras, grupo)
        return (
          <details key={grupo.id} className="grupo-extra">
            <summary>
              {grupo.titulo}
              <small>{unidades > 0 ? `${unidades} escolhido${unidades > 1 ? 's' : ''}` : `até ${grupo.maximo}`}</small>
            </summary>
            <ul>
              {grupo.itens.map((item) => {
                const quantidade = extras.adicionais[item.id] ?? 0
                return (
                  <li key={item.id}>
                    <span>
                      {item.nome}
                      <small>+ {moeda(item.preco)}</small>
                    </span>
                    <div className="quantidade">
                      <button
                        type="button"
                        aria-label={`Tirar ${item.nome}`}
                        disabled={bloqueado || quantidade === 0}
                        onClick={() => mudar(item.id, quantidade - 1)}
                      >
                        −
                      </button>
                      <output>{quantidade}</output>
                      <button
                        type="button"
                        aria-label={`Colocar ${item.nome}`}
                        disabled={bloqueado || unidades >= grupo.maximo}
                        onClick={() => mudar(item.id, quantidade + 1)}
                      >
                        +
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </details>
        )
      })}

      {perguntas.map((pergunta) => (
        <fieldset key={pergunta.id}>
          <legend>{pergunta.titulo}</legend>
          <div className="opcoes">
            {pergunta.opcoes.map((opcao) => (
              <button
                key={opcao.id}
                type="button"
                className="opcao"
                aria-pressed={respostaDe(extras, pergunta).id === opcao.id}
                disabled={bloqueado}
                onClick={() =>
                  aoMudar({
                    ...extras,
                    finalizacao: { ...extras.finalizacao, [pergunta.id]: opcao.id },
                  })
                }
              >
                {opcao.nome}
                {opcao.preco > 0 && <small>+ {moeda(opcao.preco)}</small>}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  )
}
