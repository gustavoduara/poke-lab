import { useEffect, useState } from 'react'
import type { BufferGeometry, Mesh, MeshStandardMaterial, Texture } from 'three'

// Modelos 3D prontos (GLB). São baixados só quando o ingrediente aparece.
// Se o arquivo falhar, quem usa continua com o desenho feito por código.
export type Modelo = { forma: BufferGeometry; textura: Texture }

const prontos = new Map<string, Modelo>()
const pedidos = new Map<string, Promise<Modelo | null>>()
let esperando = 0

// A foto da embalagem espera os modelos que ainda estão chegando.
export const haModeloChegando = () => esperando > 0

function baixar(url: string) {
  let pedido = pedidos.get(url)
  if (!pedido) {
    esperando += 1
    pedido = import('three/examples/jsm/loaders/GLTFLoader.js')
      .then(({ GLTFLoader }) => new GLTFLoader().loadAsync(url))
      .then(({ scene }) => {
        let malha: Mesh | undefined
        scene.traverse((objeto) => {
          if (!malha && (objeto as Mesh).isMesh) malha = objeto as Mesh
        })
        const textura = (malha?.material as MeshStandardMaterial | undefined)?.map
        if (!malha || !textura) return null
        const modelo = { forma: malha.geometry, textura }
        prontos.set(url, modelo)
        return modelo
      })
      .catch(() => {
        pedidos.delete(url) // tenta de novo na próxima vez
        return null
      })
      .finally(() => {
        esperando -= 1
      })
    pedidos.set(url, pedido)
  }
  return pedido
}

export function useModelo(url: string | undefined): Modelo | null {
  const [, avisar] = useState(0)
  const pronto = url ? prontos.get(url) : undefined

  // O pedido começa já na montagem, para a foto saber que precisa esperar.
  if (url && !pronto) baixar(url)

  useEffect(() => {
    if (!url || prontos.has(url)) return
    let vivo = true
    baixar(url).then((modelo) => {
      if (vivo && modelo) avisar((vez) => vez + 1)
    })
    return () => {
      vivo = false
    }
  }, [url])

  return pronto ?? null
}
