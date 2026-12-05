import { ArrowRight, Car, Gauge, History, MapPin, MessageSquareText, MousePointerClick, Tags, Wrench } from 'lucide-react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { api, AREAS, session, type Area, type Diagnostico } from '../api'
import Avaliacoes from '../components/Avaliacoes'
import Resultado from '../components/Resultado'
import { Logo } from '../ui'

const Carro3D = lazy(() => import('../three/Carro3D'))

const passos = [
  { Icone: MousePointerClick, titulo: 'Aponte a parte', texto: 'Clique no carro ou escolha onde está o problema. Se não souber, tudo bem.' },
  { Icone: MessageSquareText, titulo: 'Conte o sintoma', texto: 'Barulho, fumaça, luz no painel, cheiro. Do jeito que você falaria para um amigo.' },
  { Icone: Gauge, titulo: 'Receba o diagnóstico', texto: 'Causas prováveis, urgência, uma faixa de preço e o que fazer agora.' },
]

const recursos = [
  { Icone: History, titulo: 'Histórico por carro', texto: 'Cada diagnóstico fica salvo no carro certo, com data e relato.' },
  { Icone: Tags, titulo: 'Preço médio de peças', texto: 'Compare o orçamento com o que outros motoristas pagaram.' },
  { Icone: MapPin, titulo: 'Oficinas por especialidade', texto: 'Freios, elétrica, pneus: encontre quem resolve o seu problema.' },
]

const exemplos = ['Saiu fumaça do capô', 'Chiado quando piso no freio', 'O carro não liga de manhã', 'O volante está vibrando']

