import { useState } from 'react'
import { api, reais, type Peca } from '../api'
import { Estado, Form, useApi } from '../ui'

export default function Pecas() {
  const { data, error, reload } = useApi<Peca[]>('/pecas')
  const [busca, setBusca] = useState('')
  const lista = data?.filter((p) => p.nome.toLowerCase().includes(busca.trim().toLowerCase()))

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_20rem]">
      <section className="min-w-0">
        <p className="eyebrow">Peças</p>
        <h1 className="titulo">Quanto custa?</h1>
        <p className="mt-2 mb-6 text-sm text-slate-500">Média dos preços informados pelos usuários. Use para comparar com o orçamento da oficina.</p>
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar peça" aria-label="Buscar peça" className="input mt-0 mb-4 max-w-xs bg-white" />
        {!lista ? <Estado error={error} /> : lista.length === 0 ? <p className="text-slate-500">Nenhuma peça encontrada.</p> : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {lista.map((p) => (
              <li key={p.nome} className="card p-5">
                <p className="font-bold">{p.nome}</p>
                <p className="mt-1 font-display text-2xl font-bold text-brand-500">{reais(p.media)}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {p.informes} preço{p.informes > 1 ? 's' : ''} informado{p.informes > 1 ? 's' : ''} · de {reais(p.menor)} a {reais(p.maior)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <aside className="card self-start">
        <h2 className="mb-1 text-lg font-bold">Informar um preço</h2>
        <p className="mb-4 text-sm text-slate-500">Pagou por uma peça? Ajude outros motoristas.</p>
        <Form botao="Enviar preço" campos={[
          { name: 'nome', label: 'Peça', placeholder: 'Ex.: Pastilha de freio' },
          { name: 'preco', label: 'Preço (R$)', type: 'number', min: 0.01, step: '0.01' },
        ]} onSubmit={async (v) => { await api('/pecas', 'POST', v); reload() }} />
      </aside>
    </div>
  )
}
