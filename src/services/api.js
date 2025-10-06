const API_BASE = 'http://localhost:5000'

function getStoredToken() {
  try {
    return localStorage.getItem('auth_token') || ''
  } catch {
    return ''
  }
}

export const auth = {
  getToken() {
    return getStoredToken()
  },
  setToken(token) {
    try { localStorage.setItem('auth_token', token) } catch {}
  },
  clear() {
    try { localStorage.removeItem('auth_token') } catch {}
  },
}

async function request(path, { method = 'GET', body, params, authRequired } = {}) {
  const url = new URL(path.startsWith('http') ? path : API_BASE + path)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v))
    })
  }

  const headers = { 'Content-Type': 'application/json' }
  const token = getStoredToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json().catch(() => ({})) : await res.text()
  if (!res.ok) {
    const message = typeof data === 'string' ? data : (data?.message || 'Request error')
    throw new Error(message)
  }
  return { data, status: res.status }
}

export const api = {
  get: (path, opts) => request(path, { method: 'GET', ...(opts || {}) }).then(r => r.data),
  post: (path, body, opts) => request(path, { method: 'POST', body, ...(opts || {}) }).then(r => r.data),
  put: (path, body, opts) => request(path, { method: 'PUT', body, ...(opts || {}) }).then(r => r.data),
  delete: (path, opts) => request(path, { method: 'DELETE', ...(opts || {}) }).then(r => r.data),
}


