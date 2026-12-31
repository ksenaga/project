import { db } from '../db/knex'
import type { Technology, TechnologyInput, TechnologyRef } from '../types/technology'

const TABLE = 'project_technologies'

// 名前順
export const findByProject = async (projectId: number): Promise<Technology[]> =>
  db(TABLE)
    .select('id', 'name', 'version')
    .where({ project_id: projectId })
    .orderBy([{ column: 'name' }, { column: 'id' }])

// 複数プロジェクトの技術名をまとめて取得する(名前順)
export const findByProjectIds = async (
  projectIds: number[],
): Promise<(TechnologyRef & { project_id: number })[]> => {
  if (projectIds.length === 0) return []
  return db(TABLE)
    .select('project_id', 'id', 'name')
    .whereIn('project_id', projectIds)
    .orderBy([{ column: 'name' }, { column: 'id' }])
}

export const findById = async (projectId: number, id: number): Promise<Technology | undefined> =>
  db(TABLE).select('id', 'name', 'version').where({ project_id: projectId, id }).first()

export const create = async (
  projectId: number,
  input: TechnologyInput,
  userId: number,
): Promise<number> => {
  const [id] = await db(TABLE).insert({ project_id: projectId, ...input, creater: userId })
  return id
}

// 更新した件数を返す(0 なら対象が存在しない)
export const update = async (
  projectId: number,
  id: number,
  fields: Partial<TechnologyInput>,
  userId: number,
): Promise<number> =>
  db(TABLE)
    .where({ id, project_id: projectId })
    .update({ ...fields, updater: userId, updated_at: db.fn.now(3) })

// 物理削除。削除した件数を返す
export const remove = async (projectId: number, id: number): Promise<number> =>
  db(TABLE).where({ id, project_id: projectId }).delete()
