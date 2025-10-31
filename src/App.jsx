import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import { Toaster } from 'react-hot-toast'

function App() {
  const navigate = useNavigate()
  const { user: me, logout } = useAuth()

  function onLogout() {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <header className="ios-nav">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold">My Blog</Link>
          <nav className="flex items-center gap-2">
            {me && (
              <>
                <button className="ios-btn-ghost" onClick={() => navigate('/add-post')}>Add Post</button>

                {me.user.role === "admin" && (
                  <span className="px-3 py-2 text-gray-700">Admin</span>
                )}
                <button 
                  onClick={() => navigate('/profile/edit')}
                  className="flex items-center gap-2 px-2 py-1 hover:bg-gray-100 rounded-lg"
                >
                  {me.user.avatar && (
                    <img
                      src={me.user.avatar.startsWith('/uploads/')
                        ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${me.user.avatar}`
                        : me.user.avatar}
                      alt="Avatar"
                      className="w-8 h-8 rounded-full object-cover border border-gray-300"
                    />
                  )}
                  <span className="px-3 py-2 text-gray-700">{me.user.fullName || me.user.username || me.user.email}</span>
                </button>
                <button onClick={onLogout} className="ios-btn-ghost">Logout</button>
              </>
            )}
            {!me && (
              <>
                <Link to="/login" className="ios-btn-ghost">Login</Link>
                <Link to="/register" className="ios-btn-ghost">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}

export default App
