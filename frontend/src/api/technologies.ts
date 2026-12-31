import { request } from './client'

export type TechnologyRef = {
  id: number
  name: string
}

// version は使っているバージョン(未設定なら null)
export type Technology = TechnologyRef & {
  version: string | null
}

export type TechnologyInput = Pick<Technology, 'name' | 'version'>

const base = (projectId: number) => `/projects/${projectId}/technologies`

// 名前順
export const fetchTechnologies = (projectId: number) => request<Technology[]>(base(projectId))

export const createTechnology = (projectId: number, input: TechnologyInput) =>
  request<Technology>(base(projectId), { method: 'POST', body: input })

export const updateTechnology = (projectId: number, id: number, input: TechnologyInput) =>
  request<Technology>(`${base(projectId)}/${id}`, { method: 'PATCH', body: input })

export const deleteTechnology = (projectId: number, id: number) =>
  request<void>(`${base(projectId)}/${id}`, { method: 'DELETE' })
