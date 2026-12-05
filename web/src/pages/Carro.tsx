import { useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, dataBR, numero, type Carro as Dados } from '../api'
import Resultado from '../components/Resultado'
import { Confirmacao } from '../controles'
import { Estado, Form, useApi } from '../ui'
import { camposCarro, codigoArea, NAO_SEI, opcoesArea } from './campos'

export default function Carro() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, error, reload } = useApi<Dados>(`/carros/${id}`)
  const confirmacao = useRef<HTMLDialogElement>(null)
  if (!data) return <Estado error={error} />

  const [ultimo, ...anteriores] = data.diagnosticos ?? []

  async function excluir() {
    await api(`/carros/${id}`, 'DELETE')
    navigate('/carros')
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div>
        <Link to="/carros" className="text-sm font-semibold text-slate-500 hover:text-ink">← Meus carros</Link>
        <h1 className="titulo">{data.marca} {data.modelo}</h1>
        <p className="text-sm text-slate-500">{data.ano} · {numero(data.quilometragem)} km</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
        <section className="card self-start">
          <h2 className="mb-4 text-lg font-bold">O que está acontecendo?</h2>
          <Form botao="Diagnosticar" campos={[
            { name: 'descricao', label: 'Descreva o problema', type: 'textarea', max: 500, placeholder: 'Ex.: ouço um chiado quando piso no freio' },
            { name: 'area', label: 'Parte do carro', options: opcoesArea, value: NAO_SEI },
          ]} onSubmit={async (v) => {
            await api(`/carros/${id}/diagnosticos`, 'POST', { descricao: v.descricao, area: codigoArea(v.area) })
            reload()
          }} />
        </section>
        <section className="card">
          <h2 className="mb-4 text-lg font-bold">Último diagnóstico</h2>
          {ultimo ? (
            <>
              <p className="mb-4 text-sm text-slate-500">“{ultimo.descricao}” · {dataBR(ultimo.created_at!)}</p>
              <Resultado d={ultimo} />
            </>
          ) : <p className="text-sm text-slate-500">Descreva um sintoma ao lado para receber o primeiro diagnóstico.</p>}
        </section>
      </div>

      {anteriores.length > 0 && (
        <section className="card">
          <h2 className="mb-4 text-lg font-bold">Histórico</h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {anteriores.map((d) => (
              <li key={d.id} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-3">
                <span><b>{d.titulo}</b> <span className="text-slate-500">— “{d.descricao}”</span></span>
                <span className="text-slate-500">{dataBR(d.created_at!)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <details className="card">
        <summary className="font-bold">Editar ou excluir carro</summary>
        <div className="mt-4 grid max-w-sm gap-3">
          <Form key={JSON.stringify(camposCarro(data))} botao="Salvar alterações" campos={camposCarro(data)}
            onSubmit={async (v) => { await api(`/carros/${id}`, 'PUT', v); reload() }} />
          <button onClick={() => confirmacao.current?.showModal()} className="btn-ghost text-rose-600">Excluir carro</button>
        </div>
      </details>

      <Confirmacao dialogo={confirmacao} titulo="Excluir carro?" acao="Excluir" onConfirmar={excluir}
        texto={`O ${data.marca} ${data.modelo} e todos os diagnósticos dele serão apagados. Não dá para desfazer.`} />
    </div>
  )
}
