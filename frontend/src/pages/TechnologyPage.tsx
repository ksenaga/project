import { useCallback, useEffect, useState, type SubmitEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Container,
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { Link as RouterLink, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { fetchProject, type ProjectDetail } from '../api/projects'
import {
  createTechnology,
  deleteTechnology,
  fetchTechnologies,
  updateTechnology,
  type Technology,
} from '../api/technologies'
import { useAuth } from '../auth/AuthContext'
import { CancelIconButton, SaveIconButton } from '../components/ActionIconButtons'
import ConfirmDeleteDialog from '../components/ConfirmDeleteDialog'

const NAME_MAX_LENGTH = 50
const VERSION_MAX_LENGTH = 50
const EDIT_FORM_ID = 'technology-edit-form'

// 入力中の値(バージョンは空欄なら未設定)
type FormValues = { name: string; version: string }
const EMPTY_FORM: FormValues = { name: '', version: '' }

const toInput = ({ name, version }: FormValues) => ({
  name: name.trim(),
  version: version.trim() || null,
})

// プロジェクトで使っている技術とバージョンの一覧
const TechnologyPage = () => {
  const projectId = Number(useParams().projectId)
  const { setUser } = useAuth()

  const [project, setProject] = useState<ProjectDetail | null>(null)
  const [technologies, setTechnologies] = useState<Technology[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [adding, setAdding] = useState<FormValues>(EMPTY_FORM)
  const [editing, setEditing] = useState<(FormValues & { id: number }) | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Technology | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // 401(ログイン切れ)ならログイン画面に戻す
  const handleAuthError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) setUser(null)
    },
    [setUser],
  )

  // 値を増やすと一覧を取り直す
  const [reloadKey, setReloadKey] = useState(0)
  const reload = () => setReloadKey((k) => k + 1)

  useEffect(() => {
    let ignore = false
    Promise.all([fetchProject(projectId), fetchTechnologies(projectId)])
      .then(([projectData, technologyData]) => {
        if (ignore) return
        setProject(projectData)
        setTechnologies(technologyData)
        setLoadError(null)
      })
      .catch((err: unknown) => {
        if (ignore) return
        handleAuthError(err)
        setLoadError(
          err instanceof ApiError && err.status === 403
            ? 'このプロジェクトのメンバーではないため、技術一覧を表示できません'
            : (err as Error).message,
        )
      })
    return () => {
      ignore = true
    }
  }, [projectId, reloadKey, handleAuthError])

  // 追加・編集を実行し、成功したら一覧を取り直す
  const run = async (action: () => Promise<unknown>, message: string) => {
    setBusy(true)
    setError(null)
    try {
      await action()
      setNotice(message)
      reload()
      return true
    } catch (err) {
      handleAuthError(err)
      setError((err as Error).message)
      return false
    } finally {
      setBusy(false)
    }
  }

  const handleAdd = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (adding.name.trim() === '') return
    if (await run(() => createTechnology(projectId, toInput(adding)), '技術を追加しました')) {
      setAdding(EMPTY_FORM)
    }
  }

  const handleSaveEdit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editing || editing.name.trim() === '') return
    const { id } = editing
    if (await run(() => updateTechnology(projectId, id, toInput(editing)), '技術を更新しました')) {
      setEditing(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteTechnology(projectId, deleteTarget.id)
    } catch (err) {
      handleAuthError(err)
      throw err
    }
    setDeleteTarget(null)
    setNotice('技術を削除しました')
    reload()
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 3 }}>
        <Tooltip title="プロジェクト一覧へ戻る">
          <IconButton component={RouterLink} to="/projects" aria-label="プロジェクト一覧へ戻る">
            <ArrowBackIcon />
          </IconButton>
        </Tooltip>
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
            技術一覧
          </Typography>
          {project && (
            <Typography variant="body2" color="text.secondary" noWrap>
              {project.name}
            </Typography>
          )}
        </Box>
        {project && !loadError && (
          <Button
            component={RouterLink}
            to={`/projects/${projectId}/tasks`}
            variant="outlined"
            sx={{ flexShrink: 0, bgcolor: 'background.paper' }}
          >
            タスク一覧
          </Button>
        )}
      </Stack>

      {loadError && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={reload}>
              再読み込み
            </Button>
          }
        >
          {loadError}
        </Alert>
      )}

      {!loadError && technologies === null && <Skeleton variant="rounded" height={240} />}

      {!loadError && technologies && (
        <Stack spacing={2.5}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Stack
            component="form"
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            onSubmit={handleAdd}
            noValidate
            sx={{ alignItems: { sm: 'center' } }}
          >
            <TextField
              label="技術名"
              placeholder="例: PHP"
              size="small"
              value={adding.name}
              onChange={(e) => setAdding({ ...adding, name: e.target.value })}
              disabled={busy}
              slotProps={{ htmlInput: { maxLength: NAME_MAX_LENGTH } }}
              sx={{ flex: 1, '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' } }}
            />
            <TextField
              label="バージョン(任意)"
              placeholder="例: 8.3.36"
              size="small"
              value={adding.version}
              onChange={(e) => setAdding({ ...adding, version: e.target.value })}
              disabled={busy}
              slotProps={{ htmlInput: { maxLength: VERSION_MAX_LENGTH } }}
              sx={{ flex: 1, '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' } }}
            />
            <Button
              type="submit"
              variant="contained"
              disabled={busy || adding.name.trim() === ''}
              sx={{ flexShrink: 0 }}
            >
              追加
            </Button>
          </Stack>

          {/* 表の行は form で囲めないため、編集欄とは form 属性でつなぐ */}
          <form id={EDIT_FORM_ID} onSubmit={handleSaveEdit} noValidate hidden />

          <TableContainer component={Paper} variant="outlined">
            <Table aria-label="使っている技術">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, width: '45%' }}>技術名</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>バージョン</TableCell>
                  <TableCell sx={{ width: 120 }} aria-label="操作" />
                </TableRow>
              </TableHead>
              <TableBody>
                {technologies.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      sx={{ textAlign: 'center', color: 'text.secondary', py: 5 }}
                    >
                      技術はまだ登録されていません
                    </TableCell>
                  </TableRow>
                )}
                {technologies.map((technology) =>
                  editing?.id === technology.id ? (
                    <TableRow
                      key={technology.id}
                      onKeyDown={(e) => e.key === 'Escape' && !busy && setEditing(null)}
                    >
                      <TableCell>
                        <TextField
                          size="small"
                          fullWidth
                          autoFocus
                          value={editing.name}
                          onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                          disabled={busy}
                          slotProps={{
                            htmlInput: {
                              maxLength: NAME_MAX_LENGTH,
                              form: EDIT_FORM_ID,
                              'aria-label': '技術名',
                            },
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          size="small"
                          fullWidth
                          placeholder="未設定"
                          value={editing.version}
                          onChange={(e) => setEditing({ ...editing, version: e.target.value })}
                          disabled={busy}
                          slotProps={{
                            htmlInput: {
                              maxLength: VERSION_MAX_LENGTH,
                              form: EDIT_FORM_ID,
                              'aria-label': 'バージョン',
                            },
                          }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <SaveIconButton
                          type="submit"
                          form={EDIT_FORM_ID}
                          disabled={busy || editing.name.trim() === ''}
                        />
                        <CancelIconButton onClick={() => setEditing(null)} disabled={busy} />
                      </TableCell>
                    </TableRow>
                  ) : (
                    <TableRow key={technology.id} hover>
                      <TableCell sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
                        {technology.name}
                      </TableCell>
                      <TableCell sx={{ wordBreak: 'break-word' }}>
                        {technology.version ?? (
                          <Typography component="span" variant="body2" color="text.secondary">
                            未設定
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Tooltip title="編集">
                          <span>
                            <IconButton
                              aria-label={`${technology.name}を編集`}
                              onClick={() =>
                                setEditing({
                                  id: technology.id,
                                  name: technology.name,
                                  version: technology.version ?? '',
                                })
                              }
                              disabled={busy}
                            >
                              <EditOutlinedIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="削除">
                          <span>
                            <IconButton
                              aria-label={`${technology.name}を削除`}
                              onClick={() => setDeleteTarget(technology)}
                              disabled={busy}
                            >
                              <DeleteOutlinedIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ),
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
      )}

      {deleteTarget && (
        <ConfirmDeleteDialog
          title="技術を削除"
          message={`「${deleteTarget.name}」を削除しますか？`}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}

      <Snackbar
        open={notice !== null}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        message={notice}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Container>
  )
}

export default TechnologyPage
