import { useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { Link } from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import {
  CalendarDays, Check, ChevronDown, ChevronRight, CircleAlert,
  CircleCheck, ClipboardList, ListFilter, Pencil, Plus, Trash2,
} from 'lucide-react'
import type { Topic, User } from '../types'
import Overview, { percent, statuses, statusKeys, type Filter } from './Overview'
import TaskDialog, { type TaskAction } from './TaskDialog'
import PlanAttachment from './PlanAttachment'
import './dashboard.css'

function StatusFilter({ value, onChange }: { value: Filter, onChange: (next: Filter) => void }) {
  const options: Filter[] = ['ALL', ...statusKeys]
  const label = (option: Filter) => option === 'ALL' ? 'Tất cả trạng thái' : statuses[option].label
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="tt-button tt-filter" data-filtered={value !== 'ALL'}>
        <ListFilter size={17} />{label(value)}<ChevronDown size={15} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={6} collisionPadding={12} className="tt-filter-menu">
          <Menu.RadioGroup value={value} onValueChange={next => onChange(next as Filter)}>
            {options.map(option => (
              <Menu.RadioItem key={option} value={option}>
                {label(option)}
                <Menu.ItemIndicator><Check size={16} /></Menu.ItemIndicator>
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

export default function Dashboard({ topic, user }: { topic: Topic, user: User }) {
  const [action, setAction] = useState<TaskAction | null>(null)
  const [filter, setFilter] = useState<Filter>('ALL')
  const student = user.role === 'STUDENT' && topic.students.some(member => member.id === user.id)
  const total = topic.tasks.reduce((sum, task) => sum + Math.round(task.weight * 100), 0) / 100
  const allTasks = [...topic.tasks].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
  const tasks = allTasks.map((task, index) => ({ task, index }))
    .filter(({ task }) => filter === 'ALL' || task.status === filter)

  return (
    <MotionConfig reducedMotion="user">
      <main className="tt-dashboard">
        <Overview topic={topic} filter={filter} onFilter={setFilter}
          canAdd={user.role === 'LECTURER' && user.id === topic.lecturer.id} />
        <section className="tt-card tt-plan">
          <div className="tt-toolbar">
            <div className="tt-plan-title">
              <div className="tt-plan-heading">
                <h2>Kế hoạch thực hiện</h2>
                <PlanAttachment topic={topic} student={student} />
              </div>
              <div className="tt-weight-sum" data-ready={total === 100} title="Tổng trọng số phải đạt 100% trước khi gửi duyệt">
                {total === 100 ? <CircleCheck size={16} /> : <CircleAlert size={16} />}
                Tổng trọng số <strong>{percent(total)}</strong>
              </div>
            </div>
            <div className="tt-actions">
              <StatusFilter value={filter} onChange={setFilter} />
              {student && (
                <button className="tt-button" data-kind="primary" onClick={() => setAction({ mode: 'create' })}>
                  <Plus size={18} />Thêm công việc
                </button>
              )}
            </div>
          </div>
          <table className="tt-table" aria-label="Kế hoạch thực hiện">
            <thead>
              <tr>
                <th scope="col">STT</th>
                <th scope="col">Công việc</th>
                <th scope="col">Trọng số</th>
                <th scope="col">Hạn nộp</th>
                <th scope="col">Trạng thái</th>
                <th scope="col"><span className="sr-only">Thao tác</span></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {tasks.map(({ task, index }, order) => {
                  const editable = student && task.status === 'IN_PROGRESS'
                  const { icon: Icon, label } = statuses[task.status]
                  return (
                    <motion.tr key={task.id} layout="position"
                      initial={{ opacity: 0, y: 7 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: .24, delay: Math.min(order, 5) * .035 } }}
                      exit={{ opacity: 0, transition: { duration: .12 } }}
                      transition={{ layout: { duration: .22, ease: 'easeOut' } }}>
                      <td className="tt-index">{String(index + 1).padStart(2, '0')}</td>
                      <td className="tt-name">
                        <Link to={`/topics/${topic.id}/tasks/${task.id}`}>{task.name}</Link>
                        {task.description && <p>{task.description}</p>}
                      </td>
                      <td className="tt-weight">{percent(task.weight)}</td>
                      <td className="tt-date">
                        <time dateTime={task.deadline}>
                          <CalendarDays size={15} />{task.deadline.split('-').reverse().join('/')}
                        </time>
                      </td>
                      <td className="tt-status">
                        <span className="tt-badge" data-status={task.status}><Icon size={15} />{label}</span>
                      </td>
                      <td className="tt-row-actions">
                        <div>
                          {editable && (
                            <>
                              <button className="tt-icon" title="Chỉnh sửa" aria-label={`Chỉnh sửa ${task.name}`}
                                onClick={() => setAction({ mode: 'edit', task })}>
                                <Pencil size={16} />
                              </button>
                              <button className="tt-icon tt-delete" title="Xóa" aria-label={`Xóa ${task.name}`}
                                onClick={() => setAction({ mode: 'delete', task })}>
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                          <ChevronRight className="tt-arrow" size={18} />
                        </div>
                      </td>
                    </motion.tr>
                  )
                })}
              </AnimatePresence>
            </tbody>
          </table>
          {!tasks.length && (
            <div className="tt-empty" role="status">
              <ClipboardList size={34} />
              <h3>{filter === 'ALL' ? 'Chưa có công việc' : 'Không có công việc phù hợp'}</h3>
              {filter !== 'ALL'
                ? <button onClick={() => setFilter('ALL')}>Xem tất cả công việc</button>
                : student && <p>Thêm công việc đầu tiên để bắt đầu lập kế hoạch khóa luận.</p>}
            </div>
          )}
        </section>
        {action && student && (
          <TaskDialog action={action} total={total} topic={topic} onDismiss={() => setAction(null)}
            onCreated={() => setFilter('ALL')} />
        )}
      </main>
    </MotionConfig>
  )
}
