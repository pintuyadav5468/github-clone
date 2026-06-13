import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Star, GitFork, TrendingUp, Filter } from 'lucide-react'
import { getExplore, searchRepos } from '../api'
import RepoCard from '../components/RepoCard'

const LANGUAGES = ['All','JavaScript','TypeScript','Python','Go','Rust','Java','C++','Ruby','PHP','Swift']

export default function Explore() {
  const [repos, setRepos] = useState([])
  const [lang, setLang] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    if (lang === 'All') {
      getExplore().then(setRepos).finally(() => setLoading(false))
    } else {
      searchRepos('').then(all => setRepos(all.filter(r => r.language === lang))).finally(() => setLoading(false))
    }
  }, [lang])

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp size={24} className="text-gh-orange" />
        <div>
          <h1 className="text-2xl font-bold text-white">Explore</h1>
          <p className="text-gh-muted text-sm">Find the repositories and people you're interested in.</p>
        </div>
      </div>

      {/* Language filter */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        <Filter size={14} className="text-gh-muted" />
        {LANGUAGES.map(l => (
          <button key={l} onClick={() => setLang(l)}
            className={`px-3 py-1 rounded-full text-xs transition-colors ${lang === l ? 'bg-gh-orange text-gh-bg font-medium' : 'border border-gh-border text-gh-muted hover:border-gh-muted hover:text-gh-text'}`}>
            {l}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gh-muted">Loading repositories...</div>
      ) : repos.length === 0 ? (
        <div className="text-center py-12 text-gh-muted">
          <TrendingUp size={40} className="mx-auto mb-4 opacity-50" />
          <p>No repositories found. Be the first to create one!</p>
          <Link to="/new" className="text-gh-blue hover:underline text-sm mt-2 inline-block">Create a repository →</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {repos.map(r => <RepoCard key={r.id} repo={r} showOwner />)}
        </div>
      )}
    </div>
  )
}
