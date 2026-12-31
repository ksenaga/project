import { Router } from 'express'
import * as technologyController from '../controllers/technologyController'

// /api/projects/:projectId/technologies 配下。親ルーターの :projectId を使うため mergeParams を付ける
const router = Router({ mergeParams: true })

// プロジェクトメンバー全員が閲覧・追加・編集・削除できる(service で制限)
router.get('/', technologyController.list)
router.post('/', technologyController.create)
router.patch('/:id', technologyController.update)
router.delete('/:id', technologyController.remove)

export default router
