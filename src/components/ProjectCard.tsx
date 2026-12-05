import { KeyboardEvent, MouseEvent } from 'react'

export type Project = {
  id: number
  title: string
  description: string
  category: string
  accent: string
  emoji: string
  updated_at: string
  url: string
}

type ProjectCardProps = {
  project: Project
  /** 관리자 모드일 때만 넘겨준다. 없으면 삭제 버튼을 숨긴다. */
  onRemove?: (id: number) => void
  /** 관리자 모드일 때만 넘겨준다. 없으면 편집 버튼을 숨긴다. */
  onEdit?: (project: Project) => void
}

export function ProjectCard({ project, onRemove, onEdit }: ProjectCardProps) {
  const hasUrl = /^https?:\/\//i.test(project.url || '')

  function openProject() {
    if (hasUrl) {
      window.open(project.url, '_blank', 'noopener,noreferrer')
    } else {
      alert(`‘${project.title}’ 분석 페이지는 연결 준비 중이에요.`)
    }
  }

  function handleCardClick(event: MouseEvent<HTMLElement>) {
    // 카드 안의 버튼/링크(삭제, 작품 살펴보기)는 각자 동작하므로 카드 클릭으로 처리하지 않는다.
    if ((event.target as HTMLElement).closest('a, button')) return
    openProject()
  }

  function handleCardKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openProject()
    }
  }

  return (
    <article
      className={`project-card accent-${project.accent} clickable-card`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      tabIndex={0}
      aria-label={`${project.title} 작품 열기`}
      title={hasUrl ? project.url : undefined}
    >
      <div className="card-top">
        <span className="project-icon" aria-hidden="true">{project.emoji}</span>
        <span className="category-chip">{project.category}</span>
      </div>
      <div className="card-copy">
        <h3>{project.title}</h3>
        <p>{project.description}</p>
      </div>
      <div className="card-bottom">
        {hasUrl ? (
          <a className="text-action press" href={project.url} target="_blank" rel="noopener noreferrer">
            작품 살펴보기 <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <button className="text-action press" type="button" onClick={openProject}>
            작품 살펴보기 <span aria-hidden="true">→</span>
          </button>
        )}
        {(onEdit || onRemove) && (
          <div className="card-admin-buttons">
            {onEdit && <button className="remove-button edit-button press" type="button" aria-label={`${project.title} 편집`} title="편집" onClick={() => onEdit(project)}>✎</button>}
            {onRemove && <button className="remove-button press" type="button" aria-label={`${project.title} 삭제`} title="삭제" onClick={() => onRemove(project.id)}>×</button>}
          </div>
        )}
      </div>
    </article>
  )
}
