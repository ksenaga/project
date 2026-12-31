import { conflict, notFound } from '../errors/HttpError'
import * as technologyRepository from '../repositories/technologyRepository'
import type { Technology, TechnologyInput } from '../types/technology'
import type { AuthUser } from '../types/user'
import { ensureProjectAccess } from './projectAccess'

// 技術の閲覧・追加・編集・削除はプロジェクトメンバー全員(管理者は全プロジェクト)ができる

const technologyNotFound = () => notFound('技術が存在しません')

// 同じプロジェクトに同じ技術名があるときは、DB の複合ユニーク制約のエラーを 409 にする
const rejectDuplicate = (err: unknown): never => {
  if (typeof err === 'object' && err !== null && 'code' in err && err.code === 'ER_DUP_ENTRY') {
    throw conflict('この技術は既に登録されています')
  }
  throw err
}

const getTechnology = async (projectId: number, id: number): Promise<Technology> => {
  const technology = await technologyRepository.findById(projectId, id)
  if (!technology) throw technologyNotFound()
  return technology
}

export const list = async (projectId: number, user: AuthUser): Promise<Technology[]> => {
  await ensureProjectAccess(projectId, user)
  return technologyRepository.findByProject(projectId)
}

export const create = async (
  projectId: number,
  input: TechnologyInput,
  user: AuthUser,
): Promise<Technology> => {
  await ensureProjectAccess(projectId, user)
  const id = await technologyRepository.create(projectId, input, user.id).catch(rejectDuplicate)
  return getTechnology(projectId, id)
}

export const update = async (
  projectId: number,
  id: number,
  fields: Partial<TechnologyInput>,
  user: AuthUser,
): Promise<Technology> => {
  await ensureProjectAccess(projectId, user)
  const count = await technologyRepository
    .update(projectId, id, fields, user.id)
    .catch(rejectDuplicate)
  if (count === 0) throw technologyNotFound()
  return getTechnology(projectId, id)
}

export const remove = async (projectId: number, id: number, user: AuthUser): Promise<void> => {
  await ensureProjectAccess(projectId, user)
  const count = await technologyRepository.remove(projectId, id)
  if (count === 0) throw technologyNotFound()
}
