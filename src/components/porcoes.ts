import { useMemo } from 'react'
import type { Matrix4 } from 'three'
import { arranjar, type Setor } from './arranjo'
import { useModelos, type Modelo } from './modelos'
import { receitas, type Receita } from './receitas'
import { juntarRelevos, relevoDaPorcao } from './relevo'
import { useNivel } from '../qualidade'

// Onde fica cada porção do pedido.
export type Lugar = { id: string; setor: Setor; semente: number }
export type Porcao = Lugar & { receita: Receita; pecas: Matrix4[] }

const comModelo = new WeakMap<Receita, Receita>()

// Com o modelo pronto, ele ocupa o lugar do desenho feito por código.
export function receitaPronta(original: Receita, modelo: Modelo | undefined): Receita {
  if (!modelo || !original.modelo) return original
  let receita = comModelo.get(original)
  if (!receita) {
    const { tamanho, quantidade, altura, inclinacao } = original.modelo
    if (!modelo.forma.boundingBox) modelo.forma.computeBoundingBox()
    const { min, max } = modelo.forma.boundingBox!
    receita = {
      quantidade,
      altura,
      inclinacao,
      peca: {
        // curvo, ele cobre menos do que a própria caixa: cabem mais pedaços
        largura: Math.sqrt((max.x - min.x) * (max.z - min.z)) * tamanho * 0.8,
        altura: (max.y - min.y) * tamanho,
      },
      camadas: [
        {
          forma: modelo.forma,
          textura: modelo.textura,
          cores: ['#ffffff', '#fff3ec', '#ffece2'],
          escala: [tamanho, tamanho, tamanho],
          brilho: 0.42,
          molhado: true,
        },
      ],
    }
    comModelo.set(original, receita)
  }
  return receita
}

// Guardar os pedaços evita refazer a porção quando outra muda.
const guardadas = new WeakMap<Receita, Map<string, Matrix4[]>>()

function pecasDe(receita: Receita, { setor, semente }: Lugar, temBase: boolean, leve: boolean) {
  let daReceita = guardadas.get(receita)
  if (!daReceita) {
    daReceita = new Map()
    guardadas.set(receita, daReceita)
  }
  const chave = [setor.inicio, setor.fim, semente, temBase, leve].join('|')
  let pecas = daReceita.get(chave)
  if (!pecas) {
    pecas = arranjar(receita, setor, temBase, semente, leve)
    daReceita.set(chave, pecas)
  }
  return pecas
}

// Um número para cada grade, usado para saber se o relevo mudou.
const numeros = new WeakMap<Float32Array, number>()
let contador = 0
function marca(grade: Float32Array) {
  let n = numeros.get(grade)
  if (n === undefined) {
    n = ++contador
    numeros.set(grade, n)
  }
  return n
}

// As porções do poke, com a posição de cada pedaço e o relevo que formam juntas.
export function usePorcoes(lugares: Lugar[], temBase: boolean) {
  const leve = useNivel() === 'leve'
  const modelos = useModelos(lugares.flatMap(({ id }) => receitas[id].modelo?.url ?? []))
  const porcoes: Porcao[] = lugares.map((lugar) => {
    const original = receitas[lugar.id]
    const modelo = original.modelo ? modelos.get(original.modelo.url) : undefined
    const receita = receitaPronta(original, modelo)
    return { ...lugar, receita, pecas: pecasDe(receita, lugar, temBase, leve) }
  })
  const grades = porcoes.map(({ receita, pecas }) => relevoDaPorcao(receita, pecas))
  // O relevo só é refeito quando alguma porção muda de lugar ou de forma.
  const chave = grades.map(marca).join(',') + (temBase ? '+base' : '')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const relevo = useMemo(() => juntarRelevos(grades, temBase), [chave])
  return { porcoes, relevo }
}
