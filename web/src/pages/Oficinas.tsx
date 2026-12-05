import { MapPin, Phone, Wrench } from 'lucide-react'
import { type Oficina } from '../api'
import { Estado, useApi } from '../ui'

export default function Oficinas() {
  const { data, error } = useApi<Oficina[]>('/oficinas')

  return (
    <section>
      <p className="eyebrow">Oficinas</p>
      <h1 className="titulo">Onde consertar</h1>
      <p className="mt-2 mb-6 text-sm text-slate-500">Oficinas fictícias, só para demonstração.</p>
      {!data ? <Estado error={error} /> : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.map((o) => (
            <li key={o.id} className="card grid gap-3">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-bold">{o.nome}</h2>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-600"><Wrench className="size-3.5" />{o.especialidade}</span>
              </div>
              <p className="flex gap-2 text-sm text-slate-600"><MapPin className="size-4 shrink-0 text-laranja" />{o.endereco}</p>
              <p className="flex gap-2 text-sm text-slate-600"><Phone className="size-4 shrink-0 text-laranja" />{o.telefone}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
