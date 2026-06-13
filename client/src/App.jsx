import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import RepoView from './pages/RepoView'
import NewRepo from './pages/NewRepo'
import IssueDetail from './pages/IssueDetail'
import NewIssue from './pages/NewIssue'
import NewPullRequest from './pages/NewPullRequest'
import FileEditor from './pages/FileEditor'
import Search from './pages/Search'
import Settings from './pages/Settings'
import Explore from './pages/Explore'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function HomeRoute() {
  const { user } = useAuth()
  return user ? <Dashboard /> : <Landing />
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/search" element={<Search />} />
        <Route path="/new" element={<ProtectedRoute><NewRepo /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/:owner/:repo/issues/new" element={<ProtectedRoute><NewIssue /></ProtectedRoute>} />
        <Route path="/:owner/:repo/issues/:number" element={<IssueDetail />} />
        <Route path="/:owner/:repo/pulls/new" element={<ProtectedRoute><NewPullRequest /></ProtectedRoute>} />
        <Route path="/:owner/:repo/new-file" element={<ProtectedRoute><FileEditor isNew /></ProtectedRoute>} />
        <Route path="/:owner/:repo/edit/*" element={<ProtectedRoute><FileEditor /></ProtectedRoute>} />
        <Route path="/:owner/:repo" element={<RepoView />} />
        <Route path="/:username" element={<Profile />} />
        <Route path="*" element={
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <h1 className="text-8xl font-bold text-gh-muted mb-4">404</h1>
            <h2 className="text-2xl font-semibold text-white mb-2">This is not the web page you're looking for</h2>
            <p className="text-gh-muted mb-6">The page you were looking for doesn't exist.</p>
            <a href="/" className="px-4 py-2 bg-gh-green text-gh-bg rounded-md text-sm font-medium hover:opacity-90">Take me home</a>
          </div>
        } />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
