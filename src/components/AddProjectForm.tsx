import { api } from '../lib/api'
import { adminHeaders } from '../lib/admin'
import { AdminLogin } from './AdminLogin'
import { ProjectFields, readProjectForm } from './ProjectFields'
import { FormEvent, useState } from 'react'

type AddProjectFormProps = {
  onAdded: () => void
  isAdmin: boolean
  onLogin: (password: string) => void
  onLogout: () => void
}

export function AddProjectForm({ onAdded, isAdmin, onLogin, onLogout }: AddProjectFormProps) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const result = readProjectForm(new FormData(formElement))
    if ('error' in result) { setError(result.error); return }
    setSaving(true)
    setError('')
    try {
      const response = await api('projects', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...adminHeaders() },
        body: JSON.stringify(result.data),
      })
      if (response.status === 401) {
        setError('관리자 비밀번호가 바뀌었거나 맞지 않아요. 다시 로그인해 주세요.')
        onLogout()
        return
      }
      if (!response.ok) throw new Error('저장 실패')
      formElement.reset()
      setOpen(false)
      onAdded()
    } catch {
      setError('지금은 작품을 추가하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally { setSaving(false) }
  }
  return (
    <section className="add-section" aria-labelledby="add-title">
      <div className="add-heading">
        <p className="eyebrow">MAKE IT YOURS</p>
        <h2 id="add-title">새로운 데이터 이야기를<br />함께 채워볼까요?</h2>
      </div>
      {!isAdmin ? (
        <div className="admin-box">
          {error && <p className="form-error" role="alert">{error}</p>}
          <AdminLogin onLogin={(password) => { setError(''); onLogin(password) }} />
        </div>
      ) : !open ? (
        <div className="admin-actions">
          <button className="add-button press" type="button" onClick={() => setOpen(true)}><span aria-hidden="true">＋</span> 작품 카드 추가하기</button>
          <button className="cancel-button press" type="button" onClick={onLogout}>관리자 로그아웃</button>
        </div>
      ) : (
        <form className="project-form" onSubmit={submit}>
          <ProjectFields />
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions form-wide"><button className="cancel-button press" type="button" onClick={() => { setError(''); setOpen(false) }}>취소</button><button className="save-button press" disabled={saving}>{saving ? '추가하는 중...' : '작품 추가하기'}</button></div>
        </form>
      )}
    </section>
  )
}
