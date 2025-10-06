import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, auth } from '../services/api.js'

export default function Post() {
  const { id } = useParams()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const p = await api.get(`/api/posts/${id}`)
        const c = await api.get(`/api/posts/${id}/comments`, { params: { limit: 50 } })
        if (!ignore) {
          setPost(p?.data ?? p ?? null)
          const list = Array.isArray(c?.data?.items)
            ? c.data.items
            : Array.isArray(c?.items)
              ? c.items
              : Array.isArray(c)
                ? c
                : []
          setComments(list)
        }
      } catch (e) {
        if (!ignore) setError('Пост не знайдено')
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    load()
    return () => { ignore = true }
  }, [id])

  async function submitComment(e) {
    e.preventDefault()
    if (!newComment.trim()) return
    try {
      await api.post(`/api/posts/${id}/comments`, { content: newComment })
      setNewComment('')
      const c = await api.get(`/api/posts/${id}/comments`, { params: { limit: 50 } })
      const list = Array.isArray(c?.data?.items)
        ? c.data.items
        : Array.isArray(c?.items)
          ? c.items
          : Array.isArray(c)
            ? c
            : []
      setComments(list)
    } catch (e) {
      alert('Потрібна авторизація для коментування')
    }
  }

  if (loading) return <p>Завантаження…</p>
  if (error) return <p className="text-red-600">{error}</p>
  if (!post) return null

  return (
    <article className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{post.title}</h1>
        {post.tags?.length ? (
          <div className="text-sm text-gray-500 mt-2">Теги: {post.tags.join(', ')}</div>
        ) : null}
      </div>
      <div className="ios-card p-4">
        {post.content}
      </div>

      <section>
        <h2 className="text-xl font-semibold mb-3">Коментарі</h2>
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="ios-card p-3">
              <div className="text-sm text-gray-600">
                {c.author?.fullName || c.author?.username || 'Користувач'}
              </div>
              <div>{c.content}</div>
            </li>
          ))}
        </ul>

        <form onSubmit={submitComment} className="mt-4 space-y-2">
          <textarea
            className="ios-input"
            rows={3}
            placeholder="Ваш коментар"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <button className="ios-btn">Надіслати</button>
        </form>
      </section>
    </article>
  )
}


