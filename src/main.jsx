import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
    import { GoogleOAuthProvider } from '@react-oauth/google'
import './index.css'
import App from './App.jsx'
import Home from './pages/Home.jsx'
import Post from './pages/Post.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import AddPost from './pages/AddPost.jsx'
import EditPost from './pages/EditPost.jsx'
import EditProfile from './pages/EditProfile.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'post/:id', element: <Post /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'add-post', element: <AddPost /> },
      { path: 'post/:id/edit', element: <EditPost /> },
      { path: 'profile/edit', element: <EditProfile /> },
    ],
  },
])

const GOOGLE_CLIENT_ID = import.meta.env?.VITE_GOOGLE_CLIENT_ID || ''

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <RouterProvider router={router} future={{ v7_startTransition: true }} />
      </AuthProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
)
