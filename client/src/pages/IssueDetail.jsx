import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle, MessageSquare, Send } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getIssue, updateIssue, addComment } from '../api'
import { useAuth } from '../context/AuthContext'
import { formatDistanceToNow, format } from 'date-fns'

export default function IssueDetail() {
  const { owner, repo, number } = useParams()
  const { user } = useAuth()
  const nav = useNavigate()
  const [issue, setIssue] = useState(null)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getIssue(owner, repo, number).then(setIssue).finally(() => setLoading(false))
  }, [owner, repo, number])

  const handleToggle = async () => {
    const newState = issue.state === 'open' ? 'closed' : 'open'
    const updated = await updateIssue(owner, repo, number, { state: newState })
    setIssue(i => ({ ...i, state: updated.state }))
  }

  const handleComment = async e => {
    e.preventDefault()
    if (!comment.trim()) return
    setSubmitting(true)
    const c = await addComment(owner, repo, number, { body: comment })
    setIssue(i => ({ ...i, comments: [...(i.comments || []), c], comments_count: i.comments_count + 1 }))
    setComment('')
    setSubmitting(false)
  }

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 text-gh-muted text-center">Loading...</div>
  if (!issue) return <div className="max-w-4xl mx-auto px-4 py-12 text-center"><p className="text-gh-muted">Issue not found.</p></div>

  const isOwner = user && user.username === owner
  const isAuthor = user && user.id === issue.author_id

  const labelColors = { bug: '#d73a4a', enhancement: '#a2eeef', question: '#d876e3', documentation: '#0075ca', 'good first issue': '#7057ff', help: '#008672' }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1 text-sm text-gh-muted mb-4">
        <Link to={`/${owner}`} className="text-gh-blue hover:underline">{owner}</Link>
        <span>/</span>
        <Link to={`/${owner}/${repo}`} className="text-gh-blue hover:underline">{repo}</Link>
        <span>/</span>
        <Link to={`/${owner}/${repo}?tab=issues`} className="text-gh-blue hover:underline">Issues</Link>
        <span>/</span>
        <span className="text-gh-text">#{number}</span>
      </div>

      {/* Title */}
      <div className="mb-4">
        <h1 className="text-2xl font-semibold text-white mb-2">
          {issue.title} <span className="text-gh-muted font-normal">#{issue.number}</span>
        </h1>
        <div className="flex items-center gap-3 flex-wrap">
          <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${issue.state === 'open' ? 'bg-green-900/30 text-gh-green border border-gh-green/30' : 'bg-purple-900/30 text-gh-purple border border-gh-purple/30'}`}>
            {issue.state === 'open' ? <AlertCircle size={14}/> : <CheckCircle size={14}/>}
            {issue.state}
          </span>
          {issue.label && (
            <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: (labelColors[issue.label] || '#8b949e') + '33', color: labelColors[issue.label] || '#8b949e', border: `1px solid ${labelColors[issue.label] || '#8b949e'}44` }}>
              {issue.label}
            </span>
          )}
          <span className="text-gh-muted text-sm">
            <Link to={`/${issue.author_name}`} className="text-gh-blue hover:underline font-medium">{issue.author_name}</Link>
            {' opened this issue '}{formatDistanceToNow(new Date(issue.created_at), { addSuffix: true })} · {issue.comments_count} comments
          </span>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Timeline */}
        <div className="flex-1 min-w-0">
          {/* OP comment */}
          <div className="border border-gh-border rounded-lg overflow-hidden mb-4">
            <div className="flex items-center justify-between px-4 py-2 bg-gh-surface border-b border-gh-border">
              <div className="flex items-center gap-2">
                <img src={issue.author_avatar} alt="" className="w-5 h-5 rounded-full" />
                <Link to={`/${issue.author_name}`} className="text-gh-blue text-sm font-medium hover:underline">{issue.author_name}</Link>
                <span className="text-gh-muted text-xs">commented {formatDistanceToNow(new Date(issue.created_at), { addSuffix: true })}</span>
              </div>
              {(isAuthor || isOwner) && <span className="text-xs text-gh-muted px-2 py-0.5 border border-gh-border rounded-full">Author</span>}
            </div>
            <div className="p-4 markdown-body text-sm">
              {issue.body ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{issue.body}</ReactMarkdown> : <p className="text-gh-muted italic">No description provided.</p>}
            </div>
          </div>

          {/* Comments */}
          {issue.comments?.map(c => (
            <div key={c.id} className="border border-gh-border rounded-lg overflow-hidden mb-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-gh-surface border-b border-gh-border">
                <img src={c.author_avatar} alt="" className="w-5 h-5 rounded-full" />
                <Link to={`/${c.author_name}`} className="text-gh-blue text-sm font-medium hover:underline">{c.author_name}</Link>
                <span className="text-gh-muted text-xs">{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
              </div>
              <div className="p-4 markdown-body text-sm">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{c.body}</ReactMarkdown>
              </div>
            </div>
          ))}

          {/* Add comment */}
          {user ? (
            <div className="flex gap-3">
              <img src={user.avatar_url} alt="" className="w-8 h-8 rounded-full shrink-0" />
              <div className="flex-1 border border-gh-border rounded-lg overflow-hidden">
                <textarea
                  value={comment} onChange={e => setComment(e.target.value)}
                  placeholder="Leave a comment... (Markdown supported)"
                  className="w-full bg-gh-bg p-3 text-gh-text text-sm focus:outline-none resize-none min-h-[100px] border-b border-gh-border"
                />
                <div className="flex justify-between items-center px-3 py-2 bg-gh-surface">
                  <span className="text-xs text-gh-muted">Markdown supported</span>
                  <div className="flex gap-2">
                    {(isOwner || isAuthor) && (
                      <button onClick={handleToggle}
                        className={`px-3 py-1.5 text-sm border rounded-md transition-colors ${issue.state === 'open' ? 'border-gh-border text-gh-text hover:border-gh-red hover:text-gh-red' : 'border-gh-border text-gh-text hover:border-gh-green hover:text-gh-green'}`}>
                        {issue.state === 'open' ? 'Close issue' : 'Reopen issue'}
                      </button>
                    )}
                    <button onClick={handleComment} disabled={!comment.trim() || submitting}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-gh-green text-gh-bg text-sm font-medium rounded-md hover:opacity-90 disabled:opacity-50">
                      <Send size={12} /> {submitting ? 'Posting...' : 'Comment'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-gh-border rounded-lg p-4 text-center text-sm text-gh-muted">
              <Link to="/login" className="text-gh-blue hover:underline">Sign in</Link> to leave a comment.
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="w-56 shrink-0 hidden md:block">
          <div className="space-y-4">
            <div className="border-b border-gh-border pb-4">
              <p className="text-xs font-semibold text-gh-muted uppercase mb-2">Assignees</p>
              <p className="text-xs text-gh-muted">No one—assign yourself</p>
            </div>
            <div className="border-b border-gh-border pb-4">
              <p className="text-xs font-semibold text-gh-muted uppercase mb-2">Label</p>
              {issue.label
                ? <span className="text-xs px-2 py-0.5 rounded-full bg-gh-surface2 border border-gh-border">{issue.label}</span>
                : <p className="text-xs text-gh-muted">None yet</p>}
            </div>
            <div>
              <p className="text-xs font-semibold text-gh-muted uppercase mb-2">Participants</p>
              <div className="flex -space-x-1">
                <img src={issue.author_avatar} alt="" className="w-6 h-6 rounded-full ring-1 ring-gh-bg" title={issue.author_name} />
                {issue.comments?.map(c => (
                  <img key={c.id} src={c.author_avatar} alt="" className="w-6 h-6 rounded-full ring-1 ring-gh-bg" title={c.author_name} />
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
