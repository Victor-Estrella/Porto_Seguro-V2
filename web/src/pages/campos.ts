import { AREAS, type Carro } from '../api'
import type { Campo } from '../ui'

export const camposCarro = (c?: Carro): Campo[] => [
  { name: 'marca', label: 'Marca', value: c?.marca, placeholder: 'Ex.: Volkswagen' },
  { name: 'modelo', label: 'Modelo', value: c?.modelo, placeholder: 'Ex.: Gol 1.0' },
  { name: 'ano', label: 'Ano', type: 'number', min: 1950, max: new Date().getFullYear() + 1, value: c?.ano },
  { name: 'quilometragem', label: 'Quilometragem', type: 'number', min: 0, value: c?.quilometragem },
]

export const NAO_SEI = 'Não sei'
export const opcoesArea = [NAO_SEI, ...Object.values(AREAS)]
/** Converte o nome mostrado no select para o código da API. */
export const codigoArea = (nome?: string) => Object.entries(AREAS).find(([, n]) => n === nome)?.[0] ?? null
