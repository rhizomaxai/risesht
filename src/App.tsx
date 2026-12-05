import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from './lib/api'
import samilLogo from './assets/samil-logo.png'
import { adminHeaders, clearAdminPassword, getAdminPassword, setAdminPassword } from './lib/admin'
import { AddProjectForm } from './components/AddProjectForm'
import { EditProjectDialog } from './components/EditProjectDialog'
import { Project, ProjectCard } from './components/ProjectCard'

function App() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAdmin, setIsAdmin] = useState(() => getAdminPassword() !== '')
  const [editing, setEditing] = useState<Project | null>(null)

  function login(password: string) {
    setAdminPassword(password)
    setIsAdmin(true)
  }

  function logout() {
    clearAdminPassword()
    setIsAdmin(false)
    setEditing(null)
  }

  function saveEdited(updated: Project) {
    setProjects((items) => items.map((item) => (item.id === updated.id ? updated : item)))
    setEditing(null)
  }

  function editUnauthorized() {
    logout()
    window.alert('관리자 비밀번호가 맞지 않아 저장하지 못했어요. 아래 관리자 로그인에서 다시 로그인해 주세요.')
  }

  const loadProjects = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api('projects')
      if (!response.ok) throw new Error('목록 조회 실패')
      setProjects(await response.json())
    } catch {
      setError('작품 목록을 불러오지 못했어요. 새로고침 후 다시 확인해 주세요.')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { loadProjects() }, [loadProjects])

  const categoryCount = useMemo(() => new Set(projects.map((project) => project.category)).size, [projects])

  async function removeProject(id: number) {
    if (!window.confirm('이 작품 카드를 목록에서 삭제할까요?')) return
    try {
      const response = await api(`projects/${id}`, { method: 'DELETE', headers: adminHeaders() })
      if (response.status === 401) {
        logout()
        setError('관리자 비밀번호가 맞지 않아 삭제하지 못했어요. 아래에서 다시 로그인해 주세요.')
        return
      }
      if (!response.ok) throw new Error('삭제 실패')
      setProjects((items) => items.filter((item) => item.id !== id))
    } catch { setError('작품을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.') }
  }

  function scrollToProjects() {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="삼일공업고등학교(RISE) 첫 화면"><img className="brand-logo" src={samilLogo} alt="" /><span>삼일공업고등학교(RISE)</span></a>
        <nav aria-label="주요 메뉴"><a href="#projects">학생 작품</a><a href="#about">소개</a></nav>
        <button className="header-button press" type="button" onClick={scrollToProjects}>작품 보러가기 <span aria-hidden="true">↗</span></button>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span>✦</span> SAMIL TECHNICAL HIGH SCHOOL</p>
            <h1 id="hero-title">데이터로 발견한<br /><em>우리의 이야기</em></h1>
            <p className="hero-description">삼일공업고등학교 학생들이 직접 관찰하고, 분석하고, 시각화한 일상의 데이터 이야기를 만나보세요.</p>
            <div className="hero-actions"><button className="primary-button press" type="button" onClick={scrollToProjects}>학생 작품 둘러보기 <span aria-hidden="true">↓</span></button><a className="subtle-link" href="#about">놀이터 소개 <span aria-hidden="true">→</span></a></div>
          </div>
          <div className="hero-art" aria-label="그래프와 데이터 장식" role="img">
            <div className="art-sticker sticker-one">데이터<br />탐험대!</div><div className="art-sticker sticker-two">WOW!</div>
            <div className="art-sun">✦</div><div className="bar bar-a"></div><div className="bar bar-b"></div><div className="bar bar-c"></div><div className="art-line"></div><div className="art-dot dot-a"></div><div className="art-dot dot-b"></div><div className="art-dot dot-c"></div>
          </div>
        </section>

        <section className="stats" aria-label="작품 현황"><div><strong className="tabular">{projects.length || '–'}</strong><span>개의 학생 작품</span></div><div><strong className="tabular">{categoryCount || '–'}</strong><span>가지 탐구 주제</span></div><p>작은 궁금증에서 시작된<br />멋진 데이터 발견들</p></section>

        <section className="projects-section" id="projects" aria-labelledby="projects-title">
          <div className="section-heading"><div><p className="eyebrow">STUDENT PROJECTS</p><h2 id="projects-title">학생들이 만든<br /><span>데이터 분석 페이지</span></h2></div><p>카드를 눌러 친구들의<br />흥미로운 분석 이야기를 만나보세요.</p></div>
          {loading && <div className="state-card">작품들을 불러오고 있어요 <span>✦</span></div>}
          {error && <div className="state-card error-state"><p>{error}</p><button className="retry-button press" onClick={loadProjects}>다시 불러오기</button></div>}
          {!loading && !error && projects.length === 0 && <div className="state-card">아직 등록된 작품이 없어요. 첫 번째 데이터 이야기를 추가해 보세요! <span>🌱</span></div>}
          {!loading && !error && projects.length > 0 && <div className="project-grid">{projects.map((project) => <ProjectCard key={project.id} project={project} onRemove={isAdmin ? removeProject : undefined} onEdit={isAdmin ? setEditing : undefined} />)}</div>}
        </section>

        {editing && <EditProjectDialog key={editing.id} project={editing} onSaved={saveEdited} onClose={() => setEditing(null)} onUnauthorized={editUnauthorized} />}
        <AddProjectForm onAdded={loadProjects} isAdmin={isAdmin} onLogin={login} onLogout={logout} />
        <section className="about" id="about"><p>삼일공업고등학교의 작은 관찰이<br /><strong>우리 학교의 내일</strong>을 바꿉니다.</p><span aria-hidden="true">✦</span></section>
      </main>
      <footer>삼일공업고등학교 · 데이터 분석 프로젝트 모음</footer>
    </div>
  )
}

export default App
