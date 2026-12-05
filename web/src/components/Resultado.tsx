import { CircleAlert, CircleCheck, Wrench } from 'lucide-react'
import { AREAS, reais, type Area, type Diagnostico } from '../api'

/** Cartão com o diagnóstico: título, urgência, causas, faixa de preço e o que fazer. */
export default function Resultado({ d, escuro = false }: { d: Diagnostico; escuro?: boolean }) {
  const alta = d.urgencia === 'alta'
  const suave = escuro ? 'text-white/70' : 'text-slate-500'
  return (
    <article className="grid gap-4" aria-live="polite">
      <div className="flex flex-wrap items-center gap-2">
        {d.area && <span className={`rounded-full px-3 py-1 text-xs font-bold ${escuro ? 'bg-white/10' : 'bg-brand-100 text-brand-600'}`}>{AREAS[d.area as Area]}</span>}
        {d.preco_max > 0 && (
          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${alta ? 'bg-rose-500 text-white' : 'bg-amber-300 text-amber-950'}`}>
            {alta ? <CircleAlert className="size-3.5" /> : <CircleCheck className="size-3.5" />}
            {alta ? 'Urgência alta' : 'Urgência média'}
          </span>
        )}
      </div>
      <h3 className="text-xl font-bold">{d.titulo}</h3>
      <div>
        <p className={`text-xs font-bold tracking-wider uppercase ${suave}`}>Causas prováveis</p>
        <ul className="mt-2 grid gap-1.5 text-sm">
          {d.causas.map((c) => <li key={c} className="flex gap-2"><Wrench className="mt-0.5 size-4 shrink-0 text-laranja" />{c}</li>)}
        </ul>
      </div>
      {d.preco_max > 0 && (
        <p className="text-sm">
          <span className={`block text-xs font-bold tracking-wider uppercase ${suave}`}>Faixa de preço ilustrativa</span>
          <span className="font-display text-2xl font-bold">{reais(d.preco_min)} – {reais(d.preco_max)}</span>
        </p>
      )}
      <p className={`rounded-2xl p-4 text-sm ${escuro ? 'bg-white/8' : 'bg-brand-50'}`}>{d.orientacao}</p>
    </article>
  )
}
