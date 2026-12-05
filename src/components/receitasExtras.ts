import {
  BufferGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  SphereGeometry,
  Texture,
  TorusGeometry,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { criarTextura, manchar, pintarFundo, pontilhar } from './formas'
import { cuboSalmao, texturaSalmao } from './salmao'
import { cuboAtum, cuboTofu, texturaAtum } from './proteinas'
import { cuboManga, texturaManga } from './manga'
import { meioMorango, texturaMorango } from './morango'
import type { Camada, Receita } from './receitas'

// Ingredientes montados a partir de poucas formas básicas, mudando cor, tamanho e quantidade.

type Trio = [number, number, number]

const cubo = new RoundedBoxGeometry(1, 1, 1, 3, 0.18)
const esfera = new SphereGeometry(1, 14, 10)
const meiaEsfera = new SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)
const disco = new CylinderGeometry(1, 1, 1, 22)
const rolinho = new CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2)
const arco = (abertura: number, espessura: number) =>
  new TorusGeometry(1, espessura, 8, 26, abertura).rotateX(Math.PI / 2).center()
const aroCebola = arco(Math.PI * 1.35, 0.09)
const tiraCurva = arco(Math.PI * 0.55, 0.14)

// Bolinha cheia de altos e baixos, para empanados e floretes.
function criarIrregular(força: number) {
  const forma = new IcosahedronGeometry(1, 3)
  const posicoes = forma.attributes.position
  const ponto = new Vector3()
  for (let i = 0; i < posicoes.count; i++) {
    ponto.fromBufferAttribute(posicoes, i)
    const onda =
      Math.sin(ponto.x * 7 + ponto.y * 3) * Math.sin(ponto.z * 8 - ponto.x * 2) +
      Math.sin(ponto.y * 11 + ponto.z * 5) * 0.5
    ponto.multiplyScalar(1 + onda * força)
    posicoes.setXYZ(i, ponto.x, ponto.y, ponto.z)
  }
  forma.computeVertexNormals()
  return forma
}

const bolinha = criarIrregular(0.07)
const florete = criarIrregular(0.17)
const lasca = new IcosahedronGeometry(1, 0)

const textura = (semente: number, fundo: string, manchas: string[], pontos: string[]) =>
  criarTextura(semente, (ctx, lado, sortear) => {
    pintarFundo(ctx, lado, fundo)
    manchar(ctx, lado, sortear, 40, manchas, 0.55)
    pontilhar(ctx, lado, sortear, 900, pontos)
  })

// As texturas são claras para a cor de cada ingrediente aparecer.
const casquinha = textura(311, '#f2e6cf', ['255,250,235', '178,128,62'], ['#fff3d8', '#a8743a', '#d9ad6a'])
const grelhado = textura(577, '#f1e9dc', ['120,74,30', '255,252,244'], ['#7a4a22', '#fff8ec'])

type Opcoes = Partial<Camada>

const camada = (forma: BufferGeometry, cores: string[], escala: Trio, resto: Opcoes = {}): Camada => ({
  forma,
  cores,
  escala,
  ...resto,
})

const porcao = (quantidade: number, altura: number, inclinacao: number, ...camadas: Camada[]): Receita => ({
  quantidade,
  altura,
  inclinacao,
  camadas,
})

// Cubos de peixe tingidos: a cor multiplica a textura (grelhado, trufado, com pimenta...).
const peixe = (forma: BufferGeometry, mapa: Texture, cores: string[], extra?: Camada) =>
  porcao(
    12,
    0.11,
    0.5,
    camada(forma, cores, [0.25, 0.2, 0.24], { brilho: 0.4, textura: mapa, molhado: true, relevo: 1.2 }),
    ...(extra ? [extra] : []),
  )

const cobertura = (cor: string, escala: Trio) =>
  camada(esfera, [cor], escala, { posicao: [0.02, 0.12, 0], brilho: 0.35 })

