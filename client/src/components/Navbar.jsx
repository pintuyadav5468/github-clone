import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Bell, Plus, GitBranch, ChevronDown, Menu, X, Book, Users, Star } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)

  const handleSearch = e => {
    e.preventDefault()
    if (q.trim()) { nav(`/search?q=${encodeURIComponent(q)}`); setQ('') }
  }

  return (
    <nav className="sticky top-0 z-50 bg-gh-surface border-b border-gh-border h-14 flex items-center px-4 gap-4">
      {/* Logo */}
      <Link to="/" className="text-gh-text hover:text-white shrink-0">
        <svg height="32" viewBox="0 0 16 16" width="32" fill="currentColor">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
        </svg>
      </Link>

      {/* Search */}
      <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm">
        <div className="relative w-full">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gh-muted" />
          <input
            value={q} onChange={e => setQ(e.target.value)}
            placeholder="Search or jump to..."
            className="w-full bg-gh-bg border border-gh-border rounded-md pl-8 pr-3 py-1.5 text-gh-text text-sm focus:outline-none focus:border-gh-blue focus:ring-1 focus:ring-gh-blue placeholder-gh-muted"
          />
        </div>
      </form>

      <div className="hidden md:flex items-center gap-1 ml-2">
        <Link to="/explore" className="px-3 py-1.5 text-sm text-gh-text hover:text-white rounded-md hover:bg-gh-surface2">Explore</Link>
        {user && <Link to={`/${user.username}`} className="px-3 py-1.5 text-sm text-gh-text hover:text-white rounded-md hover:bg-gh-surface2">Profile</Link>}
      </div>

      <div className="flex-1" />

      {user ? (
        <div className="flex items-center gap-2">
          <Link to="/notifications" className="p-1.5 text-gh-muted hover:text-white rounded-md hover:bg-gh-surface2 hidden md:flex">
            <Bell size={18} />
          </Link>
          <div className="relative">
            <button onClick={() => setDropOpen(!dropOpen)} className="flex items-center gap-1 p-1.5 text-gh-muted hover:text-white rounded-md hover:bg-gh-surface2">
              <Plus size={18} />
              <ChevronDown size={12} />
            </button>
            {dropOpen && (
              <div className="absolute right-0 mt-1 w-44 bg-gh-surface border border-gh-border rounded-lg shadow-lg overflow-hidden z-50" onClick={() => setDropOpen(false)}>
                <Link to="/new" className="flex items-center gap-2 px-4 py-2 text-sm text-gh-text hover:bg-gh-surface2"><Book size={14} /> New repository</Link>
                <hr className="border-gh-border" />
                <Link to="/new-issue" className="flex items-center gap-2 px-4 py-2 text-sm text-gh-text hover:bg-gh-surface2"><GitBranch size={14} /> New issue</Link>
              </div>
            )}
          </div>
          <div className="relative">
            <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-1">
              <img src={user.avatar_url} alt={user.username} className="w-7 h-7 rounded-full ring-1 ring-gh-border" />
              <ChevronDown size={12} className="text-gh-muted" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-1 w-52 bg-gh-surface border border-gh-border rounded-lg shadow-lg overflow-hidden z-50" onClick={() => setMenuOpen(false)}>
                <div className="px-4 py-3 border-b border-gh-border">
                  <p className="text-xs text-gh-muted">Signed in as</p>
                  <p className="text-sm font-semibold text-white">{user.username}</p>
                </div>
                <Link to={`/${user.username}`} className="flex items-center gap-2 px-4 py-2 text-sm text-gh-text hover:bg-gh-surface2"><Users size={14}/> Your profile</Link>
                <Link to={`/${user.username}?tab=repos`} className="flex items-center gap-2 px-4 py-2 text-sm text-gh-text hover:bg-gh-surface2"><Book size={14}/> Your repositories</Link>
                <Link to={`/${user.username}?tab=stars`} className="flex items-center gap-2 px-4 py-2 text-sm text-gh-text hover:bg-gh-surface2"><Star size={14}/> Your stars</Link>
                <Link to="/settings" className="flex items-center gap-2 px-4 py-2 text-sm text-gh-text hover:bg-gh-surface2">Settings</Link>
                <hr className="border-gh-border" />
                <button onClick={signOut} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-gh-text hover:bg-gh-surface2">Sign out</button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Link to="/login" className="px-3 py-1.5 text-sm text-gh-text hover:text-white rounded-md border border-gh-border hover:border-gh-muted">Sign in</Link>
          <Link to="/register" className="px-3 py-1.5 text-sm bg-gh-green text-gh-bg rounded-md hover:opacity-90 font-medium">Sign up</Link>
        </div>
      )}
    </nav>
  )
}
