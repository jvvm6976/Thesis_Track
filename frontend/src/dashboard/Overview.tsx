import { useEffect, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { BookOpenText, CircleCheck, CircleDashed, Clock3, GraduationCap, Presentation, UserPlus } from 'lucide-react'
import { MAX_STUDENTS, type Task, type Topic } from '../types'
import TeamDialog from './TeamDialog'

export const statuses = {
  IN_PROGRESS: { label: 'Đang làm', icon: CircleDashed },
  PENDING: { label: 'Chờ duyệt', icon: Clock3 },
  COMPLETED: { label: 'Hoàn thành', icon: CircleCheck },
}
export const statusKeys = Object.keys(statuses) as Task['status'][]
export type Filter = 'ALL' | Task['status']
export const percent = (value: number) => value.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '%'

export function PaperPlane() {
  return (
    <svg className="tt-plane" viewBox="0 0 270 208" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="tt-wing" x1="0" x2="1" y1="0" y2="0.4">
          <stop stopColor="#87b5ff" />
          <stop offset="1" stopColor="#3566ff" />
        </linearGradient>
        <linearGradient id="tt-fold" x1="0" x2="0.7" y1="0" y2="1">
          <stop stopColor="#8cb8ff" />
          <stop offset="1" stopColor="#2146db" />
        </linearGradient>
      </defs>
      <g stroke="#adcaff" strokeOpacity=".5" strokeWidth=".95">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M 0 ${215 + 8 * i} C 100 ${120 + i * 10} 189 ${260 - i * 9} 280 ${103 - 9 * i}`} />
        ))}
      </g>
      <path className="tt-trail" stroke="#6495ff" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="4 6"
        d="M36 214C118 193 119 124 87 145C60 164 121 192 156 104" />
      <g className="tt-fly">
        <path d="M97 72L218 34L149 86Z" fill="url(#tt-wing)" />
        <path d="M149 86L218 34L158 95L152 119Z" fill="#2341ae" />
        <path d="M152 119L174 100L158 93Z" fill="#669eff" />
        <path d="M158 93L218 34L199 120Z" fill="url(#tt-fold)" />
        <path d="M149 85L218 34L158 93" stroke="#b5d6ff" strokeWidth="1.2" />
      </g>
      <g fill="#81a8ff">
        <path d="M91 91q1 8 8 9q-7 1-8 9q-1-8-8-9q7-1 8-9M149 25q1 5 6 6q-5 1-6 6q-1-5-6-6q5-1 6-6" />
        <circle cx="232" cy="84" r="2" />
        <circle cx="123" cy="120" r="2.5" />
      </g>
    </svg>
  )
}

function ProgressRing({ value }: { value: number }) {
  const reducedMotion = useReducedMotion()
  const progress = useMotionValue(reducedMotion ? value : 0)
  const label = useTransform(progress, current => percent(Math.abs(current - value) < .01 ? value : Math.round(current)))
  const fraction = useTransform(progress, current => current / 100)

  useEffect(() => {
    const animation = animate(progress, value, { duration: reducedMotion ? 0 : .85, ease: [.22, .7, .23, 1] })
    return () => animation.stop()
  }, [progress, reducedMotion, value])

  return (
    <div className="tt-ring" role="progressbar" aria-label="Tiến độ đã duyệt" aria-valuenow={value}>
      <svg viewBox="0 0 126 126" fill="none" strokeWidth="11" aria-hidden="true">
        <defs>
          <linearGradient id="tt-arc">
            <stop stopColor="#77b4ff" />
            <stop offset="1" stopColor="#315bea" />
          </linearGradient>
        </defs>
        <circle cx="63" cy="63" r="55" stroke="#edf1fa" />
        <motion.circle cx="63" cy="63" r="55" transform="rotate(-90 63 63)"
          stroke={value === 100 ? '#109a70' : 'url(#tt-arc)'}
          style={{ pathLength: fraction }} strokeLinecap={value ? 'round' : 'butt'} />
      </svg>
      <div>
        <motion.strong className={percent(value).length > 4 ? 'tt-precise' : ''}>{label}</motion.strong>
        <span>Đã duyệt</span>
      </div>
    </div>
  )
}

interface OverviewProps {
  topic: Topic
  canAdd: boolean
  filter: Filter
  onFilter: (filter: Filter) => void
}

export default function Overview({ topic, filter, onFilter, canAdd }: OverviewProps) {
  const [adding, setAdding] = useState(false)
  const full = topic.students.length >= MAX_STUDENTS
  return (
    <div className="tt-overview">
      <section className="tt-card tt-topic tt-group-overview">
        <PaperPlane />
        <div className="tt-caption"><BookOpenText size={18} />Đề tài khóa luận</div>
        <h1>{topic.name}</h1>
        <div className="tt-people">
          <div className="tt-members">
            <GraduationCap size={20} />
            <div>
              Sinh viên ({topic.students.length}/{MAX_STUDENTS})
              <ul>
                {topic.students.map(member => (
                  <li key={member.id}><strong title={member.email}>{member.fullName}</strong></li>
                ))}
              </ul>
              {canAdd && !full && (
                <button className="tt-team-add" aria-haspopup="dialog" onClick={() => setAdding(true)}>
                  <UserPlus size={15} /> Thêm sinh viên
                </button>
              )}
            </div>
          </div>
          <div>
            <Presentation size={19} />
            <span>Giảng viên hướng dẫn<strong>{topic.lecturer.fullName}</strong></span>
          </div>
        </div>
      </section>
      {adding && canAdd && <TeamDialog mode="add" topic={topic} onClose={() => setAdding(false)} />}
      <section className="tt-card tt-summary">
        <h2>Tiến độ khóa luận</h2>
        <div className="tt-stats">
          <ProgressRing value={topic.progress} />
          <div role="group" aria-label="Lọc công việc theo trạng thái">
            {statusKeys.map(status => {
              const { icon: Icon, label } = statuses[status]
              const selected = filter === status
              return (
                <button type="button" key={status} data-status={status}
                  aria-pressed={selected} onClick={() => onFilter(selected ? 'ALL' : status)}>
                  <Icon size={18} />
                  {label}
                  <strong>{topic.tasks.filter(task => task.status === status).length}</strong>
                </button>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
