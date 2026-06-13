import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Book, Star, GitFork, Clock, Plus, GitBranch } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getUserRepos, getExplore } from '../api'
import RepoCard from '../components/RepoCard'
import { formatDistanceToNow } from 'date-fns'

export default function Dashboard() {
  const { user } = useAuth()
  const [repos, setRepos] = useState([])
  const [explore, setExplore] = useState([])
  const [tab, setTab] = useState('repos')

  useEffect(() => {
    if (user) getUserRepos(user.username).then(setRepos).catch(() => {})
    getExplore().then(setExplore).catch(() => {})
  }, [user])

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6">
      {/* Left sidebar */}
      <aside className="w-72 shrink-0 hidden lg:block">
        <div className="flex items-center gap-3 mb-4">
          <img src={user?.avatar_url} alt={user?.username} className="w-14 h-14 rounded-full ring-2 ring-gh-border" />
          <div>
            <p className="font-semibold text-white text-sm">{user?.name || user?.username}</p>
            <p className="text-gh-muted text-xs">{user?.username}</p>
          </div>
        </div>
        {user?.bio && <p className="text-gh-muted text-sm mb-3">{user.bio}</p>}
        <div className="flex gap-4 text-xs text-gh-muted mb-4">
          <Link to={`/${user?.username}?tab=followers`} className="hover:text-gh-blue flex items-center gap-1">
            <span className="font-semibold text-gh-text">{user?.followers_count || 0}</span> followers
          </Link>
          <Link to={`/${user?.username}?tab=following`} className="hover:text-gh-blue flex items-center gap-1">
            <span className="font-semibold text-gh-text">{user?.following_count || 0}</span> following
          </Link>
        </div>
        <Link to="/new" className="flex items-center justify-center gap-2 w-full py-1.5 bg-gh-surface border border-gh-border rounded-md text-sm text-gh-text hover:border-gh-blue hover:text-gh-blue transition-colors mb-4">
          <Plus size={14} /> New repository
        </Link>
        <h3 className="text-xs font-semibold text-gh-muted uppercase tracking-wide mb-2">Recent Repos</h3>
        <div className="space-y-1">
          {repos.slice(0, 8).map(r => (
            <Link key={r.id} to={`/${r.owner_name}/${r.name}`} className="flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-gh-text hover:bg-gh-surface2 hover:text-gh-blue truncate">
              <Book size={14} className="text-gh-muted shrink-0" /> {r.name}
            </Link>
          ))}
        </div>
      </aside>

      {/* Main feed */}
      <main className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex border-b border-gh-border w-full gap-4">
            {['repos', 'explore'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`pb-2 text-sm font-medium capitalize border-b-2 transition-colors ${tab === t ? 'border-gh-orange text-white' : 'border-transparent text-gh-muted hover:text-gh-text'}`}>
                {t === 'repos' ? 'My Repositories' : 'Explore'}
              </button>
            ))}
          </div>
        </div>

        {tab === 'repos' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gh-muted">{repos.length} repositories</p>
              <Link to="/new" className="flex items-center gap-1 px-3 py-1.5 bg-gh-green text-gh-bg rounded-md text-xs font-medium hover:opacity-90">
                <Plus size={12} /> New
              </Link>
            </div>
            {repos.length === 0 ? (
              <div className="text-center py-16 border border-gh-border rounded-xl">
                <GitBranch size={40} className="text-gh-muted mx-auto mb-4" />
                <h3 className="text-white font-medium mb-2">No repositories yet</h3>
                <p className="text-gh-muted text-sm mb-4">Create your first repository to get started.</p>
                <Link to="/new" className="px-4 py-2 bg-gh-green text-gh-bg rounded-md text-sm font-medium hover:opacity-90">
                  Create a repository
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {repos.map(r => <RepoCard key={r.id} repo={r} />)}
              </div>
            )}
          </div>
        )}

        {tab === 'explore' && (
          <div className="space-y-3">
            <p className="text-sm text-gh-muted mb-4">Discover interesting repositories</p>
            {explore.map(r => <RepoCard key={r.id} repo={r} showOwner />)}
          </div>
        )}
      </main>

      {/* Right sidebar */}
      <aside className="w-64 shrink-0 hidden xl:block">
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <Star size={14} className="text-gh-orange" /> Explore repositories
        </h3>
        <div className="space-y-3">
          {explore.slice(0, 5).map(r => (
            <div key={r.id} className="border-b border-gh-border pb-3 last:border-0">
              <Link to={`/${r.owner_name}/${r.name}`} className="text-gh-blue text-sm hover:underline block font-medium truncate">
                {r.owner_name}/{r.name}
              </Link>
              {r.description && <p className="text-gh-muted text-xs mt-1 line-clamp-2">{r.description}</p>}
              <div className="flex items-center gap-3 mt-1 text-xs text-gh-muted">
                <span className="flex items-center gap-1"><Star size={10}/>{r.stars_count}</span>
                <span className="flex items-center gap-1"><GitFork size={10}/>{r.forks_count}</span>
              </div>
            </div>
          ))}
        </div>
        <Link to="/explore" className="text-gh-blue text-xs hover:underline mt-3 block">Explore more →</Link>
      </aside>
    </div>
  )
}
