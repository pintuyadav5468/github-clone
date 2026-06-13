import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createRepo } from '../api'
import { useAuth } from '../context/AuthContext'
import { Book, Lock, Eye, AlertCircle } from 'lucide-react'

const LANGUAGES = ['JavaScript','TypeScript','Python','Go','Rust','Java','C++','Ruby','PHP','Swift','Kotlin','Shell','HTML','CSS','']

export default function NewRepo() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ name: '', description: '', is_private: false, language: '', readme: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const repo = await createRepo(form)
      nav(`/${repo.owner_name}/${repo.name}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create repository')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-white mb-1">Create a new repository</h1>
      <p className="text-gh-muted text-sm mb-6">A repository contains all project files, including the revision history.</p>

      <div className="border-t border-gh-border pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-gh-red/30 rounded-lg text-gh-red text-sm">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {/* Owner / Name */}
          <div>
            <label className="block text-sm font-medium text-gh-text mb-1">Repository name *</label>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gh-surface border border-gh-border rounded-md text-sm text-gh-text">
                <img src={user?.avatar_url} alt="" className="w-4 h-4 rounded-full" />
                {user?.username}
              </div>
              <span className="text-gh-muted">/</span>
              <input
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="my-awesome-project"
                className="flex-1 bg-gh-bg border border-gh-border rounded-md px-3 py-1.5 text-gh-text text-sm focus:outline-none focus:border-gh-blue focus:ring-1 focus:ring-gh-blue"
                required pattern="[a-zA-Z0-9_.\-]+"
              />
            </div>
            {form.name && <p className="text-xs text-gh-green mt-1">✓ {user?.username}/{form.name} is available</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gh-text mb-1">Description <span className="text-gh-muted">(optional)</span></label>
            <input
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Short description of your project"
              className="w-full bg-gh-bg border border-gh-border rounded-md px-3 py-1.5 text-gh-text text-sm focus:outline-none focus:border-gh-blue focus:ring-1 focus:ring-gh-blue"
            />
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm font-medium text-gh-text mb-1">Primary language <span className="text-gh-muted">(optional)</span></label>
            <select
              value={form.language} onChange={e => setForm({ ...form, language: e.target.value })}
              className="w-full bg-gh-bg border border-gh-border rounded-md px-3 py-1.5 text-gh-text text-sm focus:outline-none focus:border-gh-blue">
              <option value="">— None —</option>
              {LANGUAGES.filter(Boolean).map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          <hr className="border-gh-border" />

          {/* Visibility */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gh-text">Visibility</label>
            {[
              { value: false, icon: <Eye size={16}/>, label: 'Public', desc: 'Anyone on the internet can see this repository.' },
              { value: true, icon: <Lock size={16}/>, label: 'Private', desc: 'You choose who can see and commit to this repository.' }
            ].map(opt => (
              <label key={opt.label} className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${!form.is_private === !opt.value ? 'border-gh-blue bg-gh-surface' : 'border-gh-border hover:border-gh-muted'}`}>
                <input type="radio" name="visibility" checked={form.is_private === opt.value} onChange={() => setForm({ ...form, is_private: opt.value })} className="mt-0.5" />
                <span className="text-gh-muted mt-0.5">{opt.icon}</span>
                <div>
                  <p className="text-sm font-medium text-gh-text">{opt.label}</p>
                  <p className="text-xs text-gh-muted">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>

          <hr className="border-gh-border" />

          {/* Initialize */}
          <div>
            <label className="block text-sm font-medium text-gh-text mb-3">Initialize this repository</label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" checked={!!form.readme} onChange={e => setForm({ ...form, readme: e.target.checked ? `# ${form.name || 'New Project'}\n\nWelcome to this project!` : '' })} className="mt-0.5" />
              <div>
                <p className="text-sm text-gh-text">Add a README file</p>
                <p className="text-xs text-gh-muted">This is where you can write a long description for your project.</p>
              </div>
            </label>
          </div>

          <button type="submit" disabled={loading || !form.name}
            className="px-5 py-2 bg-gh-green text-gh-bg rounded-md font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-opacity">
            {loading ? 'Creating repository...' : 'Create repository'}
          </button>
        </form>
      </div>
    </div>
  )
}
