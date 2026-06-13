import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search as SearchIcon, Book, Users, Code } from 'lucide-react'
import { searchRepos, searchUsers, searchCode } from '../api'
import RepoCard from '../components/RepoCard'

export default function Search() {
  const [sp, setSp] = useSearchParams()
  const [q, setQ] = useState(sp.get('q') || '')
  const [type, setType] = useState(sp.get('type') || 'repositories')
  const [repos, setRepos] = useState([])
  const [users, setUsers] = useState([])
  const [code, setCode] = useState([])
  const [loading, setLoading] = useState(false)

  const doSearch = async (query, t) => {
    if (!query) return
    setLoading(true)
    try {
      const [r, u, c] = await Promise.all([searchRepos(query), searchUsers(query), searchCode(query)])
      setRepos(r); setUsers(u); setCode(c)
    } finally { setLoading(false) }
    setSp({ q: query, type: t || type })
  }

  useEffect(() => {
    const query = sp.get('q')
    if (query) { setQ(query); doSearch(query, sp.get('type') || 'repositories') }
  }, [])

  const handleSubmit = e => { e.preventDefault(); doSearch(q) }

  const tabs = [
    { key: 'repositories', label: 'Repositories', icon: <Book size={14}/>, count: repos.length },
    { key: 'users', label: 'Users', icon: <Users size={14}/>, count: users.length },
    { key: 'code', label: 'Code', icon: <Code size={14}/>, count: code.length },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="relative max-w-2xl">
          <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gh-muted" />
          <input
            value={q} onChange={e => setQ(e.target.value)}
            placeholder="Search GitHub"
            className="w-full bg-gh-bg border border-gh-border rounded-lg pl-10 pr-4 py-2.5 text-gh-text text-sm focus:outline-none focus:border-gh-blue focus:ring-1 focus:ring-gh-blue"
            autoFocus
          />
          <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-gh-surface border border-gh-border rounded text-xs text-gh-text hover:border-gh-muted">Search</button>
        </div>
      </form>

      {q && (
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-48 shrink-0">
            <h3 className="text-xs font-semibold text-gh-muted uppercase mb-2">Filter by</h3>
            <div className="space-y-1">
              {tabs.map(t => (
                <button key={t.key} onClick={() => { setType(t.key); setSp({ q, type: t.key }) }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md text-sm transition-colors ${type === t.key ? 'bg-gh-surface2 text-white font-medium' : 'text-gh-muted hover:text-gh-text'}`}>
                  <span className="flex items-center gap-2">{t.icon} {t.label}</span>
                  {!loading && <span className="text-xs bg-gh-surface2 px-1.5 py-0.5 rounded-full">{t.count}</span>}
                </button>
              ))}
            </div>
          </aside>

          {/* Results */}
          <main className="flex-1 min-w-0">
            {loading ? (
              <div className="text-center py-12 text-gh-muted">Searching...</div>
            ) : (
              <>
                {type === 'repositories' && (
                  <div>
                    <p className="text-sm text-gh-muted mb-4">{repos.length} repository results for "<strong className="text-gh-text">{q}</strong>"</p>
                    {repos.length === 0 ? (
                      <div className="text-center py-12 text-gh-muted"><Book size={32} className="mx-auto mb-3 opacity-50"/><p>No repositories found.</p></div>
                    ) : (
                      <div className="space-y-3">{repos.map(r => <RepoCard key={r.id} repo={r} showOwner />)}</div>
                    )}
                  </div>
                )}
                {type === 'users' && (
                  <div>
                    <p className="text-sm text-gh-muted mb-4">{users.length} user results for "<strong className="text-gh-text">{q}</strong>"</p>
                    {users.length === 0 ? (
                      <div className="text-center py-12 text-gh-muted"><Users size={32} className="mx-auto mb-3 opacity-50"/><p>No users found.</p></div>
                    ) : (
                      <div className="grid md:grid-cols-2 gap-3">
                        {users.map(u => (
                          <Link key={u.id} to={`/${u.username}`} className="flex items-center gap-3 p-4 border border-gh-border rounded-lg hover:border-gh-blue transition-colors">
                            <img src={u.avatar_url} alt="" className="w-10 h-10 rounded-full" />
                            <div className="min-w-0">
                              <p className="text-white font-medium text-sm">{u.name || u.username}</p>
                              <p className="text-gh-muted text-xs">{u.username} · {u.followers_count} followers</p>
                              {u.bio && <p className="text-gh-muted text-xs truncate mt-0.5">{u.bio}</p>}
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {type === 'code' && (
                  <div>
                    <p className="text-sm text-gh-muted mb-4">{code.length} code results for "<strong className="text-gh-text">{q}</strong>"</p>
                    {code.length === 0 ? (
                      <div className="text-center py-12 text-gh-muted"><Code size={32} className="mx-auto mb-3 opacity-50"/><p>No code results found.</p></div>
                    ) : (
                      <div className="space-y-3">
                        {code.map((f, i) => (
                          <div key={i} className="border border-gh-border rounded-lg p-4">
                            <Link to={`/${f.owner_name}/${f.repo_name}`} className="text-gh-blue text-sm hover:underline font-medium">{f.owner_name}/{f.repo_name}</Link>
                            <p className="text-gh-muted text-xs mt-0.5">{f.path}</p>
                            {f.snippet && <pre className="mt-2 p-3 bg-gh-bg rounded text-xs font-mono text-gh-text overflow-x-auto">{f.snippet}</pre>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      )}

      {!q && (
        <div className="text-center py-16">
          <SearchIcon size={48} className="text-gh-muted mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-semibold text-white mb-2">Search GitHub</h2>
          <p className="text-gh-muted">Search for repositories, users, and code across GitClone.</p>
        </div>
      )}
    </div>
  )
}
