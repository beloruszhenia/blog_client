import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'

export default function EditPost() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [form, setForm] = useState({
    title: '',
    content: '',
    excerpt: '',
    tags: '',
    status: 'draft'
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadPost() {
      try {
        const post = await api.get(`/api/posts/${id}`)
        const p = post?.post || post?.data?.post || post || null
        if (p) {
          setForm({
            title: p.title || '',
            content: p.content || '',
            excerpt: p.excerpt || '',
            tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
            status: p.status || 'draft'
          })
        }
      } catch (e) {
        setError('Не вдалося завантажити пост')
      } finally {
        setLoading(false)
      }
    }
    loadPost()
  }, [id])

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!user) {
      toast.error('Потрібно увійти для редагування поста')
      return
    }
    setSaving(true)
    setError('')
    try {
      const tags = form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : []
      await api.put(`/api/posts/${id}`, {
        ...form,
        tags
      })
      toast.success('Пост успішно оновлено!')
      navigate(`/post/${id}`)
    } catch (e) {
      setError(e?.message || 'Помилка оновлення поста')
      toast.error(e?.message || 'Помилка оновлення поста')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p>Завантаження...</p>
  if (error) return <p className="text-red-600">{error}</p>
  if (!user) {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold mb-4">Редагувати пост</h1>
        <p className="text-gray-600">Потрібно увійти для редагування поста</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Редагувати пост</h1>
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
          <option value="archived">Архівовано</option>
        </select>
        {error && <p className="text-red-600">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="ios-btn disabled:opacity-50">
            {saving ? 'Збереження...' : 'Зберегти'}
          </button>
          <button type="button" onClick={() => navigate(`/post/${id}`)} className="ios-btn-ghost">
            Скасувати
          </button>
        </div>
      </form>
    </div>
  )
}
