import type { BufferGeometry } from 'three'
import * as complementos from '../comida/complementos'
import * as proteinas from '../comida/proteinas'
import type { NomeDaSuperficie } from '../comida/superficies'
import type { Texture } from 'three'
import camaraoGlb from '../assets/modelos/camarao.glb?url'

type Trio = [number, number, number]

// Uma camada desenha uma das formas do ingrediente. "parte" diz quais pedaços são dela:
// com três formas, a primeira fica com os pedaços 0, 3, 6...
export type Camada = {
  forma: BufferGeometry
  cores: string[] // variação de tom entre os pedaços
  escala: Trio
  superficie?: NomeDaSuperficie
  textura?: Texture // no lugar da superfície, para os modelos prontos
  parte?: [number, number]
}

export type Receita = {
  quantidade: number
  altura: number // distância entre o centro do pedaço e onde ele se apoia
  inclinacao: number
  camadas: Camada[]
  peca: { largura: number; altura: number } // espaço que cada pedaço ocupa
  raso?: boolean // pedaços grandes, servidos lado a lado, sem um monte por cima
  // Modelo pronto que substitui as camadas quando termina de baixar.
  modelo?: { url: string; tamanho: number; quantidade: number; altura: number; inclinacao: number }
}

type Opcoes = {
  cores?: string[]
  aperto?: number // menor que 1, os pedaços ficam mais juntos
  raso?: boolean
  modelo?: Receita['modelo']
}

// Monta a receita a partir das formas esculpidas, medindo o tamanho delas.
const porcao =
  (
    quantidade: number,
    inclinacao: number,
    superficie: NomeDaSuperficie,
    fazer: () => BufferGeometry[],
    { cores = ['#ffffff', '#fff4ec', '#ffece0', '#fffaf4'], aperto = 1, raso, modelo }: Opcoes = {},
  ) =>
  (): Receita => {
    const formas = fazer()
    let largura = 0
    let altura = 0
    let apoio = 0
    for (const forma of formas) {
      forma.computeBoundingBox()
      const { min, max } = forma.boundingBox!
      largura += Math.sqrt((max.x - min.x) * (max.z - min.z)) / formas.length
      altura += (max.y - min.y) / formas.length
      apoio += -min.y / formas.length
    }
    return {
      quantidade,
      altura: apoio * 0.92,
      inclinacao,
      peca: { largura: largura * aperto, altura: altura * Math.min(1, aperto + 0.1) },
      raso,
      modelo,
      camadas: formas.map((forma, i) => ({ forma, superficie, cores, escala: [1, 1, 1], parte: [i, formas.length] })),
    }
  }

const DOURADO = ['#ffffff', '#ffeedb', '#fff8ee']
const VERDE = ['#ffffff', '#eef6e0', '#f8fff0']

