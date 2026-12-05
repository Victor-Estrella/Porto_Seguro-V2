import { Car, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, numero, type Carro } from '../api'
import { Estado, Form, useApi } from '../ui'
import { camposCarro } from './campos'

export default function Carros() {
  const { data, error, reload } = useApi<Carro[]>('/carros')

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_20rem]">
      <section>
        <p className="eyebrow">Garagem</p>
        <h1 className="titulo mb-6">Meus carros</h1>
        {!data ? <Estado error={error} /> : data.length === 0 ? (
          <p className="text-slate-500">Cadastre o primeiro carro ao lado para pedir um diagnóstico.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {data.map((c) => (
              <li key={c.id}>
                <Link to={`/carros/${c.id}`} className="card group flex h-full items-center gap-4 transition hover:-translate-y-1 hover:border-brand-500/40">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand-500"><Car className="size-7" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg font-bold">{c.marca} {c.modelo}</p>
                    <p className="text-sm text-slate-500">{c.ano} · {numero(c.quilometragem)} km</p>
                    <p className="mt-1 text-xs font-bold text-brand-500">
                      {c.diagnosticos_count ? `${c.diagnosticos_count} diagnóstico${c.diagnosticos_count > 1 ? 's' : ''}` : 'Sem diagnósticos'}
                    </p>
                  </div>
                  <ChevronRight className="size-5 text-slate-400 transition group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <aside className="card self-start">
        <h2 className="mb-4 text-lg font-bold">Novo carro</h2>
        <Form botao="Cadastrar" campos={camposCarro()} onSubmit={async (v) => { await api('/carros', 'POST', v); reload() }} />
      </aside>
    </div>
  )
}
