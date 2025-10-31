import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'

export default function AddPost() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [form, setForm] = useState({
    title: '',
    content: '',
    excerpt: '',
    tags: '',
    status: 'draft'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!user) {
      toast.error('Потрібно увійти для створення поста')
      return
    }
    setLoading(true)
    setError('')
    try {
      const tags = form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : []
      await api.post('/api/posts', {
        ...form,
        tags
      })
      toast.success('Пост успішно створено!')
      navigate('/')
    } catch (e) {
      setError(e?.message || 'Помилка створення поста')
      toast.error(e?.message || 'Помилка створення поста')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold mb-4">Створити пост</h1>
        <p className="text-gray-600">Потрібно увійти для створення поста</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Створити пост</h1>
      <form onSubmit={onSubmit} className="space-y-4 ios-card p-6">
        <input
          className="ios-input"
          placeholder="Заголовок"
          value={form.title}
          onChange={(e) => setField('title', e.target.value)}
          required
        />
        <textarea
          className="ios-input"
          rows={4}
          placeholder="Короткий опис"
          value={form.excerpt}
          onChange={(e) => setField('excerpt', e.target.value)}
        />
        <textarea
          className="ios-input"
          rows={8}
          placeholder="Контент поста"
          value={form.content}
          onChange={(e) => setField('content', e.target.value)}
          required
        />
        <input
          className="ios-input"
          placeholder="Теги (через кому)"
          value={form.tags}
          onChange={(e) => setField('tags', e.target.value)}
        />
        <select
          className="ios-input"
          value={form.status}
          onChange={(e) => setField('status', e.target.value)}
        >
          <option value="draft">Чернетка</option>
          <option value="published">Опубліковано</option>
        </select>
        {error && <p className="text-red-600">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="ios-btn disabled:opacity-50">
            {loading ? 'Створення...' : 'Створити'}
          </button>
          <button type="button" onClick={() => navigate('/')} className="ios-btn-ghost">
            Скасувати
          </button>
        </div>
      </form>
    </div>
  )
}
