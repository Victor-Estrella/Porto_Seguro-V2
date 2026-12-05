import { ArrowRight, Car, Check, CircleDot, CircleHelp, Cog, Disc3, Gauge, History, MapPin, MessageSquareText, MousePointerClick, ScanSearch, Sparkles, Tags, Thermometer, Wind, Wrench, Zap, type LucideIcon } from 'lucide-react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { api, ApiIndisponivel, AREAS, session, type Area, type Diagnostico } from '../api'
import Avaliacoes from '../components/Avaliacoes'
import Resultado from '../components/Resultado'
import { diagnosticarLocal } from '../diagnostico'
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

const ICONES: Record<Area, LucideIcon> = { motor: Cog, arrefecimento: Thermometer, freios: Disc3, pneus: CircleDot, eletrica: Zap, escapamento: Wind }

const exemplos = ['Saiu fumaça do capô', 'Chiado quando piso no freio', 'O carro não liga de manhã', 'O volante está vibrando']

function Passo({ n, feito }: { n: number; feito: boolean }) {
  return (
    <span className={`grid size-6 place-items-center rounded-full text-xs font-bold transition ${feito ? 'bg-laranja text-brand-900' : 'bg-white/10 text-white/60'}`}>
      {feito ? <Check className="size-3.5" strokeWidth={3} /> : n}
    </span>
  )
}

function BotaoArea({ ativo, Icone, nome, onClick, largo = false }: { ativo: boolean; Icone: LucideIcon; nome: string; onClick: () => void; largo?: boolean }) {
  return (
    <button type="button" aria-pressed={ativo} onClick={onClick}
      className={`flex items-center justify-center gap-1.5 rounded-2xl ${largo ? 'col-span-full min-h-12 flex-row' : 'min-h-20 flex-col'} border px-2 py-3 text-center text-xs font-bold transition ${ativo ? 'border-laranja bg-laranja/15 text-white shadow-[0_0_0_1px_var(--color-laranja)]' : 'border-white/10 bg-white/[0.03] text-white/70 hover:-translate-y-0.5 hover:border-white/30 hover:text-white'}`}>
      <Icone className={`size-5 ${ativo ? 'text-laranja' : ''}`} />
      {nome}
    </button>
  )
}

