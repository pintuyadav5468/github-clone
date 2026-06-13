import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { saveFile, getFile } from '../api'
import { Save, X } from 'lucide-react'

export default function FileEditor({ isNew = false }) {
  const { owner, repo, '*': filePath } = useParams()
  const nav = useNavigate()
  const [filename, setFilename] = useState(isNew ? '' : (filePath?.split('/').pop() || ''))
  const [content, setContent] = useState('')
  const [commitMsg, setCommitMsg] = useState(isNew ? 'Add file' : 'Update file')
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isNew && filePath) {
      getFile(owner, repo, filePath).then(f => { setContent(f.content || ''); setLoading(false) }).catch(() => setLoading(false))
    }
  }, [isNew, filePath, owner, repo])

  const handleSave = async () => {
    if (!filename && isNew) return setError('Filename required')
    setSaving(true); setError('')
    try {
      const path = isNew ? filename : filePath
      await saveFile(owner, repo, path, { content, commit_msg: commitMsg })
      nav(`/${owner}/${repo}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save')
    } finally { setSaving(false) }
  }

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-12 text-gh-muted text-center">Loading file...</div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-4">
      <div className="flex items-center gap-1 text-sm text-gh-muted mb-4">
        <Link to={`/${owner}`} className="text-gh-blue hover:underline">{owner}</Link>
        <span>/</span>
        <Link to={`/${owner}/${repo}`} className="text-gh-blue hover:underline">{repo}</Link>
        <span>/</span>
        {isNew ? (
          <input value={filename} onChange={e => setFilename(e.target.value)} placeholder="filename.ext"
            className="bg-gh-bg border border-gh-border rounded px-2 py-1 text-gh-text text-sm focus:outline-none focus:border-gh-blue" />
        ) : (
          <span className="text-gh-text">{filePath}</span>
        )}
      </div>

      {error && <div className="p-3 mb-4 bg-red-900/20 border border-gh-red/30 rounded-lg text-gh-red text-sm">{error}</div>}

      <div className="border border-gh-border rounded-lg overflow-hidden mb-4">
        <div className="flex items-center justify-between px-4 py-2 bg-gh-surface border-b border-gh-border">
          <span className="text-sm text-gh-text">{isNew ? (filename || 'New file') : filePath}</span>
          <div className="flex items-center gap-2 text-xs text-gh-muted">
            <span>Lines: {content.split('\n').length}</span>
            <span>·</span>
            <span>Bytes: {new TextEncoder().encode(content).length}</span>
          </div>
        </div>
        <textarea
          value={content} onChange={e => setContent(e.target.value)}
          className="w-full bg-gh-bg p-4 text-gh-text text-sm font-mono focus:outline-none resize-none min-h-[500px] leading-relaxed"
          spellCheck={false}
          placeholder="# Start writing your file content here..."
        />
      </div>

      {/* Commit */}
      <div className="border border-gh-border rounded-lg p-4 bg-gh-surface">
        <h3 className="text-sm font-semibold text-white mb-3">Commit changes</h3>
        <input
          value={commitMsg} onChange={e => setCommitMsg(e.target.value)}
          className="w-full bg-gh-bg border border-gh-border rounded-md px-3 py-2 text-gh-text text-sm focus:outline-none focus:border-gh-blue mb-4"
          placeholder="Commit message"
        />
        <div className="flex gap-3">
          <button onClick={handleSave} disabled={saving || (isNew && !filename)}
            className="flex items-center gap-2 px-5 py-2 bg-gh-green text-gh-bg rounded-md text-sm font-medium hover:opacity-90 disabled:opacity-50">
            <Save size={14}/> {saving ? 'Committing...' : 'Commit changes'}
          </button>
          <button onClick={() => nav(`/${owner}/${repo}`)}
            className="flex items-center gap-2 px-4 py-2 border border-gh-border text-gh-text rounded-md text-sm hover:border-gh-muted">
            <X size={14}/> Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
