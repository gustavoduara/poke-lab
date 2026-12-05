import { Matrix4, Object3D } from 'three'
import { loja } from '../loja'
import type { Receita } from './receitas'
import {
  R_DENTRO,
  R_FORA,
  apoio,
  criarSorteio,
  pontoNoRecipiente,
} from './terreno'

// Como as porções se repartem: cada uma ocupa um setor, do centro até a borda,
// e juntas cobrem a base, como no poke servido.
export const TAMANHO = loja.tamanhoDosIngredientes
const VAGAS_PROTEINA = loja.setores.proteina
const VAGAS_COMPLEMENTO = loja.setores.complemento
const LARGURA = (Math.PI * 2) / (VAGAS_PROTEINA + VAGAS_COMPLEMENTO)
// A proteína fica de frente para quem olha.
const INICIO_DAS_PROTEINAS = Math.PI / 2 - (VAGAS_PROTEINA * LARGURA) / 2

export type Setor = { inicio: number; fim: number }

// As proteínas dividem a área da frente; com uma só, ela ocupa a área inteira.
export function setorDaProteina(ordem: number, total: number): Setor {
  const partes = Math.max(1, Math.min(total, VAGAS_PROTEINA))
  const largura = (VAGAS_PROTEINA * LARGURA) / partes
  const inicio = INICIO_DAS_PROTEINAS + Math.min(ordem, partes - 1) * largura
  return { inicio, fim: inicio + largura }
}

// Os complementos se alternam dos dois lados da proteína.
export const vagasDeComplemento = Array.from({ length: VAGAS_COMPLEMENTO }, (_, i) =>
  i % 2 === 0 ? i / 2 : VAGAS_COMPLEMENTO - 1 - (i - 1) / 2,
)

export function setorDoComplemento(vaga: number): Setor {
  const inicio = INICIO_DAS_PROTEINAS + (VAGAS_PROTEINA + vaga) * LARGURA
  return { inicio, fim: inicio + LARGURA }
}

// Ponto central de uma porção, usado para separar o poke em camadas.
export function centroDoSetor(setor: Setor, temBase: boolean): [number, number, number] {
  const raio = (R_DENTRO + R_FORA) / 2
  const [x, z] = pontoNoRecipiente(raio, (setor.inicio + setor.fim) / 2)
  return [x, apoio(raio, temBase) + 0.15, z]
}

function medidas(receita: Receita) {
  const [sx, sy, sz] = receita.camadas[0].escala
  const { largura, altura } = receita.peca ?? { largura: Math.sqrt(sx * sz), altura: sy }
  return {
    pegada: largura * 1.22 * TAMANHO, // largura média de um pedaço
    alturaDaPeca: altura * 1.22 * TAMANHO,
  }
}

type Ponto = { raio: number; angulo: number; andar: number }

// Pontos em anéis dentro do setor. O segundo andar fica no miolo e forma o monte.
function pontos(setor: Setor, passo: number, sortear: () => number, andar: number): Ponto[] {
  const meio = (setor.inicio + setor.fim) / 2
  const abertura = (setor.fim - setor.inicio) * (andar ? 0.62 : 1)
  const vao = R_FORA - R_DENTRO
  const comeco = andar ? R_DENTRO + vao * 0.16 : R_DENTRO
  const fim = andar ? R_DENTRO + vao * 0.74 : R_FORA - passo * 0.38
  const aneis = Math.max(1, Math.round((fim - comeco - passo * 0.5) / (passo * 0.88)) + 1)
  const lista: Ponto[] = []
  for (let a = 0; a < aneis; a++) {
    const raio = aneis === 1 ? fim : comeco + passo * 0.5 + (a / (aneis - 1)) * (fim - comeco - passo * 0.5)
    // margem pequena: as porções encostam umas nas outras, sem frestas de arroz
    const margem = Math.min((passo * 0.12) / raio, abertura * 0.2)
    const arco = Math.max(0, abertura - margem * 2)
    const quantos = Math.max(1, Math.round((arco * raio) / passo))
    for (let k = 0; k < quantos; k++) {
      const angulo = meio - arco / 2 + ((k + 0.5 + (sortear() - 0.5) * 0.5) / quantos) * arco
      lista.push({ raio: raio + (sortear() - 0.5) * passo * 0.28, angulo, andar })
    }
  }
  return lista
}

// Posição, giro e tamanho de cada pedaço de uma porção.
export function arranjar(
  receita: Receita,
  setor: Setor,
  temBase: boolean,
  semente: number,
  leve: boolean,
): Matrix4[] {
  const sortear = criarSorteio(semente)
  const limite = leve ? 55 : 100
  const { pegada, alturaDaPeca } = medidas(receita)
  // Pedaços miúdos viram centenas: acima do limite, ficam um pouco maiores.
  const area = ((setor.fim - setor.inicio) / 2) * (R_FORA ** 2 - R_DENTRO ** 2)
  const estimados = (area / (pegada * 0.85) ** 2) * 1.3
  const aumento = Math.min(1.6, Math.max(1, Math.sqrt(estimados / limite)))
  const passo = pegada * 0.85 * aumento
  const lista = [
    ...pontos(setor, passo, sortear, 0),
    ...pontos(setor, passo * 1.05, sortear, 1),
  ].slice(0, limite)

  return lista.map(({ raio, angulo, andar }) => {
    const [x, z] = pontoNoRecipiente(raio, angulo)
    const meio = 1 - Math.min(1, Math.abs(raio - 0.7) / 0.7)
    const objeto = new Object3D()
    objeto.position.set(
      x,
      apoio(raio, temBase) +
        receita.altura * TAMANHO * aumento +
        andar * alturaDaPeca * aumento * 0.78 +
        meio * 0.05 +
        sortear() * 0.02,
      z,
    )
    const inclinacao = receita.inclinacao * (andar ? 1.5 : 1)
    objeto.rotation.set(
      (sortear() - 0.5) * inclinacao,
      sortear() * Math.PI * 2,
      (sortear() - 0.5) * inclinacao,
    )
    objeto.scale.setScalar((1.1 + sortear() * 0.25) * TAMANHO * aumento)
    objeto.updateMatrix()
    return objeto.matrix.clone()
  })
}
