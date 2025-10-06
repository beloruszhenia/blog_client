import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../services/api.js'

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [posts, setPosts] = useState([])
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
        // Support responses: array; { items, pagination }; { data: { posts, pagination } }
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.items)
            ? res.items
            : Array.isArray(res?.data?.posts)
              ? res.data.posts
              : Array.isArray(res?.data)
                ? res.data
                : []
        if (!ignore) setPosts(list)
      } catch (e) {
        if (!ignore) setError('Не вдалося завантажити пости')
      } finally {
        if (!ignore) setIsLoading(false)
      }
    }
    load()
    return () => { ignore = true }
  }, [page, search, sort])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearchParams({ page: String(1), search: e.target.value })}
          placeholder="Пошук..."
          className="ios-input"
        />
      </div>

      {isLoading && <p>Завантаження…</p>}
      {error && <p className="text-red-600">{error}</p>}

      <ul className="grid gap-4">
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
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between">
        <button
          className="ios-btn-ghost disabled:opacity-50"
          onClick={() => setSearchParams({ page: String(Math.max(1, page - 1)), search })}
          disabled={page <= 1}
        >Попередня</button>
        <span>Сторінка {page}</span>
        <button
          className="ios-btn-ghost"
          onClick={() => setSearchParams({ page: String(page + 1), search })}
        >Наступна</button>
      </div>
    </div>
  )
}


