import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'

export default function EditProfile() {
  const navigate = useNavigate()
  const { user, loadProfile } = useAuth()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    avatar: ''
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [avatarPreview, setAvatarPreview] = useState('')
  const [avatarFile, setAvatarFile] = useState(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  useEffect(() => {
    if (user?.user) {
      const u = user.user
      setForm({
        firstName: u.firstName || '',
        lastName: u.lastName || '',
        bio: u.bio || '',
        avatar: u.avatar || ''
      })
      // Show full URL if avatar is a server path
      const avatar = u.avatar || ''
      if (typeof avatar === 'string' && avatar) {
        if (avatar.startsWith('/uploads/')) {
          setAvatarPreview(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${avatar}`)
        } else {
          setAvatarPreview(avatar)
        }
      } else {
        setAvatarPreview('')
      }
      setLoading(false)
    } else if (user === null) {
      setLoading(false)
      toast.error('Потрібно увійти для редагування профілю')
      navigate('/login')
    }
  }, [user, navigate])

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
    
    // Update preview when avatar URL changes
    if (key === 'avatar') {
      setAvatarPreview(value)
    }
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0]    
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Будь ласка, виберіть файл зображення')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Файл занадто великий (максимум 5MB)')
      return
    }

    // Local preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setAvatarPreview(reader.result)
    }
    reader.readAsDataURL(file)
    setAvatarFile(file)

    // Upload to server
    setUploadingAvatar(true)
    try {
      // Try specific avatar endpoint first, if not exists - use profile update
      let result
      try {
        result = await api.upload('/api/users/profile/avatar', file, 'avatar')
      } catch (uploadError) {
        // If specific endpoint doesn't exist, try updating profile with file
        // Alternative: send file in FormData to PUT /api/users/profile
        console.warn('Avatar endpoint not found, trying alternative method')
        throw uploadError // Re-throw to show error
      }
      
      // Per OpenAPI: { success, message, data: { user } }
      // Avatar path is in result.data.user.avatar or result.user.avatar
      const user = result?.data?.user || result?.user || result?.data || result
      const avatarPath = user?.avatar || result?.avatar || result?.path || result?.url
      
      if (avatarPath && typeof avatarPath === 'string') {
        setField('avatar', avatarPath)
        // Update preview with server path
        if (avatarPath.startsWith('/uploads/')) {
          setAvatarPreview(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${avatarPath}`)
        } else {
          setAvatarPreview(avatarPath)
        }
        toast.success('Аватар завантажено!')
      } else {
        console.error('Invalid server response:', result)
        throw new Error('Невалідна відповідь сервера. Очікується шлях до файлу.')
      }
    } catch (e) {
      // Don't clear preview on error - user might want to retry
      const errorMsg = e?.message || 'Не вдалося завантажити аватар'
      
      // Check if it's 404 (endpoint doesn't exist) vs 401 (auth error)
      if (errorMsg.includes('404') || errorMsg.includes('Not found')) {
        toast.error('Endpoint для завантаження аватара не знайдено. Можливо, використовуйте URL аватара.')
      } else if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        toast.error('Помилка авторизації. Перевірте, чи ви увійшли в систему.')
        // Don't automatically logout - let user retry or check token
      } else {
        toast.error(errorMsg)
      }
      
      // Keep preview so user can see what they selected
    } finally {
      setUploadingAvatar(false)
    }
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!user) {
      toast.error('Потрібно увійти для редагування профілю')
      return
    }

    setSaving(true)
    setError('')
    try {
      await api.put('/api/users/profile', form)
      await loadProfile() // Refresh profile in context
      toast.success('Профіль успішно оновлено!')
      navigate('/')
    } catch (e) {
      setError(e?.message || 'Помилка оновлення профілю')
      toast.error(e?.message || 'Помилка оновлення профілю')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto">
        <p>Завантаження...</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Редагувати профіль</h1>
      
      <form onSubmit={onSubmit} className="space-y-4 ios-card p-6">
        {/* Avatar Preview */}
        <div className="flex flex-col items-center gap-4">
          {(() => {
            let avatarSrc = null
            if (avatarPreview && typeof avatarPreview === 'string') {
              if (avatarPreview.startsWith('data:') || avatarPreview.startsWith('http')) {
                avatarSrc = avatarPreview
              } else if (avatarPreview.startsWith('/uploads/')) {
                avatarSrc = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${avatarPreview}`
              } else if (avatarPreview.trim()) {
                avatarSrc = avatarPreview
              }
            }
            
            return avatarSrc ? (
              <img
                src={avatarSrc}
                alt="Avatar preview"
                className="w-24 h-24 rounded-full object-cover border-2 border-gray-300"
                onError={() => setAvatarPreview('')}
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                Немає фото
              </div>
            )
          })()}
          
          <label className="ios-btn-ghost cursor-pointer">
            {uploadingAvatar ? 'Завантаження...' : 'Завантажити аватар'}
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              disabled={uploadingAvatar}
              className="hidden"
            />
          </label>
        </div>

        <input
          className="ios-input"
          placeholder="URL аватара (альтернатива)"
          value={form.avatar}
          onChange={(e) => setField('avatar', e.target.value)}
        />

        <input
          className="ios-input"
          placeholder="Ім'я"
          value={form.firstName}
          onChange={(e) => setField('firstName', e.target.value)}
        />

        <input
          className="ios-input"
          placeholder="Прізвище"
          value={form.lastName}
          onChange={(e) => setField('lastName', e.target.value)}
        />

        <textarea
          className="ios-input"
          rows={4}
          placeholder="Біографія"
          value={form.bio}
          onChange={(e) => setField('bio', e.target.value)}
        />

        <div className="text-sm text-gray-500">
          <p>Email: {user.user?.email}</p>
          <p>Username: {user.user?.username}</p>
        </div>

        {error && <p className="text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="ios-btn disabled:opacity-50">
            {saving ? 'Збереження...' : 'Зберегти'}
          </button>
          <button type="button" onClick={() => navigate('/')} className="ios-btn-ghost">
            Скасувати
          </button>
        </div>
      </form>
    </div>
  )
}
