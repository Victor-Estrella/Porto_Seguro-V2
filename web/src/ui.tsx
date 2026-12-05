import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { ApiIndisponivel, api } from './api'
import logo from './assets/logo.svg'
import { CampoData, Selecao } from './controles'

/** Busca com estados de carregando e erro, para nenhuma tela ficar em branco. */
export function useApi<T>(path: string) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState('')
  const [indisponivel, setIndisponivel] = useState(false)
  const reload = useCallback(() => {
    api<T>(path).then(
      (d) => { setData(d); setError(''); setIndisponivel(false) },
      (e: Error) => { setError(e.message); setIndisponivel(e instanceof ApiIndisponivel) }
    )
  }, [path])
  useEffect(reload, [reload])
  return { data, error, indisponivel, reload }
}

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl font-bold ${claro ? 'text-white' : 'text-brand-900'}`}>
      <img src={logo} alt="" className="size-9" />
      <span>Descomplica <span className={claro ? 'text-ciano' : 'text-brand-500'}>Auto</span></span>
    </span>
  )
}

export function Estado({ error }: { error: string }) {
  return <p role={error ? 'alert' : 'status'} className={error ? 'text-rose-600' : 'text-slate-500'}>{error || 'Carregando…'}</p>
}

export type Campo = {
  name: string; label: string; type?: string; options?: string[]; value?: string | number
  required?: boolean; placeholder?: string; min?: number; max?: string | number; minLength?: number; step?: string
}

export function Form({ campos, botao, onSubmit, children }: {
  campos: Campo[]; botao: string; children?: ReactNode
  onSubmit: (values: Record<string, string>) => Promise<unknown>
}) {
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [versao, setVersao] = useState(0) // recria os campos personalizados após salvar

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const dados = new FormData(form)
    // os campos de data são próprios, então o obrigatório é conferido aqui
    const semData = campos.find((c) => c.type === 'date' && c.required !== false && !dados.get(c.name))
    if (semData) return setErro(`Preencha o campo "${semData.label}".`)
    setEnviando(true)
    setErro('')
    try {
      await onSubmit(Object.fromEntries(dados) as Record<string, string>)
      form.reset()
      setVersao((v) => v + 1)
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} className="grid gap-3">
      {campos.map(({ label, options, value, required = true, ...campo }) => {
        const chave = `${campo.name}-${versao}`
        if (options || campo.type === 'date') return (
          <div key={chave} className="label">
            {label}
            {options
              ? <Selecao name={campo.name} rotulo={label} options={options} value={value as string | undefined} />
              : <CampoData name={campo.name} rotulo={label} value={value as string | undefined} max={campo.max as string | undefined} />}
          </div>
        )
        return (
          <label key={campo.name} className="label">
            {label}
            {campo.type === 'textarea'
              ? <textarea name={campo.name} required={required} maxLength={campo.max as number | undefined} rows={3} defaultValue={value} placeholder={campo.placeholder} className="input resize-none" />
              : <input {...campo} required={required} defaultValue={value} className="input" />}
          </label>
        )
      })}
      {erro && <p role="alert" className="text-sm font-semibold text-rose-600">{erro}</p>}
      <button className="btn" disabled={enviando}>{enviando ? 'Enviando…' : botao}</button>
      {children}
    </form>
  )
}
