import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { GoogleLogin } from '@react-oauth/google'
import toast from 'react-hot-toast'

export default function Login() {
  const navigate = useNavigate()
  const { loginWithToken } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/api/users/login', { email, password })
      const token = res.data?.token || res.token || res?.accessToken
      if (token) {
        await loginWithToken(token)
        toast.success('Вхід успішний!')
        navigate('/')
      }
    } catch (e) {
      setError('Невірні дані для входу')
      toast.error('Невірні дані для входу')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Вхід</h1>
      <form onSubmit={onSubmit} className="space-y-3 ios-card p-4">
        <input className="ios-input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="ios-input" placeholder="Пароль" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={loading} className="ios-btn w-full disabled:opacity-50">Увійти</button>
      </form>
      <div className="ios-card p-4 mt-3 flex justify-center">
        <GoogleLogin
          onSuccess={async ({ credential }) => {
            try {
              const res = await api.post('/api/auth/google', { idToken: credential })
              const token = res?.token || res?.data?.token || res?.accessToken
              if (token) {
                await loginWithToken(token)
                toast.success('Вхід через Google успішний!')
                navigate('/')
              }
            } catch (e) {
              toast.error('Google вхід не вдався')
            }
          }}
          onError={() => toast.error('Google вхід не вдався')}
        />
      </div>
      <p className="mt-3 text-sm">Немає акаунту? <Link to="/register" className="ios-link">Реєстрація</Link></p>
    </div>
  )
}


