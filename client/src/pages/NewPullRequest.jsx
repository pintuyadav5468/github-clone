import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { createPull } from '../api'
import { AlertCircle } from 'lucide-react'

export default function NewPullRequest() {
  const { owner, repo } = useParams()
  const nav = useNavigate()
  const [form, setForm] = useState({ title: '', body: '', head_branch: '', base_branch: 'main' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const pr = await createPull(owner, repo, form)
      nav(`/${owner}/${repo}?tab=pulls`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create pull request')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="flex items-center gap-1 text-sm text-gh-muted mb-4">
        <Link to={`/${owner}`} className="text-gh-blue hover:underline">{owner}</Link>
        <span>/</span>
        <Link to={`/${owner}/${repo}`} className="text-gh-blue hover:underline">{repo}</Link>
        <span>/</span>
        <span>New pull request</span>
      </div>
      <h1 className="text-xl font-semibold text-white mb-6">Open a pull request</h1>

      {error && <div className="flex items-center gap-2 p-3 mb-4 bg-red-900/20 border border-gh-red/30 rounded-lg text-gh-red text-sm"><AlertCircle size={16}/> {error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 p-4 border border-gh-border rounded-lg bg-gh-surface text-sm">
          <span className="text-gh-muted">base:</span>
          <input value={form.base_branch} onChange={e => setForm({...form, base_branch: e.target.value})} className="px-2 py-1 bg-gh-surface2 border border-gh-border rounded text-gh-text text-xs w-28 focus:outline-none focus:border-gh-blue" />
          <span className="text-gh-muted">←</span>
          <span className="text-gh-muted">compare:</span>
          <input value={form.head_branch} onChange={e => setForm({...form, head_branch: e.target.value})} placeholder="feature-branch" className="px-2 py-1 bg-gh-surface2 border border-gh-border rounded text-gh-text text-xs w-40 focus:outline-none focus:border-gh-blue" required />
        </div>
        <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Pull request title" required className="w-full bg-gh-bg border border-gh-border rounded-md px-3 py-2 text-gh-text text-sm focus:outline-none focus:border-gh-blue" />
        <textarea value={form.body} onChange={e => setForm({...form, body: e.target.value})} placeholder="Describe your changes... (Markdown supported)" className="w-full bg-gh-bg border border-gh-border rounded-md px-3 py-2 text-gh-text text-sm focus:outline-none focus:border-gh-blue resize-none min-h-[160px]" />
        <div className="flex justify-end">
          <button type="submit" disabled={!form.title || !form.head_branch || loading} className="px-5 py-2 bg-gh-green text-gh-bg rounded-md text-sm font-medium hover:opacity-90 disabled:opacity-50">
            {loading ? 'Creating...' : 'Create pull request'}
          </button>
        </div>
      </form>
    </div>
  )
}
