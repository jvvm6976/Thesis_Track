import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import type { Topic, User } from './types'

// Notify the other role about workflow changes while its dashboard is open.
export function useUpdates(user:User, topics?:Topic[]) {
  const navigate = useNavigate()
  const previous = useRef<Topic[] | undefined>(undefined)
  useEffect(() => {
    if (!topics) return
    const old = previous.current
    previous.current = topics
    if (!old) return
    for (const topic of topics) {
      const last = old.find(item => item.id === topic.id)
      if (!last) continue
      const tasks = new Map(last.tasks.map(t => [t.id,t]))
      for (const task of topic.tasks) {
        const prior = tasks.get(task.id)?.status
        if (prior === task.status) continue
        const message = user.role === 'LECTURER'
          ? task.status === 'PENDING' && 'Có công việc mới chờ duyệt'
          : prior === 'PENDING' && (task.status === 'COMPLETED' ? 'Giảng viên đã phê duyệt' : 'Giảng viên yêu cầu chỉnh sửa')
        if (message) {
          toast(message, {
            description:user.role === 'LECTURER' ? topic.name + ' · ' + task.name : task.name,
            action:{label:'Xem', onClick:() => navigate('/topics/'+topic.id+'/tasks/'+task.id)}
          })
        }
      }
    }
  },[topics,user,navigate])
}
