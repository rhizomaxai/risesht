import { FormEvent, useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import { adminHeaders } from '../lib/admin'
import type { Project } from './ProjectCard'
import { ProjectFields, readProjectForm } from './ProjectFields'

type EditProjectDialogProps = {
  project: Project
  onSaved: (project: Project) => void
  onClose: () => void
  onUnauthorized: () => void
}

export function EditProjectDialog({ project, onSaved, onClose, onUnauthorized }: EditProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  // 원래 주소가 없던 기존 작품은 주소를 비워 둔 채 다른 내용만 고칠 수 있다.
  const urlOptional = !project.url

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = readProjectForm(new FormData(event.currentTarget), { urlOptional })
    if ('error' in result) { setError(result.error); return }
    setSaving(true)
    setError('')
    try {
      const response = await api(`projects/${project.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', ...adminHeaders() },
        body: JSON.stringify(result.data),
      })
      if (response.status === 401) { onUnauthorized(); return }
      if (response.status === 404) { setError('이미 삭제된 작품이에요. 창을 닫고 목록을 새로고침해 주세요.'); return }
      if (!response.ok) throw new Error('수정 실패')
      onSaved(await response.json())
    } catch {
      setError('지금은 작품을 수정하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally { setSaving(false) }
  }

  return (
    // Esc 키로 닫으면 브라우저가 close 이벤트를 보내므로 onClose 하나로 처리된다.
    <dialog ref={dialogRef} className="edit-dialog" aria-labelledby="edit-title" onClose={onClose}>
      <form className="project-form" onSubmit={submit}>
        <h2 id="edit-title" className="form-wide edit-title"><span aria-hidden="true">✎</span> 작품 카드 편집</h2>
        <ProjectFields initial={project} urlOptional={urlOptional} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions form-wide">
          <button className="cancel-button press" type="button" onClick={onClose}>취소</button>
          <button className="save-button press" disabled={saving}>{saving ? '저장하는 중...' : '변경 내용 저장'}</button>
        </div>
      </form>
    </dialog>
  )
}
