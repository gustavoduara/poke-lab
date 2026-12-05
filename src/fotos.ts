// Fotos do cardápio tiradas do próprio 3D (npm run fotos): os ingredientes, os pokes
// da casa na caixa e os oniguiris. O que não tiver foto continua com o desenho.
const arquivos = import.meta.glob<string>(
  ['./assets/ingredientes/*.webp', './assets/pokes/*.webp', './assets/oniguiri/*.webp'],
  // sempre como arquivo separado: mesmo as fotos pequenas ficam fora do código do site
  { eager: true, query: '?url&no-inline', import: 'default' },
)

// "pokes/makai" -> endereço da foto
const fotos = new Map(
  Object.entries(arquivos).map(([caminho, url]) => [caminho.slice('./assets/'.length, -'.webp'.length), url]),
)

export const fotoDe = (pasta: 'ingredientes' | 'pokes' | 'oniguiri', id: string) => fotos.get(`${pasta}/${id}`)
