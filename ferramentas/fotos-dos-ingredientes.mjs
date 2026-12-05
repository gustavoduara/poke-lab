// Tira as fotos do cardápio a partir do próprio 3D: cada ingrediente (fundo transparente),
// cada poke da casa na caixa, sobre a mesa azul, e cada oniguiri. Salva em
// src/assets/<pasta>/<id>.webp. Rode de novo quando algo mudar ou entrar no cardápio.
//
// Uso: npm run fotos
// Precisa do Google Chrome instalado. Para outro caminho: CHROME=/caminho/do/chrome npm run fotos
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createServer } from 'vite'

const projeto = resolve(import.meta.dirname, '..')
const assets = join(projeto, 'src', 'assets')
const chromePadrao = {
  win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  linux: 'google-chrome',
}
const dormir = (ms) => new Promise((pronto) => setTimeout(pronto, ms))

// 1. O servidor de desenvolvimento serve o estúdio (estudio.html), que não vai para o site.
const servidor = await createServer({ root: projeto, logLevel: 'error', server: { port: 5190 } })
await servidor.listen()
const endereco = servidor.resolvedUrls.local[0]

// 2. Um Chrome sem janela, controlado pelo protocolo de depuração.
const perfil = mkdtempSync(join(tmpdir(), 'estudio-'))
const portaDoChrome = 9400 + Math.floor(Math.random() * 400)
const chrome = spawn(
  process.env.CHROME ?? chromePadrao[process.platform],
  [
    '--headless=new',
    `--remote-debugging-port=${portaDoChrome}`,
    `--user-data-dir=${perfil}`,
    '--no-first-run',
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    'about:blank',
  ],
  { stdio: 'ignore' },
)

let pagina
for (let tentativa = 0; tentativa < 60 && !pagina; tentativa++) {
  await dormir(400)
  try {
    const abas = await (await fetch(`http://127.0.0.1:${portaDoChrome}/json/list`)).json()
    pagina = abas.find((aba) => aba.type === 'page')
  } catch {
    // o Chrome ainda está abrindo
  }
}
if (!pagina) throw new Error('O Chrome não abriu. Confira o caminho em CHROME.')

const conexao = new WebSocket(pagina.webSocketDebuggerUrl)
await new Promise((pronto) => (conexao.onopen = pronto))
let numero = 0
const respostas = new Map()
const avisos = [] // erros da página, mostrados se o estúdio não abrir
conexao.onmessage = ({ data }) => {
  const mensagem = JSON.parse(data)
  if (mensagem.id) {
    respostas.get(mensagem.id)?.(mensagem)
    respostas.delete(mensagem.id)
  } else if (mensagem.method === 'Runtime.exceptionThrown') {
    const { exceptionDetails } = mensagem.params
    avisos.push(exceptionDetails.exception?.description ?? exceptionDetails.text)
  } else if (mensagem.method === 'Runtime.consoleAPICalled' && mensagem.params.type === 'error') {
    avisos.push(mensagem.params.args.map((arg) => arg.value ?? arg.description).join(' '))
  } else if (mensagem.method === 'Log.entryAdded' && mensagem.params.entry.level === 'error') {
    avisos.push(`${mensagem.params.entry.text} ${mensagem.params.entry.url ?? ''}`)
  }
}
const comando = (method, params = {}) =>
  new Promise((pronto) => {
    const id = ++numero
    respostas.set(id, pronto)
    conexao.send(JSON.stringify({ id, method, params }))
  })
async function avaliar(expressao) {
  const { result } = await comando('Runtime.evaluate', { expression: expressao, awaitPromise: true, returnByValue: true })
  if (result?.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? 'erro no estúdio')
  return result?.result?.value
}

// 3. Abre o estúdio e tira uma foto de cada vez.
try {
  await comando('Runtime.enable')
  await comando('Log.enable')
  await comando('Page.navigate', { url: `${endereco}estudio.html?qualidade=alta` })
  for (let espera = 0; espera < 100 && !(await avaliar('!!window.estudio?.fotos')); espera++) await dormir(300)
  const fotos = await avaliar('window.estudio?.fotos')
  if (!fotos?.length) throw new Error(['O estúdio não abriu.', ...avisos].join('\n'))
  for (const { pasta, id } of fotos) {
    let relogio
    const prazo = new Promise((_, falhar) => {
      relogio = setTimeout(
        () => falhar(new Error([`A foto de ${pasta}/${id} não ficou pronta.`, ...avisos].join('\n'))),
        30000,
      )
    })
    const pedido = `window.estudio.fotografar(${JSON.stringify(pasta)}, ${JSON.stringify(id)})`
    const foto = await Promise.race([avaliar(pedido), prazo]).finally(() => clearTimeout(relogio))
    mkdirSync(join(assets, pasta), { recursive: true })
    writeFileSync(join(assets, pasta, `${id}.webp`), Buffer.from(foto.split(',')[1], 'base64'))
    console.log(`foto de ${pasta}/${id}`)
  }
  console.log(`${fotos.length} fotos em src/assets`)
} finally {
  conexao.close()
  chrome.kill()
  await servidor.close()
  await dormir(500)
  rmSync(perfil, { recursive: true, force: true, maxRetries: 5 })
}
