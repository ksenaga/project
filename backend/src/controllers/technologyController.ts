import type { Request, Response } from 'express'
import { badRequest } from '../errors/HttpError'
import * as technologyService from '../services/technologyService'
import type { TechnologyInput } from '../types/technology'
import {
  parseBody,
  parseId,
  parseOptionalString,
  parseRequiredString,
} from '../validators/common'

const NAME_MAX_LENGTH = 50
const VERSION_MAX_LENGTH = 50

// GET /api/projects/:projectId/technologies
export const list = async (req: Request, res: Response) => {
  res.json(await technologyService.list(parseId(req.params.projectId), req.user!))
}

// POST /api/projects/:projectId/technologies(バージョンは省略すると未設定)
export const create = async (req: Request, res: Response) => {
  const projectId = parseId(req.params.projectId)
  const { name, version = null } = parseBody(req.body)
  const input: TechnologyInput = {
    name: parseRequiredString(name, NAME_MAX_LENGTH),
    version: parseOptionalString(version, VERSION_MAX_LENGTH),
  }
  res.status(201).json(await technologyService.create(projectId, input, req.user!))
}

// PATCH /api/projects/:projectId/technologies/:id(送った項目だけ変更する)
export const update = async (req: Request, res: Response) => {
  const projectId = parseId(req.params.projectId)
  const id = parseId(req.params.id)
  const { name, version } = parseBody(req.body)
  const fields: Partial<TechnologyInput> = {}
  if (name !== undefined) fields.name = parseRequiredString(name, NAME_MAX_LENGTH)
  if (version !== undefined) fields.version = parseOptionalString(version, VERSION_MAX_LENGTH)
  if (Object.keys(fields).length === 0) throw badRequest()
  res.json(await technologyService.update(projectId, id, fields, req.user!))
}

// DELETE /api/projects/:projectId/technologies/:id
export const remove = async (req: Request, res: Response) => {
  await technologyService.remove(parseId(req.params.projectId), parseId(req.params.id), req.user!)
  res.status(204).end()
}
