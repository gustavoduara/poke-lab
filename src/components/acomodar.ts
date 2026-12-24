import { InstancedMesh, Matrix4, Mesh, Vector3, type Object3D } from 'three'
import { raioNoRecipiente } from './terreno'
import { recipiente } from './recipiente'

// Arruma a comida para a tampa fechar: mede o que passa da caixa e diz onde
// cada pedaço fica depois de acomodado. Nada é refeito, só mudam as posições.
type Ajuste = { malha: InstancedMesh; finais: Matrix4[]; quais: { i: number; matriz: Matrix4 }[] }
type Fio = { malha: Mesh; escala: number; chao: number }
export type Acomodacao = { altura: number; aplicar: (quanto: number) => void }

const RAIO_LIVRE = 1.6 // até onde a comida pode ir, por dentro da tampa
const PERTO_DA_BORDA = recipiente.borda - 0.1 // daqui para baixo quem segura é a parede da caixa
const FOLGA = 0.045
const MAXIMO_DE_PONTOS = 300 // por pedaço; basta para medir

const ponto = new Vector3()

// Chama "ver" com os pontos da forma já no lugar.
function percorrer(malha: Mesh, matriz: Matrix4, ver: (p: Vector3) => void) {
  const posicoes = malha.geometry.getAttribute('position')
  const passo = Math.max(1, Math.floor(posicoes.count / MAXIMO_DE_PONTOS))
  for (let n = 0; n < posicoes.count; n += passo) ver(ponto.fromBufferAttribute(posicoes, n).applyMatrix4(matriz))
}

// Puxa o pedaço para o meio até caber na boca da caixa.
function trazerParaDentro(malha: Mesh, final: Matrix4) {
  const matriz = final.clone()
  for (let vez = 0; vez < 3; vez++) {
    let maior = RAIO_LIVRE
    let x = 0
    let z = 0
    percorrer(malha, matriz, (p) => {
      if (p.y < PERTO_DA_BORDA) return
      const raio = raioNoRecipiente(p.x, p.z)
      if (raio > maior) {
        maior = raio
        x = p.x
        z = p.z
      }
    })
    if (maior === RAIO_LIVRE) break
    const sobra = 1 - RAIO_LIVRE / maior
    matriz.elements[12] -= x * sobra
    matriz.elements[14] -= z * sobra
  }
  return matriz
}

const topoDe = (malha: Mesh, matriz: Matrix4) => {
  let topo = -Infinity
  percorrer(malha, matriz, (p) => (topo = Math.max(topo, p.y)))
  return topo
}

// "minima" e "maxima" são as alturas que a tampa pode ter.
export function acomodar(comida: Object3D, minima: number, maxima: number): Acomodacao {
  const altos: { ajuste: Ajuste; i: number; matriz: Matrix4; topo: number }[] = []
  const ajustes: Ajuste[] = []
  const fios: { malha: Mesh; topo: number }[] = []

  comida.traverse((objeto) => {
    if (!(objeto instanceof Mesh)) return
    const finais: Matrix4[] | undefined = objeto.userData.finais
    if (objeto instanceof InstancedMesh && finais) {
      if (!objeto.geometry.boundingSphere) objeto.geometry.computeBoundingSphere()
      const { center, radius } = objeto.geometry.boundingSphere!
      const ajuste: Ajuste = { malha: objeto, finais, quais: [] }
      finais.forEach((final, i) => {
        // O arroz e o que está no fundo ficam como estão.
        const alcance = radius * final.getMaxScaleOnAxis()
        if (ponto.copy(center).applyMatrix4(final).y + alcance < PERTO_DA_BORDA) return
        const matriz = trazerParaDentro(objeto, final)
        altos.push({ ajuste, i, matriz, topo: topoDe(objeto, matriz) })
      })
      ajustes.push(ajuste)
    } else if (objeto.userData.fio) {
      objeto.geometry.computeBoundingBox()
      fios.push({ malha: objeto, topo: objeto.geometry.boundingBox!.max.y })
    }
  })

  const precisa = Math.max(minima, ...altos.map((a) => a.topo + FOLGA), ...fios.map((f) => f.topo + FOLGA))
  const altura = Math.min(maxima, precisa)
  const teto = altura - FOLGA
  for (const { ajuste, i, matriz, topo } of altos) {
    // o que ainda passar do teto é empurrado para baixo
    if (topo > teto) matriz.elements[13] -= topo - teto
    if (!matriz.equals(ajuste.finais[i])) ajuste.quais.push({ i, matriz })
  }
  const chao = recipiente.topoBase[1]
  const achatados: Fio[] = fios
    .filter(({ topo }) => topo > teto)
    .map(({ malha, topo }) => ({ malha, chao, escala: (teto - chao) / (topo - chao) }))

  const meio = new Matrix4()
  return {
    altura,
    aplicar(quanto) {
      for (const { malha, finais, quais } of ajustes) {
        if (!quais.length) continue
        for (const { i, matriz } of quais) {
          meio.copy(finais[i])
          for (const eixo of [12, 13, 14]) {
            meio.elements[eixo] += (matriz.elements[eixo] - meio.elements[eixo]) * quanto
          }
          malha.setMatrixAt(i, meio)
        }
        malha.instanceMatrix.needsUpdate = true
      }
      for (const { malha, escala, chao: apoio } of achatados) {
        const s = 1 + (escala - 1) * quanto
        malha.scale.y = s
        malha.position.y = apoio * (1 - s)
      }
    },
  }
}
