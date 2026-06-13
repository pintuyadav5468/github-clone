import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { createIssue } from '../api'
import { useAuth } from '../context/AuthContext'
import { AlertCircle } from 'lucide-react'

const LABELS = ['bug', 'enhancement', 'question', 'documentation', 'good first issue', 'help']

export default function NewIssue() {
  const { owner, repo } = useParams()
  const { user } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ title: '', body: '', label: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const issue = await createIssue(owner, repo, form)
      nav(`/${owner}/${repo}/issues/${issue.number}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create issue')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center gap-1 text-sm text-gh-muted mb-4">
        <Link to={`/${owner}`} className="text-gh-blue hover:underline">{owner}</Link>
        <span>/</span>
        <Link to={`/${owner}/${repo}`} className="text-gh-blue hover:underline">{repo}</Link>
        <span>/</span>
        <Link to={`/${owner}/${repo}?tab=issues`} className="text-gh-blue hover:underline">Issues</Link>
        <span>/</span><span>New</span>
      </div>

      <h1 className="text-xl font-semibold text-white mb-6">Create new issue</h1>

      <div className="flex gap-6">
        <img src={user?.avatar_url} alt="" className="w-10 h-10 rounded-full shrink-0" />
        <div className="flex-1">
          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-red-900/20 border border-gh-red/30 rounded-lg text-gh-red text-sm">
              <AlertCircle size={16}/> {error}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <input
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="Title"
              className="w-full bg-gh-bg border border-gh-border rounded-md px-3 py-2 text-gh-text text-sm focus:outline-none focus:border-gh-blue focus:ring-1 focus:ring-gh-blue mb-3"
              required
            />
            <div className="border border-gh-border rounded-lg overflow-hidden mb-3">
              <div className="flex border-b border-gh-border">
                <button type="button" className="px-4 py-2 text-sm text-white border-b-2 border-gh-orange">Write</button>
              </div>
              <textarea
                value={form.body} onChange={e => setForm({ ...form, body: e.target.value })}
                placeholder="Leave a comment... (Markdown supported)"
                className="w-full bg-gh-bg p-3 text-gh-text text-sm focus:outline-none resize-none min-h-[200px]"
              />
            </div>
            <div className="flex items-center justify-between">
              <select
                value={form.label} onChange={e => setForm({ ...form, label: e.target.value })}
                className="bg-gh-bg border border-gh-border rounded-md px-3 py-1.5 text-gh-text text-sm focus:outline-none focus:border-gh-blue">
                <option value="">No label</option>
                {LABELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              <button type="submit" disabled={!form.title.trim() || loading}
                className="px-4 py-2 bg-gh-green text-gh-bg rounded-md text-sm font-medium hover:opacity-90 disabled:opacity-50">
                {loading ? 'Submitting...' : 'Submit new issue'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
