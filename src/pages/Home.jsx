import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'

export default function Home() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [posts, setPosts] = useState([])
  const [deleting, setDeleting] = useState({})
  const page = Number(searchParams.get('page') || 1)
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || '-createdAt'

  useEffect(() => {
    let ignore = false
    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const res = await api.get('/api/posts', { params: { page, limit: 10, search, sort } })
        // Per docs: { posts, pagination } or { success, data: { posts, pagination } }
        const list = Array.isArray(res?.posts)
          ? res.posts
          : Array.isArray(res?.data?.posts)
            ? res.data.posts
            : []
        if (!ignore) setPosts(list)
      } catch (e) {
        if (!ignore) {
          setError('Не вдалося завантажити пости')
          toast.error('Не вдалося завантажити пости')
        }
      } finally {
        if (!ignore) setIsLoading(false)
      }
    }
    load()
    return () => { ignore = true }
  }, [page, search, sort])

  async function handleDelete(postId, e) {
    e.preventDefault()
    e.stopPropagation()
    
    if (!confirm('Ви впевнені, що хочете видалити цей пост?')) return
    
    setDeleting((d) => ({ ...d, [postId]: true }))
    try {
      await api.delete(`/api/posts/${postId}`)
      setPosts((prev) => prev.filter(p => p.id !== postId))
      toast.success('Пост видалено')
    } catch (e) {
      toast.error('Не вдалося видалити пост')
    } finally {
      setDeleting((d) => ({ ...d, [postId]: false }))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearchParams({ page: String(1), search: e.target.value, sort })}
          placeholder="Пошук..."
          className="ios-input"
        />
      </div>

      {isLoading && <p>Завантаження…</p>}
      {error && <p className="text-red-600">{error}</p>}

      <ul className="grid gap-4">
        {posts.length === 0 && <p>Пости не знайдено</p>}
        {posts.map((p) => (
          <li key={p.id} className="ios-card p-4">
            <Link to={`/post/${p.id}`} className="text-xl font-semibold text-indigo-700 hover:underline">
              {p.title}
            </Link>
            {p.excerpt && <p className="text-gray-600 mt-2">{p.excerpt}</p>}
            <div className="text-sm text-gray-500 mt-2">
              {Array.isArray(p.tags) && p.tags.length > 0 && (
                <span>Теги: {p.tags.join(', ')}</span>
              )}
              <span className="text-gray-400 ml-2">Автор: {p.author.fullName || p.author.username || p.author.email}</span>
              
              {user && p.author.id === user.user.id ? (
                <>
                  <Link to={`/post/${p.id}/edit`} className="text-gray-700 ml-2">Редагувати</Link>                    
                  <span className="text-gray-400 ml-2">|</span>
                  <button 
                    onClick={(e) => handleDelete(p.id, e)} 
                    disabled={deleting[p.id]}
                    className="text-red-600 ml-2 hover:underline disabled:opacity-50"
                  >
                    {deleting[p.id] ? 'Видалення...' : 'Видалити'}
                  </button>
                </>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between">
        <button
          className="ios-btn-ghost disabled:opacity-50"
          onClick={() => setSearchParams({ page: String(Math.max(1, page - 1)), search, sort })}
          disabled={page <= 1}
        >Попередня</button>
        <span>Сторінка {page}</span>
        <button
          className="ios-btn-ghost"
          onClick={() => setSearchParams({ page: String(page + 1), search, sort })}
        >Наступна</button>
      </div>
    </div>
  )
}