const empanados = (quantidade: number, tamanho: number, cores: string[]) =>
  porcao(
    quantidade,
    tamanho * 0.75,
    0.9,
    camada(bolinha, cores, [tamanho, tamanho * 0.85, tamanho], { textura: casquinha, relevo: 2.2, brilho: 0.8 }),
  )

const bolinhas = (quantidade: number, cores: string[], escala: Trio, brilho = 0.4) =>
  porcao(quantidade, escala[1], 1, camada(esfera, cores, escala, { brilho }))

const tiras = (quantidade: number, cores: string[], escala: Trio, brilho = 0.55) =>
  porcao(quantidade, 0.05, 0.6, camada(cubo, cores, escala, { brilho }))

const lascas = (quantidade: number, cores: string[], escala: Trio) =>
  porcao(quantidade, escala[1], 0.8, camada(lasca, cores, escala, { brilho: 0.75 }))

const receitas: Record<string, Receita> = {
  // proteínas
  salmaoSelado: peixe(cuboSalmao, texturaSalmao, ['#e7b184', '#d59a72', '#f0c196']),
  salmaoGrelhado: peixe(cuboSalmao, grelhado, ['#e8935f', '#d87f4e', '#f0a572'], cobertura('#fbf6e8', [0.07, 0.04, 0.07])),
  salmaoCream: peixe(cuboSalmao, texturaSalmao, ['#ffffff', '#fff0e6'], cobertura('#fdfaf0', [0.085, 0.05, 0.08])),
  salmaoTrufado: peixe(cuboSalmao, texturaSalmao, ['#e3d3a8', '#d6c293'], cobertura('#4a3b24', [0.03, 0.02, 0.03])),
  salmaoOstra: peixe(cuboSalmao, texturaSalmao, ['#c98a5e', '#b87a50']),
  salmaoEmpanado: empanados(9, 0.15, ['#e5a54a', '#d8933a', '#eeb25c']),
  atumSelado: peixe(cuboAtum, texturaAtum, ['#b9877c', '#9d6f66', '#c99a8c']),
  atumOstra: peixe(cuboAtum, texturaAtum, ['#a8746a', '#946259']),
  atumTrufado: peixe(cuboAtum, texturaAtum, ['#d9c8a6', '#c9b592'], cobertura('#3f3120', [0.03, 0.02, 0.03])),
  atumSpicy: peixe(cuboAtum, texturaAtum, ['#ffc9a0', '#ffb98a'], cobertura('#e8703a', [0.07, 0.03, 0.07])),
  misto: peixe(cuboSalmao, texturaSalmao, ['#ffffff', '#c25a66', '#fff0e6', '#b34a58']),
  frangoGrelhado: peixe(cuboTofu, grelhado, ['#f0d3a8', '#e6c394', '#f7dfba']),
  frangoEmpanado: empanados(9, 0.16, ['#d9953a', '#c9842c', '#e4a448']),
  camaraoEmpanado: empanados(8, 0.15, ['#eaa54e', '#dd8f3a', '#f2b765']),
  porco: porcao(
    24,
    0.07,
    0.9,
    camada(cubo, ['#8a4b28', '#a05a30', '#6f3a1f', '#b06a3c'], [0.27, 0.08, 0.11], { textura: grelhado, relevo: 2, brilho: 0.45, molhado: true }),
  ),
  cogumelos: porcao(
    11,
    0.1,
    0.7,
    camada(meiaEsfera, ['#8a5a36', '#a06e46', '#74492b'], [0.17, 0.12, 0.17], { brilho: 0.35, molhado: true }),
    camada(disco, ['#e6d2b0'], [0.15, 0.025, 0.15]),
    camada(disco, ['#d9c09a'], [0.05, 0.14, 0.05], { posicao: [0, -0.07, 0] }),
  ),

  // complementos
  ovoCodorna: porcao(
    8,
    0.07,
    0.3,
    camada(meiaEsfera, ['#fbf8ee'], [0.15, 0.1, 0.12], { brilho: 0.25, posicao: [0, -0.04, 0] }),
    camada(disco, ['#fbf8ee'], [0.145, 0.02, 0.115], { posicao: [0, -0.04, 0] }),
    camada(esfera, ['#f6b52a', '#efa71b'], [0.07, 0.05, 0.065], { posicao: [0, 0.045, 0], brilho: 0.3 }),
  ),
  tomateCereja: porcao(
    10,
    0.07,
    0.5,
    camada(meiaEsfera, ['#d92f24', '#c9241c', '#e23c2a'], [0.13, 0.12, 0.13], { brilho: 0.2, molhado: true, posicao: [0, -0.04, 0] }),
    camada(disco, ['#f06a52'], [0.122, 0.02, 0.122], { posicao: [0, -0.04, 0], brilho: 0.3 }),
    camada(esfera, ['#f7c9a0'], [0.035, 0.015, 0.035], { posicao: [0, -0.025, 0] }),
  ),
  tomateSeco: tiras(20, ['#8e1f16', '#a32a1c', '#74180f'], [0.22, 0.045, 0.12], 0.3),
  sunomono: porcao(
    16,
    0.05,
    0.9,
    camada(disco, ['#cfe3a0', '#bfd88c', '#dcebb4'], [0.15, 0.016, 0.15], { brilho: 0.15, molhado: true }),
    camada(arco(Math.PI * 1.99, 0.06), ['#4f8a3a'], [0.147, 0.14, 0.147]),
  ),
  brocolis: porcao(
    9,
    0.14,
    0.6,
    camada(florete, ['#3f7d33', '#4c8f3c', '#35702b'], [0.14, 0.11, 0.14], { brilho: 0.8, posicao: [0, 0.04, 0] }),
    camada(disco, ['#a8c96a'], [0.055, 0.14, 0.055], { posicao: [0, -0.07, 0] }),
  ),
  salmaoSkin: tiras(20, ['#8a6a4a', '#b08a5e', '#5f4a38'], [0.28, 0.03, 0.09], 0.35),
  creamCheese: porcao(
    13,
    0.08,
    0.4,
    camada(cubo, ['#fdfaf0', '#f7f2e4'], [0.17, 0.13, 0.17], { brilho: 0.3 }),
  ),
  kani: porcao(
    14,
    0.07,
    0.5,
    camada(rolinho, ['#fbf4ec'], [0.3, 0.065, 0.065], { brilho: 0.4 }),
    camada(rolinho, ['#e0482f', '#d23a24'], [0.302, 0.067, 0.04], { posicao: [0, 0.012, 0.03], brilho: 0.35 }),
  ),
  kaniEmpanado: empanados(10, 0.12, ['#e0a04a', '#d08e38']),
  bolinhoSalmao: empanados(7, 0.17, ['#d9973c', '#c98530', '#e3a54c']),
  bolinhoAtum: empanados(7, 0.16, ['#b8742c', '#a86622']),
  miniHarumaki: porcao(
    8,
    0.09,
    0.4,
    camada(rolinho, ['#dc9c42', '#cc8a32'], [0.34, 0.085, 0.085], { textura: casquinha, relevo: 1.4, brilho: 0.6 }),
  ),
  // metades com o corte para cima, mostrando o miolo claro
  morango: {
    ...porcao(
      11,
      0.05,
      0.35,
      camada(meioMorango, ['#ffffff', '#fff0f0', '#ffe6e6'], [0.24, 0.24, 0.24], {
        textura: texturaMorango,
        brilho: 0.35,
        molhado: true,
        relevo: 0.5,
      }),
    ),
    peca: { largura: 0.23, altura: 0.11 },
  },
  abacaxi: porcao(
    15,
    0.09,
    0.7,
    camada(cuboManga, ['#fff2a8', '#ffe98a', '#fff6c0'], [0.2, 0.14, 0.18], { brilho: 0.4, textura: texturaManga, molhado: true }),
  ),
  compotaAbacaxi: porcao(
    18,
    0.08,
    0.7,
    camada(cuboManga, ['#e8b23a', '#d99f2c', '#f0c250'], [0.17, 0.11, 0.15], { brilho: 0.2, textura: texturaManga, molhado: true }),
  ),
  cebolaCaramelizada: porcao(
    26,
    0.05,
    0.8,
    camada(tiraCurva, ['#9a5a1c', '#b06c24', '#844a14'], [0.17, 0.16, 0.17], { brilho: 0.2, molhado: true }),
  ),
  cebolaRoxa: porcao(
    14,
    0.05,
    0.6,
    camada(aroCebola, ['#8c3f7a', '#e8d3e4', '#a24f8e'], [0.16, 0.2, 0.16], { brilho: 0.3 }),
  ),
  milhoCrocante: bolinhas(46, ['#e0962a', '#c97c1c', '#efab3c'], [0.062, 0.05, 0.058], 0.7),
  milhoVerde: bolinhas(48, ['#ffd23a', '#f6c42a', '#ffdd5c'], [0.06, 0.048, 0.055], 0.3),
  ervilhaWasabi: bolinhas(34, ['#a8c24a', '#98b23c', '#b8d25c'], [0.075, 0.07, 0.075], 0.7),
  graoBico: bolinhas(30, ['#d9b878', '#cba866', '#e4c68a'], [0.085, 0.075, 0.085], 0.65),
  amendoim: bolinhas(32, ['#c99a62', '#b88650', '#d8ab74'], [0.095, 0.06, 0.065], 0.55),
  uva: bolinhas(18, ['#5a2a5e', '#6e3672', '#4a2050'], [0.115, 0.12, 0.115], 0.2),
  castanhas: lascas(30, ['#b98250', '#8a5a32', '#d3a672'], [0.1, 0.055, 0.075]),
  amendoas: porcao(
    26,
    0.04,
    0.6,
    camada(esfera, ['#e4c796', '#d9b880', '#f0d8aa'], [0.13, 0.02, 0.085], { brilho: 0.55 }),
  ),
  pururuca: lascas(24, ['#e2b368', '#cf9a4a', '#efc683'], [0.13, 0.09, 0.11]),
  crispyCouve: lascas(30, ['#2f5d34', '#3f7a3a', '#244a29'], [0.16, 0.05, 0.12]),
  crispyAlho: tiras(34, ['#e8c06a', '#d6a94e', '#f2d28a'], [0.24, 0.022, 0.035], 0.7),
  crispyBatata: tiras(34, ['#d9682a', '#c4581e', '#e87c38'], [0.27, 0.022, 0.03], 0.7),
  chipsBatata: porcao(
    13,
    0.04,
    1,
    camada(disco, ['#e8a23c', '#d68c2a', '#f2b652'], [0.2, 0.016, 0.17], { textura: casquinha, brilho: 0.65 }),
  ),
  alga: tiras(34, ['#1f4a30', '#2c6040', '#163a24'], [0.25, 0.025, 0.045], 0.35),
  broto: porcao(
    30,
    0.05,
    0.9,
    camada(tiraCurva, ['#f2eedc', '#e6e2cc'], [0.19, 0.09, 0.19], { brilho: 0.3 }),
  ),
  beterraba: porcao(
    16,
    0.08,
    0.5,
    camada(cubo, ['#7a1540', '#8e1c4c', '#640f34'], [0.16, 0.13, 0.16], { brilho: 0.3, molhado: true }),
  ),
}

// O mesmo desenho serve quando os cogumelos entram como complemento,
// e a versão recheada do bolinho tem o mesmo desenho do bolinho comum.
export const receitasExtras: Record<string, Receita> = {
  ...receitas,
  shimeji: receitas.cogumelos,
  bolinhoRecheado: receitas.bolinhoSalmao,
}
