import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, MotionConfig } from 'motion/react'
import { BookOpenText, ChevronRight, Clock3, FolderSearch, Plus, Search, UserPlus, UsersRound, X } from 'lucide-react'
import { MAX_STUDENTS, type Topic, type User } from '../types'
import { PaperPlane, percent } from './Overview'
import TeamDialog, { normalizeSearch } from './TeamDialog'
import './dashboard.css'

export default function Topics({ topics, user }: { topics: Topic[], user: User }) {
  const [search, setSearch] = useState('')
  const [pendingOnly, setPendingOnly] = useState(false)
  const [dialog, setDialog] = useState<'account' | 'topic' | number | null>(null)
  const selected = typeof dialog === 'number' ? topics.find(topic => topic.id === dialog) : undefined
  const query = normalizeSearch(search)
  const entries = topics.map(topic => ({
    topic, pending: topic.tasks.filter(task => task.status === 'PENDING').length,
  }))
  const pendingTotal = entries.reduce((sum, { pending }) => sum + pending, 0)
  const results = entries.filter(({ topic, pending }) =>
    (!pendingOnly || pending > 0) && (!query || normalizeSearch(topic.name).includes(query) ||
      topic.students.some(member => normalizeSearch(member.fullName + ' ' + member.email).includes(query))))
  const clearFilters = () => { setSearch(''); setPendingOnly(false) }

  return (
    <MotionConfig reducedMotion="user">
      <main className="tt-dashboard">
        <section className="tt-card tt-topic tt-topics-banner">
          <PaperPlane />
          <div className="tt-caption"><BookOpenText size={18} />Giảng viên hướng dẫn</div>
          <h1>Đề tài phụ trách</h1>
          <p>{user.fullName} · {topics.length} đề tài · {pendingTotal} công việc chờ duyệt</p>
          <div className="tt-create-actions">
            <button type="button" className="tt-button" data-kind="primary" aria-haspopup="dialog"
              onClick={() => setDialog('topic')}>
              <Plus size={18}/>Tạo đề tài
            </button>
            <button type="button" className="tt-button" aria-haspopup="dialog" onClick={() => setDialog('account')}>
              <UserPlus size={17}/>Tạo tài khoản sinh viên
            </button>
          </div>
        </section>
        <section className="tt-card tt-plan">
          <div className="tt-toolbar">
            <h2>Danh sách đề tài</h2>
            <div className="tt-actions tt-search-bar">
              <div className="tt-search">
                <Search size={17} />
                <input type="text" placeholder="Tìm đề tài, sinh viên" aria-label="Tìm đề tài, sinh viên"
                  value={search} onChange={e => setSearch(e.target.value)} />
                {search && <button aria-label="Xóa tìm kiếm" onClick={() => setSearch('')}><X size={17} /></button>}
              </div>
              <button className="tt-button" aria-pressed={pendingOnly} onClick={() => setPendingOnly(!pendingOnly)}>
                <Clock3 size={17} />Chờ duyệt
              </button>
            </div>
          </div>
          <div className="tt-projects">
            {results.map(({ topic, pending }, order) => (
              <motion.div key={topic.id} className="tt-project-row" layout="position" initial={{ opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0, transition: { duration: .24, delay: Math.min(order, 5) * .035 } }}>
                <Link to={`/topics/${topic.id}`} className="tt-project">
                  <span className="tt-initials" aria-hidden="true">
                    {topic.students.length === 1
                      ? topic.students[0].fullName.trim().split(/\s+/).slice(-2).map(word => word[0]).join('')
                      : <UsersRound size={21}/>}
                  </span>
                  <div className="tt-project-name">
                    <h3>{topic.name}</h3>
                    <p>{topic.students.map(member => member.fullName).join(' · ')}</p>
                  </div>
                  <div className="tt-project-progress">
                    <span>Tiến độ<strong>{percent(topic.progress)}</strong></span>
                    <div>
                      <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: topic.progress / 100 }}
                        transition={{ duration: .6, ease: 'easeOut' }} />
                    </div>
                  </div>
                  <span className="tt-badge" data-status={pending ? 'PENDING' : undefined}>
                    <Clock3 size={15} />{pending} chờ duyệt
                  </span>
                  <ChevronRight size={18} className="tt-arrow" />
                </Link>
                {topic.students.length < MAX_STUDENTS ? (
                  <button className="tt-roster" type="button" aria-haspopup="dialog"
                    aria-label={'Thêm sinh viên vào ' + topic.name}
                    title="Thêm sinh viên" onClick={() => setDialog(topic.id)}>
                    <UserPlus size={17}/>{topic.students.length}/{MAX_STUDENTS}
                  </button>
                ) : (
                  <span className="tt-roster" title="Đã đủ sinh viên"><UsersRound size={17}/>{MAX_STUDENTS}/{MAX_STUDENTS}</span>
                )}
              </motion.div>
            ))}
          </div>
          {!results.length && (
            <div className="tt-empty" role="status">
              <FolderSearch size={34} />
              <h3>{topics.length ? 'Không tìm thấy đề tài phù hợp' : 'Chưa có đề tài được phân công'}</h3>
              {(search || pendingOnly) && (
                <button onClick={clearFilters}>Xem tất cả đề tài</button>
              )}
            </div>
          )}
        </section>
        {(dialog === 'topic' || dialog === 'account') &&
          <TeamDialog mode={dialog} onCreated={clearFilters} onClose={() => setDialog(null)}/>}
        {selected && <TeamDialog mode="add" topic={selected} onClose={() => setDialog(null)}/>}
      </main>
    </MotionConfig>
  )
}
