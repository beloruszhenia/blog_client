import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, auth } from '../services/api.js'
import toast from 'react-hot-toast'

export default function Post() {
  const { id } = useParams()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [likeLoading, setLikeLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [liked, setLiked] = useState(false)

  useEffect(() => {
    let ignore = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const p = await api.get(`/api/posts/${id}`)
        const c = await api.get(`/api/posts/${id}/comments`, { params: { limit: 50 } })

        if (!ignore) {
          const normalizedPost = p?.post || p?.data?.post || p || null
          setPost(normalizedPost)

          const list = c?.items || c?.comments || []
          setComments(Array.isArray(list) ? list : [])

          // fetch like status once on load to initialize local state
          try {
            const status = await api.get(`/api/posts/${id}/like-status`)
            const isLiked = !!(status?.liked || status?.data?.liked)
            setLiked(isLiked)
          } catch {
            setLiked(false)
          }
        }
      } catch (e) {
        if (!ignore) {
          setError('Пост не знайдено')
          toast.error('Пост не знайдено')
        }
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
      const list = c?.items || c?.comments || []
      setComments(Array.isArray(list) ? list : [])
      toast.success('Коментар додано')
    } catch (e) {
      toast.error('Потрібна авторизація для коментування')
    }
  }

  async function toggleLike() {
    if (!post) return
    if (!auth.getToken()) {
      toast.error('Потрібно увійти, щоб ставити лайки')
      return
    }
    setLikeLoading(true)
    try {
      const wasLiked = liked
      // optimistic UI update
      setLiked(!wasLiked)
      setPost((prev) => {
        if (!prev) return prev
        const current = typeof prev.likesCount === 'number' ? prev.likesCount : 0
        const nextCount = wasLiked ? Math.max(0, current - 1) : current + 1
        return { ...prev, likesCount: nextCount }
      })

      if (wasLiked) {
        await api.delete(`/api/posts/${id}/like`)
      } else {
        await api.post(`/api/posts/${id}/like`)
      }
    } catch (e) {
      // revert optimistic update
      setLiked((v) => !v)
      setPost((prev) => {
        if (!prev) return prev
        const current = typeof prev.likesCount === 'number' ? prev.likesCount : 0
        // since we flipped before, revert by flipping count back
        const nextCount = liked ? current + 1 : Math.max(0, current - 1)
        return { ...prev, likesCount: nextCount }
      })
      toast.error(e?.message || 'Не вдалося оновити лайк')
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
          <button onClick={toggleLike} disabled={likeLoading} className="ios-btn-ghost disabled:opacity-50">{liked ? '💙 Лайкнуто' : '👍 Лайк'}</button>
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


