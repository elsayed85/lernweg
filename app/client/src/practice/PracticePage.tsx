import { Link, useLocation, useParams } from 'react-router-dom'
import { useStudy } from '../ui/context'
import { useStudyTimer } from '../study/Goal'
import { Activities, Lesson, Material } from './Activities'
import { Drills } from './Drills'
import { StageReview, Plan, Finish } from './Review'
import { Book, Resources, Films, Skills } from './Resources'
import './practice.css'

export default function PracticePage() {
  const { course, t } = useStudy()
  const { pathname, search } = useLocation()
  const { id = '', section = pathname.split('/')[3] ?? '' } = useParams()
  const mode = pathname.split('/')[1]
  const level = id === 'A2' ? 'A2' : 'A1'
  const day = course.sessions.find((d) => d.key === id)
  useStudyTimer()
  function content() {
    switch (mode) {
      case 'activities':
        if (day) return <Activities day={day} />
        break
      case 'lesson':
        return <Lesson id={id} section={section || 'lesson'} />
      case 'drill':
        return <Drills id={id} />
      case 'review':
        return <StageReview level={level} stage={Number(section)} />
      case 'plan':
        return <Plan level={level} />
      case 'finish':
        return <Finish level={level} />
      case 'skills':
        return <Skills number={Number(id)} />
      case 'resources':
        return <Resources level={level} />
      case 'book':
        return <Book id={id} />
      case 'film':
        if (day) return <Films day={day} />
        break
      case 'reference':
        return (
          <section className="panel stack">
            <Material id={id} />
          </section>
        )
    }
    return <Link to="/">{t('Study path')}</Link>
  }
  return (
    <div
      key={mode === 'lesson' || mode === 'resources' ? id : pathname + search}
      className="practice stack"
    >
      {content()}
    </div>
  )
}
