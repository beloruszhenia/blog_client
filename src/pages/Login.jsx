import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api, auth } from '../services/api.js'

export default function Login() {
  const navigate = useNavigate()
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
      if (token) auth.setToken(token)
      navigate('/')
    } catch (e) {
      setError('Невірні дані для входу')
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
      <p className="mt-3 text-sm">Немає акаунту? <Link to="/register" className="ios-link">Реєстрація</Link></p>
    </div>
  )
}


