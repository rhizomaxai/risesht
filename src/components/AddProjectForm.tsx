import { api } from '../lib/api'
import { adminHeaders } from '../lib/admin'
import { AdminLogin } from './AdminLogin'
import { FormEvent, useState } from 'react'
type AddProjectFormProps = {
  onAdded: () => void
  isAdmin: boolean
  onLogin: (password: string) => void
  onLogout: () => void
}
const accents = [
  ['mint', '민트'], ['yellow', '노랑'], ['purple', '보라'], ['coral', '코랄'], ['blue', '파랑'], ['pink', '핑크'],
] as const
/** 'example.com'처럼 주소만 적어도 https://를 붙여 주고, 잘못된 주소면 null을 돌려준다. */
function normalizeUrl(raw: string): string | null {
  const value = raw.trim()
  if (!value) return null
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`
  try {
    const parsed = new URL(withScheme)
    if (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost') return null
    return parsed.href
  } catch {
    return null
  }
}

export function AddProjectForm({ onAdded, isAdmin, onLogin, onLogout }: AddProjectFormProps) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const title = String(form.get('title') || '').trim()
    const description = String(form.get('description') || '').trim()
    const category = String(form.get('category') || '').trim()
    if (title.length < 2 || description.length < 10 || category.length < 2) {
      setError('제목, 분야와 10자 이상의 소개를 입력해 주세요.')
      return
    }
    const url = normalizeUrl(String(form.get('url') || ''))
    if (url === null) {
      setError('작품 주소(URL)를 올바르게 입력해 주세요. 예: https://example.com')
      return
    }
    setSaving(true)
    setError('')
    try {
      const response = await api('projects', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...adminHeaders() },
        body: JSON.stringify({ title, description, category, accent: form.get('accent'), emoji: form.get('emoji') || '📊', url }),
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
          <label>작품 제목<input name="title" placeholder="예: 우리 반 독서 기록" required /></label>
          <label>분야<input name="category" placeholder="예: 문화 데이터" required /></label>
          <label className="form-wide">한 줄 소개<textarea name="description" placeholder="어떤 데이터를 어떻게 분석했는지 소개해 주세요." required /></label>
          <label className="form-wide">작품 주소 (URL)<input name="url" type="text" inputMode="url" autoComplete="url" placeholder="예: https://samil-data.example.com/my-project" required /></label>
          <label>아이콘<input name="emoji" defaultValue="📊" maxLength={4} /></label>
          <label>카드 색감<select name="accent" defaultValue="mint">{accents.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions form-wide"><button className="cancel-button press" type="button" onClick={() => setOpen(false)}>취소</button><button className="save-button press" disabled={saving}>{saving ? '추가하는 중...' : '작품 추가하기'}</button></div>
        </form>
      )}
    </section>
  )
}