export default function Inicio() {
  const destino = session.get() ? '/carros' : '/entrar'
  const [area, setArea] = useState<Area | null>(null)
  const [descricao, setDescricao] = useState('')
  const [resultado, setResultado] = useState<Diagnostico | null>(null)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const campo = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const entrada = new IntersectionObserver(
      (itens) => itens.forEach((i) => { if (i.isIntersecting) { i.target.classList.add('in'); entrada.unobserve(i.target) } }),
      { threshold: 0.15 }
    )
    document.querySelectorAll('.rv').forEach((el) => entrada.observe(el))
    const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = reduzido ? null : new Lenis({ autoRaf: true, lerp: 0.09, anchors: true })
    return () => { entrada.disconnect(); lenis?.destroy() }
  }, [])

  function escolherNoCarro(a: Area) {
    setArea(a)
    document.getElementById('diagnostico')?.scrollIntoView({ behavior: 'smooth' })
    setTimeout(() => campo.current?.focus({ preventScroll: true }), 700)
  }

  async function diagnosticar(e: FormEvent) {
    e.preventDefault()
    setEnviando(true)
    setErro('')
    try {
      setResultado(await api<Diagnostico>('/diagnosticar', 'POST', { descricao, area }))
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  const chip = (ativo: boolean) =>
    `rounded-full border px-3.5 py-2 text-sm font-bold transition ${ativo ? 'border-laranja bg-laranja text-brand-900' : 'border-white/20 text-white/80 hover:border-white/50 hover:text-white'}`

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-20 text-white">
        <nav className="mx-3 flex max-w-5xl items-center gap-6 rounded-full border border-white/15 bg-brand-900/75 py-2 pr-2 pl-4 text-sm font-semibold shadow-xl backdrop-blur-md lg:mx-auto">
          <span className="max-sm:[&>span>span]:hidden"><Logo claro /></span>
          <div className="ml-auto hidden gap-6 md:flex">
            <a href="#diagnostico" className="hover:text-ciano">Diagnóstico</a>
            <a href="#como-funciona" className="hover:text-ciano">Como funciona</a>
            <a href="#recursos" className="hover:text-ciano">Recursos</a>
            <a href="#avaliacoes" className="hover:text-ciano">Avaliações</a>
          </div>
          <Link to={destino} className="btn-ghost ml-auto md:ml-0">{session.get() ? 'Meus carros' : 'Entrar'}</Link>
        </nav>
      </header>

      <main>
        <section className="relative isolate overflow-hidden bg-brand-900 text-white">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_70%_55%,rgb(27_77_255/0.45),transparent_55%)]" aria-hidden />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
          <div className="wrap grid min-h-svh items-center gap-6 pt-28 pb-10 lg:grid-cols-[1fr_1.15fr] lg:pt-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold backdrop-blur">
                <Wrench className="size-3.5 text-laranja" /> Diagnóstico preliminar do seu carro
              </p>
              <h1 className="mt-5 max-w-xl text-4xl leading-[1.05] font-bold sm:text-6xl">
                O carro deu sinal? <span className="text-ciano">A gente descomplica.</span>
              </h1>
              <p className="mt-6 max-w-lg text-lg text-white/80">
                Conte o que está acontecendo e veja as causas prováveis, a urgência e quanto pode custar, antes de ir à oficina.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="#diagnostico" className="btn-acento">Testar agora <ArrowRight className="size-4" /></a>
                <Link to={destino} className="btn-ghost">{session.get() ? 'Meus carros' : 'Criar conta grátis'}</Link>
              </div>
            </div>
            <div className="relative h-[22rem] sm:h-[30rem] lg:h-[36rem]">
              <Suspense fallback={<div className="grid size-full place-items-center"><Car className="size-16 animate-pulse text-white/30" /></div>}>
                <Carro3D area={area} onEscolher={escolherNoCarro} />
              </Suspense>
              <p className="pointer-events-none absolute inset-x-0 bottom-2 flex items-center justify-center gap-2 text-xs font-semibold text-white/60">
                <MousePointerClick className="size-4" /> Clique em uma parte do carro · arraste para girar
              </p>
            </div>
          </div>
        </section>

        <section id="diagnostico" className="bg-brand-900 pb-24 text-white">
          <div className="wrap grid gap-6 lg:grid-cols-2">
            <form onSubmit={diagnosticar} className="rv rounded-4xl border border-white/10 bg-white/5 p-6 backdrop-blur sm:p-8">
              <p className="eyebrow text-ciano">Teste grátis</p>
              <h2 className="titulo">Onde está o problema?</h2>
              <fieldset className="mt-6">
                <legend className="mb-3 text-sm font-semibold text-white/70">Parte do carro</legend>
                <div className="flex flex-wrap gap-2">
                  <button type="button" aria-pressed={area === null} onClick={() => setArea(null)} className={chip(area === null)}>Não sei</button>
                  {(Object.entries(AREAS) as [Area, string][]).map(([codigo, nome]) => (
                    <button key={codigo} type="button" aria-pressed={area === codigo} onClick={() => setArea(codigo)} className={chip(area === codigo)}>{nome}</button>
                  ))}
                </div>
              </fieldset>
              <label className="mt-6 block text-sm font-semibold text-white/70">
                O que está acontecendo?
                <textarea ref={campo} value={descricao} onChange={(e) => setDescricao(e.target.value)} required maxLength={500} rows={3}
                  placeholder="Ex.: ouço um chiado quando piso no freio"
                  className="mt-2 w-full resize-none rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-base text-white placeholder:text-white/40 focus:border-ciano" />
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {exemplos.map((ex) => (
                  <button key={ex} type="button" onClick={() => setDescricao(ex)} className="rounded-full bg-white/8 px-3 py-1.5 text-xs font-semibold text-white/70 transition hover:bg-white/15 hover:text-white">“{ex}”</button>
                ))}
              </div>
              {erro && <p role="alert" className="mt-4 text-sm font-semibold text-rose-300">{erro}</p>}
              <button className="btn-acento mt-6 w-full" disabled={enviando}>{enviando ? 'Analisando…' : 'Diagnosticar'}</button>
            </form>

            <div className="rv rounded-4xl bg-white p-6 text-ink shadow-2xl sm:p-8">
              {resultado ? (
                <>
                  <Resultado d={resultado} />
                  <p className="mt-5 text-xs text-slate-500">Diagnóstico preliminar e faixa de preço ilustrativa. Confirme sempre com um mecânico.</p>
                  <Link to={destino} className="btn mt-5 w-full">Salvar no histórico do meu carro <ArrowRight className="size-4" /></Link>
                </>
              ) : (
                <div className="grid h-full place-items-center py-10 text-center">
                  <div>
                    <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-100 text-brand-500"><Gauge className="size-8" /></span>
                    <h3 className="mt-4 text-xl font-bold">O resultado aparece aqui</h3>
                    <p className="mx-auto mt-2 max-w-xs text-sm text-slate-500">Escolha a parte do carro, descreva o sintoma e clique em Diagnosticar.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section id="como-funciona" className="wrap py-24">
          <p className="eyebrow">Como funciona</p>
          <h2 className="titulo">Três passos, nenhuma burocracia</h2>
          <ol className="rv mt-10 grid gap-5 md:grid-cols-3">
            {passos.map(({ Icone, titulo, texto }, i) => (
              <li key={titulo} className="card relative overflow-hidden">
                <span className="absolute -top-4 right-2 font-display text-8xl font-bold text-brand-500/8" aria-hidden>{i + 1}</span>
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-500 text-white"><Icone className="size-6" /></span>
                <h3 className="mt-5 text-lg font-bold">{titulo}</h3>
                <p className="mt-2 text-sm text-slate-600">{texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="recursos" className="bg-brand-100/60 py-24">
          <div className="wrap">
            <p className="eyebrow">Com uma conta</p>
            <h2 className="titulo">Tudo do seu carro em um lugar</h2>
            <div className="rv mt-10 grid gap-5 md:grid-cols-3">
              {recursos.map(({ Icone, titulo, texto }) => (
                <Link key={titulo} to={destino} className="card group transition hover:-translate-y-1">
                  <Icone className="size-7 text-laranja" />
                  <h3 className="mt-4 text-lg font-bold">{titulo}</h3>
                  <p className="mt-2 text-sm text-slate-600">{texto}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-500">
                    Acessar <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <Avaliacoes />
      </main>

      <footer className="bg-brand-900 text-sm text-white/70">
        <div className="wrap">
          <div className="relative isolate grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
            <p className="pointer-events-none absolute inset-0 -z-10 grid place-items-center font-display text-[clamp(3.5rem,11vw,10rem)] leading-none font-bold text-white/[0.04] select-none" aria-hidden>
              Descomplica
            </p>
            <div>
              <Logo claro />
              <p className="mt-4 max-w-xs">Diagnóstico preliminar, histórico do carro e preço médio de peças.</p>
            </div>
            <nav aria-label="Seções">
              <p className="mb-3 font-bold text-white">Explore</p>
              <ul className="grid gap-2">
                {[['#diagnostico', 'Diagnóstico'], ['#como-funciona', 'Como funciona'], ['#recursos', 'Recursos'], ['#avaliacoes', 'Avaliações']].map(([href, nome]) => (
                  <li key={href}><a href={href} className="transition hover:text-ciano">{nome}</a></li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Conta">
              <p className="mb-3 font-bold text-white">Conta</p>
              <ul className="grid gap-2">
                <li><Link to={destino} className="transition hover:text-ciano">{session.get() ? 'Meus carros' : 'Entrar'}</Link></li>
                <li><Link to="/entrar" className="transition hover:text-ciano">Criar conta</Link></li>
              </ul>
            </nav>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-6 text-xs">
            <p>© {new Date().getFullYear()} Descomplica Auto · projeto acadêmico, sem vínculo com seguradoras</p>
            <a href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }} className="inline-flex min-h-11 items-center gap-1.5 font-bold transition hover:text-white">
              Voltar ao topo <ArrowRight className="size-3.5 -rotate-90" />
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}
