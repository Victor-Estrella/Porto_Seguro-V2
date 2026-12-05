import { ArrowLeft, Gauge, ShieldCheck, Wrench } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { api, session } from '../api'
import { Form, Logo } from '../ui'

const vantagens = [
  { Icone: Gauge, texto: 'Diagnóstico preliminar em segundos' },
  { Icone: Wrench, texto: 'Histórico de cada carro em um lugar só' },
  { Icone: ShieldCheck, texto: 'Preço médio de peças antes do orçamento' },
]

export default function Entrar() {
  const [novo, setNovo] = useState(false)
  const navigate = useNavigate()

  return (
    <main className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative isolate hidden flex-col justify-between overflow-hidden bg-brand-900 p-10 text-white lg:flex">
        <div className="absolute -right-24 -bottom-24 -z-10 size-[30rem] rounded-full border-[3rem] border-brand-500/30" aria-hidden />
        <div className="absolute top-1/3 -left-16 -z-10 size-64 rounded-full bg-ciano/20 blur-3xl" aria-hidden />
        <Link to="/"><Logo claro /></Link>
        <div>
          <p className="max-w-md font-display text-4xl leading-tight font-bold">O carro deu sinal? <span className="text-ciano">Descomplica.</span></p>
          <ul className="mt-8 grid gap-4">
            {vantagens.map(({ Icone, texto }) => (
              <li key={texto} className="flex items-center gap-3 text-white/85">
                <span className="grid size-10 place-items-center rounded-xl bg-white/10"><Icone className="size-5 text-laranja" /></span>{texto}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-white/50">Projeto acadêmico. Os diagnósticos são preliminares e não substituem um mecânico.</p>
      </aside>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-ink">
            <ArrowLeft className="size-4" /> Voltar
          </Link>
          <h1 className="mt-6 text-3xl font-bold">{novo ? 'Criar conta' : 'Bem-vindo de volta'}</h1>
          <p className="mt-2 mb-6 text-sm text-slate-500">{novo ? 'Leva menos de um minuto.' : 'Entre para ver os seus carros.'}</p>
          <Form
            key={String(novo)}
            botao={novo ? 'Criar conta' : 'Entrar'}
            campos={[
              ...(novo ? [{ name: 'name', label: 'Nome' }] : []),
              { name: 'email', label: 'E-mail', type: 'email' },
              { name: 'password', label: 'Senha', type: 'password', minLength: novo ? 8 : undefined },
            ]}
            onSubmit={async (v) => {
              const r = await api<{ token: string }>(novo ? '/register' : '/login', 'POST', v)
              session.set(r.token)
              navigate('/carros')
            }}
          >
            <button type="button" className="text-sm font-bold text-brand-500" onClick={() => setNovo(!novo)}>
              {novo ? 'Já tenho conta' : 'Criar uma conta'}
            </button>
          </Form>
        </div>
      </div>
    </main>
  )
}