function Item({ feito, texto }: { feito: boolean; texto: string }) {
  return (
    <li className={`flex min-w-0 items-center gap-3 rounded-2xl border px-4 py-3 transition ${feito ? 'border-white/25 bg-white/15 text-white backdrop-blur' : 'border-dashed border-white/30 text-white/70'}`}>
      <span className={`grid size-5 shrink-0 place-items-center rounded-full ${feito ? 'bg-laranja text-brand-900' : 'border border-white/40'}`}>{feito && <Check className="size-3" strokeWidth={3} />}</span>
      <span className="min-w-0 truncate">{texto}</span>
    </li>
  )
}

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
      // sem API publicada, as mesmas regras rodam aqui no navegador
      if (err instanceof ApiIndisponivel) setResultado(diagnosticarLocal(descricao, area))
      else setErro((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }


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
          <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-b from-transparent to-brand-900" aria-hidden />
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

        <section id="diagnostico" className="relative isolate overflow-hidden bg-brand-900 pt-6 pb-28 text-white">
          <div className="absolute top-1/3 left-1/2 -z-10 h-96 w-[60rem] max-w-full -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl" aria-hidden />
          <div className="wrap">
            <div className="rv mb-10 text-center">
              <p className="eyebrow text-ciano">Teste grátis, sem cadastro</p>
              <h2 className="titulo">Onde está o problema?</h2>
              <p className="mx-auto mt-3 max-w-lg text-white/70">Escolha a parte, conte o sintoma e veja o diagnóstico na hora.</p>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
              <form onSubmit={diagnosticar} className="rv rounded-4xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur sm:p-8">
                <fieldset>
                  <legend className="mb-3 flex items-center gap-2 text-sm font-bold"><Passo n={1} feito /> Parte do carro</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {(Object.entries(AREAS) as [Area, string][]).map(([codigo, nome]) => (
                      <BotaoArea key={codigo} ativo={area === codigo} Icone={ICONES[codigo]} nome={nome} onClick={() => setArea(codigo)} />
                    ))}
                    <BotaoArea largo ativo={area === null} Icone={CircleHelp} nome="Não sei, descubra pelo relato" onClick={() => setArea(null)} />
                  </div>
                </fieldset>
                <label className="mt-7 block">
                  <span className="mb-3 flex items-center gap-2 text-sm font-bold"><Passo n={2} feito={descricao.trim().length > 0} /> O que está acontecendo?</span>
                  <span className="relative block">
                    <textarea ref={campo} value={descricao} onChange={(e) => setDescricao(e.target.value)} required maxLength={500} rows={3}
                      placeholder="Ex.: ouço um chiado quando piso no freio"
                      className="w-full resize-none rounded-2xl border border-white/15 bg-brand-900/60 px-4 py-3 pb-7 text-base text-white transition placeholder:text-white/35 focus:border-ciano focus:bg-brand-900" />
                    <span className="pointer-events-none absolute right-4 bottom-3 text-xs text-white/40">{descricao.length}/500</span>
                  </span>
                </label>
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-white/50"><Sparkles className="size-3.5 text-laranja" /> Experimente:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {exemplos.map((ex) => (
                    <button key={ex} type="button" onClick={() => setDescricao(ex)} className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-semibold text-white/70 transition hover:border-ciano/60 hover:text-white">{ex}</button>
                  ))}
                </div>
                {erro && <p role="alert" className="mt-4 text-sm font-semibold text-rose-300">{erro}</p>}
                <button className="btn-acento mt-7 w-full py-3.5 text-base disabled:opacity-40" disabled={enviando || !descricao.trim()}>
                  {enviando ? 'Analisando…' : <>Diagnosticar <ArrowRight className="size-4" /></>}
                </button>
              </form>

              <div className="rv relative overflow-hidden rounded-4xl" aria-live="polite">
                {resultado && !enviando ? (
                  <div key={resultado.titulo + resultado.preco_min} className="surgir h-full rounded-4xl bg-white p-6 text-ink sm:p-8">
                    <Resultado d={resultado} />
                    <p className="mt-5 text-xs text-slate-500">Diagnóstico preliminar e faixa de preço ilustrativa. Confirme sempre com um mecânico.</p>
                    <Link to={destino} className="btn mt-5 w-full">Salvar no histórico do meu carro <ArrowRight className="size-4" /></Link>
                  </div>
                ) : (
                  <div className="relative flex h-full min-h-96 flex-col justify-between overflow-hidden rounded-4xl bg-linear-to-br from-brand-500 via-brand-600 to-[#0b2590] p-6 shadow-2xl shadow-brand-500/30 sm:p-8">
                    <div className="absolute -top-24 -right-24 -z-0 size-72 rounded-full bg-ciano/40 blur-3xl" aria-hidden />
                    <Gauge className="pointer-events-none absolute -right-10 bottom-24 size-64 text-white/[0.07]" strokeWidth={1.25} aria-hidden />
                    {enviando && <div className="varredura pointer-events-none absolute inset-x-0 h-24 bg-linear-to-b from-transparent via-white/25 to-transparent" aria-hidden />}
                    <div>
                      <span className={`relative grid size-14 place-items-center rounded-2xl bg-white/15 shadow-inner ${enviando ? 'animate-pulse text-white' : 'text-laranja'}`}><ScanSearch className="size-7" /></span>
                      <h3 className="relative mt-5 text-2xl font-bold">{enviando ? 'Analisando o relato…' : 'Prévia do diagnóstico'}</h3>
                      <p className="relative mt-2 text-sm text-white/80">O resultado aparece aqui com causas prováveis, urgência e faixa de preço.</p>
                    </div>
                    <ul className="relative mt-8 grid gap-3 text-sm">
                      <Item feito texto={area ? `Parte: ${AREAS[area]}` : 'Parte: vamos descobrir pelo relato'} />
                      <Item feito={descricao.trim().length > 0} texto={descricao.trim() ? `Sintoma: “${descricao.trim().slice(0, 48)}${descricao.trim().length > 48 ? '…' : ''}”` : 'Sintoma: descreva ao lado'} />
                      <Item feito={false} texto="Clique em Diagnosticar" />
                    </ul>
                  </div>
                )}
              </div>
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
