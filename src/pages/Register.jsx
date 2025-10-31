import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'

export default function Register() {
  const navigate = useNavigate()
  const { loginWithToken } = useAuth()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!form.username || !form.email || !form.password) {
      setError("Усі поля обов'язкові")
      return
    }
    setLoading(true)
    setError('')
    try {
      await api.post('/api/users/register', form)
      const login = await api.post('/api/users/login', { email: form.email, password: form.password })
      const token = login.data?.token || login.token || login?.accessToken
      if (token) {
        await loginWithToken(token)
        toast.success('Реєстрація успішна!')
        navigate('/')
      }
    } catch (e) {
      setError(e?.message || 'Помилка реєстрації')
      toast.error(e?.message || 'Помилка реєстрації')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Реєстрація</h1>
      <form onSubmit={onSubmit} className="space-y-3 ios-card p-4">
        <input className="ios-input" placeholder="Ім'я користувача" value={form.username} onChange={(e) => setField('username', e.target.value)} />
        <input className="ios-input" placeholder="Email" value={form.email} onChange={(e) => setField('email', e.target.value)} />
        <input className="ios-input" placeholder="Пароль" type="password" value={form.password} onChange={(e) => setField('password', e.target.value)} />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={loading} className="ios-btn w-full disabled:opacity-50">Зареєструватися</button>
      </form>
      <p className="mt-3 text-sm">Вже є акаунт? <Link to="/login" className="ios-link">Вхід</Link></p>
    </div>
  )
}


