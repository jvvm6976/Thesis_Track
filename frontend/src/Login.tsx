import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, CircleAlert, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, Check } from 'lucide-react'
import { api, errorMessage } from './api'
import type { User } from './types'
import Campus from './Campus'
import './login.css'

export function Brand() {
  return <span className="app-brand"><img src="/mark.svg" alt=""/><span>Thesis<b>Track</b></span></span>
}

type Session = { token: string; user: User }
const emailKey = 'thesis.saved-email'

export default function Login({onLogin}: {onLogin: (session:Session) => void}) {
  const [saved] = useState(() => localStorage.getItem(emailKey) || '')
  const [show,setShow] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Vui lòng nhập địa chỉ email hợp lệ.')
    if (!form.get('password')) return setError('Vui lòng nhập mật khẩu.')
    setError('')
    setBusy(true)
    try {
      const {data} = await api.post<Session>('/auth/login',{email,password:form.get('password')})
      if (form.has('remember')) localStorage.setItem(emailKey,email)
      else localStorage.removeItem(emailKey)
      onLogin(data)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return <main className="login">
    <section className="login-art">
      <Brand/>
      <h1>Quản lý tiến độ<br/><em>khóa luận
        <svg viewBox="0 0 290 14" fill="none" aria-hidden="true">
          <path d="M3 12Q120 -4 287 8" stroke="#6596fa" strokeWidth="4" strokeLinecap="round"/>
        </svg>
      </em></h1>
      <Campus/>
    </section>
    <section className="login-panel">
      <motion.form onSubmit={submit} noValidate className="login-form"
        initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{ease:[.16,.85,.22,1],duration:.55}}>
        <h2>Đăng nhập</h2>
        <p>Chào mừng bạn trở lại với ThesisTrack.</p>
        <label htmlFor="email">Email</label>
        <div className="login-field">
          <Mail size={19}/><input id="email" type="email" name="email" autoComplete="username"
            placeholder="Nhập địa chỉ email" defaultValue={saved} onChange={() => setError('')} required/>
        </div>
        <label htmlFor="password">Mật khẩu</label>
        <div className="login-field">
          <LockKeyhole size={19}/>
          <input id="password" type={show?'text':'password'} name="password" autoComplete="current-password"
            placeholder="Nhập mật khẩu" onChange={() => setError('')} required/>
          <button type="button" onClick={() => setShow(!show)} aria-label={show?'Ẩn mật khẩu':'Hiện mật khẩu'}>
            {show?<EyeOff size={19}/>:<Eye size={19}/>}
          </button>
        </div>
        <label className="login-save">
          <input name="remember" type="checkbox" defaultChecked={!!saved}/>
          <span><Check strokeWidth={3} size={13}/></span>Ghi nhớ email
        </label>
        <AnimatePresence initial={false}>
          {error && <motion.div role="alert" className="login-error" initial={{height:0,opacity:0}}
            animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}>
            <div><CircleAlert size={18}/>{error}</div>
          </motion.div>}
        </AnimatePresence>
        <button type="submit" className="login-submit" disabled={busy}>
          {busy ? <><LoaderCircle className="animate-spin" size={19}/>Đang đăng nhập…</> :
            <>Đăng nhập <ArrowRight size={19}/></>}
        </button>
      </motion.form>
    </section>
  </main>
}
