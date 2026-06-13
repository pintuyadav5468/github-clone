import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { GitBranch, Star, Users, Code2, Shield, Zap, GitFork } from 'lucide-react'
import { getExplore } from '../api'
import RepoCard from '../components/RepoCard'

export default function Landing() {
  const [repos, setRepos] = useState([])

  useEffect(() => { getExplore().then(setRepos).catch(() => {}) }, [])

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#0d1117] to-gh-surface border-b border-gh-border">
        <div className="max-w-5xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-gh-surface2 border border-gh-border rounded-full text-xs text-gh-muted mb-6">
            <Zap size={12} className="text-gh-orange" /> Built with Node.js + React + SQLite
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Where the world<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-gh-blue to-gh-purple">builds software</span>
          </h1>
          <p className="text-xl text-gh-muted mb-10 max-w-2xl mx-auto">
            Millions of developers and companies build, ship, and maintain their software on GitClone — the world's largest and most advanced development platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="px-8 py-3 bg-gh-green text-gh-bg rounded-lg font-semibold text-base hover:opacity-90 transition-opacity">
              Sign up for free
            </Link>
            <Link to="/explore" className="px-8 py-3 bg-gh-surface border border-gh-border text-gh-text rounded-lg font-medium text-base hover:border-gh-muted transition-colors">
              Explore repositories
            </Link>
          </div>
          <div className="mt-12 flex justify-center gap-12 text-center">
            {[['100M+','Developers'],['90%','Fortune 100'],['372M+','Repositories']].map(([n,l]) => (
              <div key={l}>
                <div className="text-2xl font-bold text-white">{n}</div>
                <div className="text-xs text-gh-muted mt-1">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">Everything you need to ship great software</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: <GitBranch className="text-gh-blue" />, title: 'Repositories', desc: 'Host your code with unlimited public and private repositories.' },
            { icon: <Users className="text-gh-green" />, title: 'Collaboration', desc: 'Work together with issues, pull requests, and code review.' },
            { icon: <Shield className="text-gh-purple" />, title: 'Security', desc: 'Keep your code safe with private repos and access controls.' },
            { icon: <Code2 className="text-gh-orange" />, title: 'Code Browser', desc: 'Browse, view, and edit files directly in your browser.' },
            { icon: <Star className="text-gh-orange" />, title: 'Stars & Forks', desc: 'Discover and save the projects you love. Fork to contribute.' },
            { icon: <Zap className="text-gh-blue" />, title: 'Issues & PRs', desc: 'Track work and review code with powerful tooling.' },
          ].map(f => (
            <div key={f.title} className="p-6 bg-gh-surface border border-gh-border rounded-xl hover:border-gh-blue transition-colors">
              <div className="w-10 h-10 rounded-lg bg-gh-surface2 flex items-center justify-center mb-4">{f.icon}</div>
              <h3 className="text-white font-semibold mb-2">{f.title}</h3>
              <p className="text-gh-muted text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Trending repos */}
      {repos.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 pb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <GitFork size={20} className="text-gh-blue" /> Explore repositories
            </h2>
            <Link to="/explore" className="text-gh-blue text-sm hover:underline">See all →</Link>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {repos.slice(0, 6).map(r => <RepoCard key={r.id} repo={r} showOwner />)}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="border-t border-gh-border bg-gh-surface">
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Start building today</h2>
          <p className="text-gh-muted mb-8">Join developers worldwide who ship better software with GitClone.</p>
          <Link to="/register" className="px-8 py-3 bg-gh-green text-gh-bg rounded-lg font-semibold hover:opacity-90 transition-opacity inline-block">
            Create your free account
          </Link>
        </div>
      </div>
    </div>
  )
}
