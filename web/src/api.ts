export type Diagnostico = {
  id?: number; descricao?: string; area: string | null; titulo: string; causas: string[]
  urgencia: 'alta' | 'media'; preco_min: number; preco_max: number; orientacao: string; created_at?: string
}
export type Carro = {
  id: number; marca: string; modelo: string; ano: number; quilometragem: number
  diagnosticos_count?: number; diagnosticos?: Diagnostico[]
}
export type Peca = { nome: string; informes: number; media: number; menor: number; maior: number }
export type Oficina = { id: number; nome: string; endereco: string; telefone: string; especialidade: string }
export type Avaliacao = { id: number; nome: string; mensagem: string; nota: number }

/** Partes do carro: código da API e nome mostrado. */
export const AREAS = {
  motor: 'Motor', arrefecimento: 'Arrefecimento', freios: 'Freios',
  pneus: 'Pneus e suspensão', eletrica: 'Parte elétrica', escapamento: 'Escapamento',
} as const
export type Area = keyof typeof AREAS

/**
 * O site pode estar publicado sem a API (ex.: só o front na Vercel).
 * Nesse caso as telas caem no modo de demonstração em vez de mostrar erro.
 */
export class ApiIndisponivel extends Error {
  constructor() {
    super('Isso só funciona rodando o projeto localmente: a API não está publicada nesta demonstração.')
  }
}

const KEY = 'descomplica_token'
export const session = {
  get: () => localStorage.getItem(KEY),
  set: (token: string) => localStorage.setItem(KEY, token),
  clear: () => localStorage.removeItem(KEY),
}

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = session.get()
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => null)

  if (!res) throw new ApiIndisponivel()
  // sem API publicada, o servidor do site responde texto ou HTML no lugar de JSON
  const json = res.headers.get('content-type')?.includes('application/json')
  // a Vercel responde rotas inexistentes com um 404 próprio, até em JSON
  if ((!json && res.status !== 204) || res.headers.has('x-vercel-error')) throw new ApiIndisponivel()
  if (res.status === 401 && token) {
    session.clear()
    location.assign('/entrar')
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    if (res.status === 422) throw new Error(Object.values<string[]>(data?.errors ?? {}).flat()[0] ?? 'Confira os campos.')
    if (res.status === 404) throw new Error('Registro não encontrado.')
    if (res.status === 429) throw new Error('Muitas tentativas. Aguarde um minuto.')
    throw new Error('Algo deu errado na API.')
  }
  return (res.status === 204 ? undefined : await res.json()) as T
}

export const numero = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 0 })
export const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })
export const dataBR = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/')
