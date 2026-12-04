import { api } from './api'

const KEY = 'samil-admin-password'

/** 브라우저 탭을 닫으면 사라지는 sessionStorage에 관리자 비밀번호를 보관한다. */
export function getAdminPassword(): string {
  try { return sessionStorage.getItem(KEY) || '' } catch { return '' }
}

export function setAdminPassword(password: string) {
  try { sessionStorage.setItem(KEY, password) } catch { /* 저장이 막혀 있으면 이번 화면에서만 유지 */ }
}

export function clearAdminPassword() {
  try { sessionStorage.removeItem(KEY) } catch { /* 무시 */ }
}

/** 한글 비밀번호도 HTTP 헤더로 보낼 수 있도록 인코딩한다. */
export function adminHeaders(password = getAdminPassword()): Record<string, string> {
  return { 'X-Admin-Password': encodeURIComponent(password) }
}

export type VerifyResult = 'ok' | 'wrong' | 'not-configured' | 'error'

export async function verifyAdminPassword(password: string): Promise<VerifyResult> {
  try {
    const response = await api('admin/verify', { method: 'POST', headers: adminHeaders(password) })
    if (response.ok) return 'ok'
    if (response.status === 401) return 'wrong'
    if (response.status === 503) return 'not-configured'
    return 'error'
  } catch {
    return 'error'
  }
}
