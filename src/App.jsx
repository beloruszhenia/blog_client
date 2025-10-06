import { Outlet, Link } from 'react-router-dom'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="ios-nav">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold">My Blog</Link>
          <nav className="flex items-center gap-2">
            <Link to="/" className="ios-btn-ghost">Home</Link>
            <Link to="/login" className="ios-btn-ghost">Login</Link>
            <Link to="/register" className="ios-btn-ghost">Register</Link>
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
