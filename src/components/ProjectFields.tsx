import type { Project } from './ProjectCard'

const accents = [
  ['mint', '민트'], ['yellow', '노랑'], ['purple', '보라'], ['coral', '코랄'], ['blue', '파랑'], ['pink', '핑크'],
] as const

export type ProjectPayload = Pick<Project, 'title' | 'description' | 'category' | 'accent' | 'emoji' | 'url'>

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

/**
 * 폼 값을 읽어 검사한다. 문제가 있으면 { error }를, 없으면 { data }를 돌려준다.
 * urlOptional: 편집할 때 원래 주소가 없던 작품은 주소를 비워 둘 수 있게 한다.
 */
export function readProjectForm(form: FormData, { urlOptional = false } = {}): { data: ProjectPayload } | { error: string } {
  const title = String(form.get('title') || '').trim()
  const description = String(form.get('description') || '').trim()
  const category = String(form.get('category') || '').trim()
  if (title.length < 2 || description.length < 10 || category.length < 2) {
    return { error: '제목, 분야와 10자 이상의 소개를 입력해 주세요.' }
  }
  const rawUrl = String(form.get('url') || '').trim()
  let url = ''
  if (rawUrl || !urlOptional) {
    const normalized = normalizeUrl(rawUrl)
    if (normalized === null) return { error: '작품 주소(URL)를 올바르게 입력해 주세요. 예: https://example.com' }
    url = normalized
  }
  return {
    data: {
      title, description, category, url,
      accent: String(form.get('accent') || 'mint'),
      emoji: String(form.get('emoji') || '').trim() || '📊',
    },
  }
}

type ProjectFieldsProps = {
  initial?: Partial<ProjectPayload>
  urlOptional?: boolean
}

/** 작품 추가 폼과 편집 창이 함께 쓰는 입력 칸 묶음. */
export function ProjectFields({ initial = {}, urlOptional = false }: ProjectFieldsProps) {
  return (
    <>
      <label>작품 제목<input name="title" defaultValue={initial.title} placeholder="예: 우리 반 독서 기록" required /></label>
      <label>분야<input name="category" defaultValue={initial.category} placeholder="예: 문화 데이터" required /></label>
      <label className="form-wide">한 줄 소개<textarea name="description" defaultValue={initial.description} placeholder="어떤 데이터를 어떻게 분석했는지 소개해 주세요." required /></label>
      <label className="form-wide">작품 주소 (URL){urlOptional && <span className="field-hint"> · 비워 두면 ‘연결 준비 중’으로 표시돼요</span>}
        <input name="url" type="text" inputMode="url" autoComplete="url" defaultValue={initial.url} placeholder="예: https://samil-data.example.com/my-project" required={!urlOptional} />
      </label>
      <label>아이콘<input name="emoji" defaultValue={initial.emoji ?? '📊'} maxLength={4} /></label>
      <label>카드 색감<select name="accent" defaultValue={initial.accent ?? 'mint'}>{accents.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    </>
  )
}
