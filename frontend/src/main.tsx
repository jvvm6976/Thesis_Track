import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, Navigate, useParams, useLocation, useNavigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { MotionConfig, motion } from 'motion/react'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, ChevronRight, LogOut, RotateCcw } from 'lucide-react'
import { Toaster, toast } from 'sonner'
import '@fontsource-variable/inter'
import './global.css'
import { api, errorMessage, tokenKey } from './api'
import type { Topic, User } from './types'
import Login, { Brand } from './Login'
import { useUpdates } from './useUpdates'

const Dashboard = lazy(() => import('./dashboard/Dashboard'))
const Topics = lazy(() => import('./dashboard/Topics'))
const Workspace = lazy(() => import('./review/Workspace'))
const client = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 3000 } } })

function Loading() {
  return <div className="app-loading" role="status" aria-label="Đang tải"><span /></div>
}

function Notice({ message, retry }: { message: string; retry?: () => void }) {
  return <main className="app-notice">
    <p>{message}</p>
    {retry ? <button onClick={retry}><RotateCcw size={16}/> Thử lại</button> : <Link to="/">Về trang chủ</Link>}
  </main>
}

function Header({user, logout}: {user: User; logout: () => void}) {
  const {pathname} = useLocation()
  const isTask = pathname.includes('/tasks/')
  const isLecturer = user.role === 'LECTURER'
  const role = isLecturer ? 'Giảng viên' : 'Sinh viên'
  const initials = user.fullName.split(/\s+/).slice(-2).map(part => part[0]).join('')
  return <header className={'app-header' + (isTask ? ' app-wide' : '')}>
    <div className="app-bar">
      <Link to="/" aria-label="ThesisTrack, trang chủ"><Brand /></Link>
      <nav aria-label="Điều hướng">
        {isLecturer && <Link to="/">Đề tài hướng dẫn</Link>}
        {(!isLecturer || pathname !== '/') && <>
          {isLecturer && <ChevronRight size={15}/>}
          <Link to={pathname.split('/tasks/')[0]}>Tổng quan đề tài</Link>
        </>}
        {isTask && <><ChevronRight size={15}/><span>Chi tiết công việc</span></>}
      </nav>
      <Menu.Root>
        <Menu.Trigger className="app-account" aria-label="Tài khoản">
          <span className="app-initials">{initials}</span>
          <span className="app-meta">{user.fullName}<small>{role}</small></span>
          <ChevronDown size={16}/>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content align="end" sideOffset={12} className="app-menu">
            <Menu.Label>{user.fullName} · {role}<small>{user.email}</small></Menu.Label>
            <Menu.Item onSelect={logout}><LogOut size={16}/>Đăng xuất</Menu.Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </div>
  </header>
}

function Detail({user, topics}: {user: User; topics: Topic[]}) {
  const {id, taskId} = useParams()
  const topic = topics.find(t => t.id === Number(id))
  if (!topic) return <Notice message="Không tìm thấy đề tài trong tài khoản của bạn."/>
  if (!taskId) return <Dashboard topic={topic} user={user}/>
  const task = topic.tasks.find(t => t.id === Number(taskId))
  if (!task) return <Notice message="Công việc không tồn tại trong đề tài này."/>
  return <Workspace task={task} user={user} topic={topic}/>
}

function Home({user}: {user: User}) {
  const {pathname} = useLocation()
  const {data: topics, error, refetch} = useQuery({
    queryKey: ['topics',user.id],
    queryFn: async ({signal}) => (await api.get<Topic[]>('/topics',{signal})).data,
    refetchInterval: 8000
  })
  useUpdates(user,topics)
  if (!topics) return error ? <Notice message={errorMessage(error)} retry={refetch}/> : <Loading/>
  return <Suspense fallback={<Loading/>}>
    <motion.div key={pathname} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}}
      transition={{duration:.25,ease:[.22,.7,.22,1]}}>
      <Routes>
        <Route path="/" element={user.role === 'LECTURER' ? <Topics topics={topics} user={user}/> :
          topics.length ? <Navigate replace to={'/topics/'+topics[0].id}/> :
          <Notice message="Bạn chưa được phân công đề tài." retry={refetch}/>}/>
        <Route path="/topics/:id" element={<Detail topics={topics} user={user}/>}/>
        <Route path="/topics/:id/tasks/:taskId" element={<Detail topics={topics} user={user}/>}/>
        <Route path="*" element={<Navigate replace to="/"/>}/>
      </Routes>
    </motion.div>
  </Suspense>
}

function App() {
  const [authenticated, setAuthenticated] = useState(() => !!sessionStorage.getItem(tokenKey))
  const navigate = useNavigate()
  const {data: user, error, refetch} = useQuery({
    queryKey: ['me'], enabled: authenticated, staleTime: Infinity, retry: false,
    queryFn: async ({signal}) => (await api.get<User>('/auth/me',{signal})).data
  })
  function endSession() {
    toast.dismiss()
    sessionStorage.removeItem(tokenKey)
    client.clear()
    setAuthenticated(false)
  }
  useEffect(() => {
    function expire() {
      endSession()
      toast.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
    }
    window.addEventListener('session-expired', expire)
    return () => window.removeEventListener('session-expired', expire)
  }, [])
  if (!authenticated) return <Login onLogin={({token,user}) => {
    sessionStorage.setItem(tokenKey,token)
    client.setQueryData(['me'],user)
    setAuthenticated(true)
  }}/>
  if (!user) return error ? <Notice message={errorMessage(error)} retry={refetch}/> : <Loading/>
  return <>
    <Header user={user} logout={() => {endSession(); navigate('/',{replace:true})}}/>
    <Home user={user}/>
  </>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={client}>
        <BrowserRouter><App/></BrowserRouter>
        <Toaster position="bottom-center" richColors/>
      </QueryClientProvider>
    </MotionConfig>
  </StrictMode>
)
