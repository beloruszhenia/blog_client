import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, auth } from '../services/api.js'

export default function Post() {
  const { id } = useParams()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [likeLoading, setLikeLoading] = useState(false)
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

  async function toggleLike() {
    if (!post) return
    setLikeLoading(true)
    try {
      await api.post(`/api/posts/${id}/like`)
      const updated = await api.get(`/api/posts/${id}`)
      setPost(updated?.data ?? updated ?? null)
    } catch {
      // ignore
    } finally {
      setLikeLoading(false)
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
        <div className="mt-3 flex items-center gap-3">
          <button onClick={toggleLike} disabled={likeLoading} className="ios-btn-ghost disabled:opacity-50">👍 Лайк</button>
          {typeof post.likesCount === 'number' && (
            <span className="text-sm text-gray-600">{post.likesCount} лайків</span>
          )}
        </div>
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
          <button className="ios-btn" disabled={!auth.getToken()}>Надіслати</button>
          {!auth.getToken() && (
            <p className="text-sm text-gray-500">Увійдіть, щоб залишити коментар</p>
          )}
        </form>
      </section>
    </article>
  )
}


