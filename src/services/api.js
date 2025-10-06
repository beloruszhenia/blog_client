const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL)
  ? import.meta.env.VITE_API_URL
  : 'http://localhost:5000'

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
  const raw = contentType.includes('application/json') ? await res.json().catch(() => ({})) : await res.text()
  // Unwrap common API shapes: { success, data }, or direct array/object
  const data = (raw && typeof raw === 'object' && 'success' in raw && 'data' in raw)
    ? raw.data
    : raw
  if (!res.ok) {
    let message = 'Request error'
    if (typeof raw === 'string') {
      message = raw
    } else if (raw && typeof raw === 'object') {
      message = raw.message || message
      if (Array.isArray(raw.errors) && raw.errors.length) {
        const details = raw.errors.map((e) => e.message || (e.field ? `${e.field} invalid` : '')).filter(Boolean).join('; ')
        if (details) message = `${message}: ${details}`
      }
    }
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


