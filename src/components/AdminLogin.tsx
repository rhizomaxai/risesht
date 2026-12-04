import { FormEvent, useState } from 'react'
import { verifyAdminPassword } from '../lib/admin'

type AdminLoginProps = {
  onLogin: (password: string) => void
}

const messages = {
  wrong: '관리자 비밀번호가 올바르지 않아요.',
  'not-configured': '서버에 관리자 비밀번호가 아직 설정되지 않았어요.',
  error: '지금은 확인할 수 없어요. 잠시 후 다시 시도해 주세요.',
} as const

export function AdminLogin({ onLogin }: AdminLoginProps) {
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const password = String(new FormData(formElement).get('password') || '')
    if (!password) { setError('비밀번호를 입력해 주세요.'); return }
    setChecking(true)
    setError('')
    const result = await verifyAdminPassword(password)
    setChecking(false)
    if (result === 'ok') {
      formElement.reset()
      onLogin(password)
    } else {
      setError(messages[result])
    }
  }

  return (
    <form className="project-form admin-login" onSubmit={submit}>
      <p className="form-wide admin-note">🔒 작품 추가·삭제는 관리자만 할 수 있어요.</p>
      <label className="form-wide">관리자 비밀번호<input name="password" type="password" autoComplete="current-password" placeholder="비밀번호 입력" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions form-wide"><button className="save-button press" disabled={checking}>{checking ? '확인하는 중...' : '관리자 로그인'}</button></div>
    </form>
  )
}
