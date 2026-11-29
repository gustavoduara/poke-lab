import { useEffect, useLayoutEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import Menu from './Menu'
import { SemQuebrar } from './Protegido3D'
import { escolherNivel, religarAnimacoes, useNivel, useParado } from '../qualidade'
import Marca from './Marca'
import TelaDeCarregamento from '../carregamento/Carregando'
import { carregar } from '../carregamento/carregar'

export default function Layout() {
  const { pathname, state } = useLocation()
  const nivel = useNivel()
  const parado = useParado()

  // Cobre a troca de página. Quem já mostrou a própria tela pede para não repetir.
  const semTela = Boolean(state?.semTela)
  useLayoutEffect(() => {
    if (!semTela) carregar('Carregando...', { duracao: 600 })
  }, [pathname, semTela])

  // Ao trocar de página, volta para o topo.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <>
      <TelaDeCarregamento />
      {/* A página inicial tem o menu dentro da própria capa. */}
      {pathname !== '/' && (
        <header className="topo">
          <div className="cabecalho">
            <Link to="/" className="logo">
              <Marca tamanho={38} />
              Poke Lab
            </Link>
            <Menu />
          </div>
        </header>
      )}
      <main>
        <SemQuebrar
          key={pathname}
          reserva={
            <section className="conteudo texto centro">
              <h1>Algo deu errado nesta página</h1>
              <button type="button" className="botao" onClick={() => window.location.reload()}>
                Recarregar
              </button>
            </section>
          }
        >
          <Outlet />
        </SemQuebrar>
      </main>
      <footer>
        {parado && (
          <p role="status">
            Desligamos as animações porque o 3D estava lento neste aparelho.{' '}
            <button type="button" className="modo-leve" onClick={religarAnimacoes}>
              Ligar animações
            </button>
          </p>
        )}
        <p>Poke Lab é um restaurante fictício, criado como projeto de portfólio.</p>
        <button
          type="button"
          className="modo-leve"
          aria-pressed={nivel === 'leve'}
          onClick={() => escolherNivel(nivel === 'leve' ? 'alta' : 'leve')}
        >
          Modo leve do 3D: <strong>{nivel === 'leve' ? 'ligado' : 'desligado'}</strong>
        </button>
      </footer>
    </>
  )
}