const lista: Record<string, () => Receita> = {
  // proteínas
  salmao: porcao(12, 0.5, 'salmao', proteinas.cubosDeSalmao, { aperto: 0.92 }),
  atum: porcao(12, 0.5, 'atum', proteinas.cubosDeAtum, { aperto: 0.92, cores: ['#ffffff', '#f6dcd8', '#ffeae6'] }),
  salmaoSelado: porcao(12, 0.45, 'salmao', proteinas.salmaoSelado, { aperto: 0.92 }),
  salmaoGrelhado: porcao(12, 0.4, 'grelhado', proteinas.salmaoGrelhado, { aperto: 0.94 }),
  salmaoCream: porcao(12, 0.35, 'salmao', proteinas.salmaoCream, { aperto: 0.94 }),
  salmaoTrufado: porcao(12, 0.45, 'salmao', proteinas.salmaoTrufado, { aperto: 0.92 }),
  salmaoOstra: porcao(12, 0.45, 'salmao', proteinas.salmaoOstra, { aperto: 0.92 }),
  salmaoEmpanado: porcao(9, 0.6, 'empanado', proteinas.cubosEmpanados('#ffe6bc', [0.34, 0.25, 0.3], 31), { cores: DOURADO }),
  atumSelado: porcao(12, 0.45, 'atum', proteinas.atumSelado, { aperto: 0.92 }),
  atumOstra: porcao(12, 0.45, 'atum', proteinas.atumOstra, { aperto: 0.92 }),
  atumTrufado: porcao(12, 0.45, 'atum', proteinas.atumTrufado, { aperto: 0.92 }),
  atumSpicy: porcao(12, 0.45, 'atum', proteinas.atumSpicy, { aperto: 0.92 }),
  camarao: porcao(9, 0.55, 'lisa', proteinas.camaroesEmpanados, {
    cores: ['#ffbf9a', '#ffcfb0', '#ffb48c'],
    // enquanto o modelo não chega, vale a forma do empanado
    modelo: { url: camaraoGlb, tamanho: 0.38, quantidade: 9, altura: 0.1, inclinacao: 0.55 },
  }),
  camaraoEmpanado: porcao(8, 0.5, 'empanado', proteinas.camaroesEmpanados, { aperto: 0.86, cores: DOURADO }),
  frangoGrelhado: porcao(12, 0.6, 'grelhado', proteinas.frangoGrelhado, { aperto: 0.92, cores: DOURADO }),
  frangoEmpanado: porcao(9, 0.45, 'empanado', proteinas.cubosEmpanados('#e2ad78', [0.42, 0.2, 0.34], 37), { cores: DOURADO }),
  porco: porcao(12, 0.45, 'porco', proteinas.porco, { aperto: 0.86 }),
  cogumelos: porcao(13, 0.5, 'fibra', proteinas.cogumelos, { aperto: 0.82, cores: DOURADO }),
  tofu: porcao(12, 0.4, 'lisa', proteinas.tofu, { aperto: 0.95 }),

  // complementos
  manga: porcao(14, 0.5, 'fibra', complementos.manga, { aperto: 0.92, cores: ['#ffffff', '#fff0d2', '#fff8e6'] }),
  abacaxi: porcao(13, 0.5, 'fibra', complementos.abacaxi, { aperto: 0.92 }),
  compotaAbacaxi: porcao(15, 0.5, 'molhada', complementos.compotaDeAbacaxi, { aperto: 0.9 }),
  abacate: porcao(7, 0.3, 'lisa', complementos.abacate, { aperto: 0.8, cores: VERDE }),
  morango: porcao(12, 0.45, 'morango', complementos.morango, { aperto: 0.95 }),
  uva: porcao(13, 0.5, 'molhada', complementos.uva, { aperto: 0.95 }),
  tomateCereja: porcao(12, 0.55, 'tomate', complementos.tomate(false), { aperto: 0.95 }),
  tomateSeco: porcao(14, 0.7, 'molhada', complementos.tomateSeco, { aperto: 0.82 }),
  sunomono: porcao(20, 0.7, 'pepino', complementos.sunomono, { aperto: 0.68, cores: VERDE }),
  pepino: porcao(13, 0.6, 'pepino', complementos.pepino, { aperto: 0.8, cores: VERDE }),
  cenoura: porcao(9, 0.4, 'fibra', complementos.cenoura, { aperto: 0.66 }),
  repolho: porcao(9, 0.4, 'fibra', complementos.repolho, { aperto: 0.66 }),
  brocolis: porcao(9, 0.6, 'florete', complementos.brocolis, { aperto: 0.92, cores: VERDE }),
  beterraba: porcao(15, 0.5, 'molhada', complementos.beterraba, { aperto: 0.95 }),
  edamame: porcao(26, 0.9, 'lisa', complementos.edamame, { cores: VERDE }),
  broto: porcao(9, 0.4, 'molhada', complementos.broto, { aperto: 0.66, cores: VERDE }),
  cebolaRoxa: porcao(9, 0.4, 'molhada', complementos.cebolaRoxa, { aperto: 0.7 }),
  cebolaCaramelizada: porcao(9, 0.4, 'molhada', complementos.cebolaCaramelizada, { aperto: 0.66, cores: DOURADO }),
  milhoVerde: porcao(40, 1, 'lisa', complementos.milhoVerde, { cores: ['#ffffff', '#fff3c8'] }),
  milhoCrocante: porcao(32, 1, 'seca', complementos.milhoCrocante, { cores: DOURADO }),
  ervilhaWasabi: porcao(28, 1, 'seca', complementos.ervilhaDeWasabi, { cores: VERDE }),
  graoBico: porcao(26, 1, 'seca', complementos.graoDeBico, { cores: DOURADO }),
  amendoim: porcao(28, 0.9, 'seca', complementos.amendoim, { cores: DOURADO }),
  castanhas: porcao(22, 0.7, 'seca', complementos.castanhas, { cores: DOURADO }),
  amendoas: porcao(24, 0.8, 'lisa', complementos.lascasDeAmendoa, { aperto: 0.8, cores: DOURADO }),
  creamCheese: porcao(4, 0.15, 'creme', complementos.creamCheese, { raso: true, aperto: 0.84, cores: ['#ffffff'] }),
  kani: porcao(10, 0.4, 'fibra', complementos.kani, { aperto: 0.86, cores: ['#ffffff', '#fff6f0'] }),
  kaniEmpanado: porcao(9, 0.6, 'empanado', proteinas.cubosEmpanados('#ffe2b4', [0.36, 0.17, 0.17], 43), { cores: DOURADO }),
  bolinhoSalmao: porcao(4, 1.2, 'empanadoFino', proteinas.bolinho(0.23, '#ffe0b0', 2), { raso: true, cores: DOURADO }),
  bolinhoAtum: porcao(4, 1.2, 'empanadoFino', proteinas.bolinho(0.23, '#d69468', 9), { raso: true, cores: DOURADO }),
  bolinhoRecheado: porcao(4, 1.2, 'empanadoFino', proteinas.bolinho(0.25, '#fff0cc', 5), { raso: true, cores: DOURADO }),
  miniHarumaki: porcao(7, 0.35, 'chips', proteinas.harumaki, { aperto: 0.86, cores: DOURADO }),
  ovoCodorna: porcao(8, 0.3, 'lisa', complementos.ovoDeCodorna, { aperto: 0.9, cores: ['#ffffff'] }),
  salmaoSkin: porcao(14, 0.8, 'pele', complementos.peleDeSalmao, { aperto: 0.8, cores: DOURADO }),
  alga: porcao(11, 0.7, 'nori', complementos.alga, { aperto: 0.78 }),
  pururuca: porcao(15, 0.9, 'seca', complementos.pururuca, { aperto: 0.88, cores: DOURADO }),
  chipsBatata: porcao(12, 1.3, 'chips', complementos.chips('#ffc257', '#c9761f', 0.24), { aperto: 0.7, cores: DOURADO }),
  crispyCouve: porcao(9, 0.5, 'seca', complementos.crispyDeCouve, { aperto: 0.62, cores: VERDE }),
  crispyAlho: porcao(9, 0.5, 'seca', complementos.crispyDeAlhoPoro, { aperto: 0.56, cores: DOURADO }),
  crispyBatata: porcao(9, 0.5, 'seca', complementos.crispyDeBatata, { aperto: 0.56, cores: DOURADO }),
}
lista.shimeji = lista.cogumelos

// Cada ingrediente só é esculpido na primeira vez que aparece.
export const receitas = {} as Record<string, Receita>
for (const id of Object.keys(lista)) {
  let pronta: Receita | undefined
  Object.defineProperty(receitas, id, { enumerable: true, get: () => (pronta ??= lista[id]()) })
}

// O salmão e o atum juntos, cada pedaço com a sua carne.
Object.defineProperty(receitas, 'misto', {
  enumerable: true,
  get: (() => {
    let pronta: Receita | undefined
    return () => {
      if (pronta) return pronta
      const { salmao, atum } = receitas
      const total = salmao.camadas.length * 2
      return (pronta = {
        ...salmao,
        camadas: salmao.camadas.flatMap((camada, i) => [
          { ...camada, parte: [i * 2, total] as [number, number] },
          { ...atum.camadas[i], parte: [i * 2 + 1, total] as [number, number] },
        ]),
      })
    }
  })(),
})

// Os pedaços que uma camada desenha.
export const pecasDaCamada = <T,>({ parte }: Camada, pecas: T[]) =>
  parte ? pecas.filter((_, i) => i % parte[1] === parte[0]) : pecas
