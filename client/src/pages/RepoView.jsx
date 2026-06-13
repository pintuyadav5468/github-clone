import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Star, GitFork, Eye, Code, GitBranch, AlertCircle, GitPullRequest, Clock, File, Folder, ChevronRight, Edit3, Trash2, Plus } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getRepo, getContents, getFile, starRepo, unstarRepo, getCommits, forkRepo, deleteRepo } from '../api'
import { useAuth } from '../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'

const langColors = { JavaScript:'#f1e05a', TypeScript:'#3178c6', Python:'#3572A5', Go:'#00ADD8', Rust:'#dea584', Java:'#b07219', CSS:'#563d7c', HTML:'#e34c26', Ruby:'#701516' }

export default function RepoView() {
  const { owner, repo: repoName } = useParams()
  const { user } = useAuth()
  const nav = useNavigate()
  const [repo, setRepo] = useState(null)
  const [files, setFiles] = useState([])
  const [commits, setCommits] = useState([])
  const [tab, setTab] = useState('code')
  const [currentPath, setCurrentPath] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [readme, setReadme] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const isOwner = user && user.username === owner

  const loadContents = useCallback(async (path = '') => {
    try {
      const f = await getContents(owner, repoName, path)
      setFiles(f); setCurrentPath(path); setSelectedFile(null)
      if (!path) {
        const rm = f.find(x => x.name.toLowerCase() === 'readme.md')
        if (rm) { const full = await getFile(owner, repoName, 'README.md'); setReadme(full.content) }
        else if (repo?.readme) setReadme(repo.readme)
      }
    } catch {}
  }, [owner, repoName, repo])

  useEffect(() => {
    setLoading(true)
    getRepo(owner, repoName).then(r => {
      setRepo(r)
      if (r.readme) setReadme(r.readme)
      return Promise.all([getContents(owner, repoName), getCommits(owner, repoName)])
    }).then(([f, c]) => { setFiles(f); setCommits(c) })
      .catch(e => setError(e.response?.data?.error || 'Repository not found'))
      .finally(() => setLoading(false))
  }, [owner, repoName])

  const handleStar = async () => {
    if (!user) return nav('/login')
    if (repo.isStarred) {
      await unstarRepo(owner, repoName)
      setRepo(r => ({ ...r, isStarred: false, stars_count: r.stars_count - 1 }))
    } else {
      await starRepo(owner, repoName)
      setRepo(r => ({ ...r, isStarred: true, stars_count: r.stars_count + 1 }))
    }
  }

  const handleFork = async () => {
    if (!user) return nav('/login')
    const forked = await forkRepo(owner, repoName)
    nav(`/${forked.owner_name}/${forked.name}`)
  }

  const handleDelete = async () => {
    if (!confirm(`Delete ${repoName}? This cannot be undone.`)) return
    await deleteRepo(owner, repoName)
    nav(`/${owner}`)
  }

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-12 text-gh-muted text-center">Loading repository...</div>
  if (error) return (
    <div className="max-w-5xl mx-auto px-4 py-12 text-center">
      <AlertCircle size={48} className="text-gh-red mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-white mb-2">{error}</h2>
      <Link to="/" className="text-gh-blue hover:underline">Go home</Link>
    </div>
  )

  const tabs = [
    { key: 'code', label: 'Code', icon: <Code size={14}/> },
    { key: 'issues', label: `Issues ${repo?.open_issues_count > 0 ? `(${repo.open_issues_count})` : ''}`, icon: <AlertCircle size={14}/> },
    { key: 'pulls', label: 'Pull Requests', icon: <GitPullRequest size={14}/> },
    { key: 'commits', label: 'Commits', icon: <Clock size={14}/> },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-4">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2 mb-4 text-sm">
        <Link to={`/${owner}`} className="text-gh-blue hover:underline font-medium">{owner}</Link>
        <span className="text-gh-muted">/</span>
        <Link to={`/${owner}/${repoName}`} className="text-gh-blue hover:underline font-semibold text-base">{repoName}</Link>
        <span className="px-1.5 py-0.5 border border-gh-border rounded-full text-xs text-gh-muted">
          {repo?.is_private ? 'Private' : 'Public'}
        </span>
      </div>

      {/* Tabs */}
      <div className="border-b border-gh-border mb-4 flex gap-0 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm border-b-2 whitespace-nowrap transition-colors ${tab === t.key ? 'border-gh-orange text-white' : 'border-transparent text-gh-muted hover:text-gh-text'}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="flex items-center gap-1 px-2 py-1 border border-gh-border rounded-md text-gh-muted">
            <GitBranch size={14} /> {repo?.default_branch}
          </span>
          <span className="text-gh-muted">{commits.length} commits</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleStar}
            className={`flex items-center gap-1.5 px-3 py-1 text-sm border rounded-md transition-colors ${repo?.isStarred ? 'border-gh-orange text-gh-orange' : 'border-gh-border text-gh-text hover:border-gh-muted'}`}>
            <Star size={14} fill={repo?.isStarred ? 'currentColor' : 'none'} /> {repo?.isStarred ? 'Starred' : 'Star'} <span className="text-gh-muted">{repo?.stars_count}</span>
          </button>
          <button onClick={handleFork}
            className="flex items-center gap-1.5 px-3 py-1 text-sm border border-gh-border text-gh-text rounded-md hover:border-gh-muted transition-colors">
            <GitFork size={14} /> Fork <span className="text-gh-muted">{repo?.forks_count}</span>
          </button>
          {isOwner && (
            <button onClick={handleDelete} className="flex items-center gap-1.5 px-3 py-1 text-sm border border-gh-red/30 text-gh-red rounded-md hover:border-gh-red transition-colors">
              <Trash2 size={14} /> Delete
            </button>
          )}
        </div>
      </div>

      {repo?.description && <p className="text-gh-muted text-sm mb-4">{repo.description}</p>}

      {/* Code tab */}
      {tab === 'code' && (
        <div>
          {/* Breadcrumb */}
          {currentPath && (
            <div className="flex items-center gap-1 text-sm mb-3">
              <button onClick={() => loadContents('')} className="text-gh-blue hover:underline">{repoName}</button>
              {currentPath.split('/').map((seg, i, arr) => (
                <span key={i} className="flex items-center gap-1">
                  <ChevronRight size={14} className="text-gh-muted" />
                  {i < arr.length - 1
                    ? <button onClick={() => loadContents(arr.slice(0, i+1).join('/'))} className="text-gh-blue hover:underline">{seg}</button>
                    : <span className="text-gh-text">{seg}</span>}
                </span>
              ))}
            </div>
          )}

          {selectedFile ? (
            <div className="border border-gh-border rounded-lg overflow-hidden mb-6">
              <div className="flex items-center justify-between px-4 py-2 bg-gh-surface border-b border-gh-border">
                <span className="text-sm text-gh-text font-medium">{selectedFile.name}</span>
                <div className="flex items-center gap-2">
                  {isOwner && (
                    <Link to={`/${owner}/${repoName}/edit/${selectedFile.path}`}
                      className="flex items-center gap-1 text-xs text-gh-muted hover:text-gh-blue">
                      <Edit3 size={12}/> Edit
                    </Link>
                  )}
                  <span className="text-xs text-gh-muted">{selectedFile.size} bytes</span>
                  <button onClick={() => setSelectedFile(null)} className="text-xs text-gh-muted hover:text-gh-text">✕</button>
                </div>
              </div>
              <pre className="bg-gh-bg p-4 overflow-x-auto text-xs font-mono text-gh-text leading-relaxed max-h-[600px] overflow-y-auto">
                <code>{selectedFile.content}</code>
              </pre>
            </div>
          ) : (
            <div className="border border-gh-border rounded-lg overflow-hidden mb-6">
              <div className="flex items-center justify-between px-4 py-2 bg-gh-surface border-b border-gh-border">
                <span className="text-xs text-gh-muted">{commits[0]?.message || 'Initial commit'}</span>
                {isOwner && (
                  <Link to={`/${owner}/${repoName}/new-file`}
                    className="flex items-center gap-1 text-xs px-2 py-1 bg-gh-green text-gh-bg rounded-md hover:opacity-90">
                    <Plus size={12}/> Add file
                  </Link>
                )}
              </div>
              {files.length === 0 ? (
                <div className="p-8 text-center text-gh-muted">
                  <p>This repository is empty.</p>
                  {isOwner && <Link to={`/${owner}/${repoName}/new-file`} className="text-gh-blue hover:underline text-sm mt-2 inline-block">Add a file →</Link>}
                </div>
              ) : (
                files.map(f => (
                  <div key={f.id} onClick={async () => {
                    if (f.type === 'dir') { loadContents(f.path) }
                    else { const full = await getFile(owner, repoName, f.path); setSelectedFile(full) }
                  }}
                    className="flex items-center gap-3 px-4 py-2 border-b border-gh-border last:border-0 hover:bg-gh-surface2 cursor-pointer">
                    {f.type === 'dir' ? <Folder size={16} className="text-gh-blue shrink-0"/> : <File size={16} className="text-gh-muted shrink-0"/>}
                    <span className="flex-1 text-sm text-gh-text hover:text-gh-blue">{f.name}</span>
                    <span className="text-xs text-gh-muted hidden md:block truncate max-w-xs">{f.commit_msg}</span>
                    <span className="text-xs text-gh-muted ml-4 shrink-0">{f.updated_at ? formatDistanceToNow(new Date(f.updated_at), { addSuffix: true }) : ''}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* README */}
          {readme && !selectedFile && (
            <div className="border border-gh-border rounded-lg overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-2 bg-gh-surface border-b border-gh-border">
                <Book size={14} className="text-gh-muted" /> <span className="text-sm font-medium text-gh-text">README.md</span>
              </div>
              <div className="p-6 markdown-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{readme}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Issues tab */}
      {tab === 'issues' && (
        <IssuesTab owner={owner} repo={repoName} user={user} />
      )}

      {/* PRs tab */}
      {tab === 'pulls' && (
        <PullsTab owner={owner} repo={repoName} user={user} />
      )}

      {/* Commits tab */}
      {tab === 'commits' && (
        <div className="border border-gh-border rounded-lg overflow-hidden">
          {commits.length === 0 ? (
            <div className="p-8 text-center text-gh-muted">No commits yet</div>
          ) : commits.map((c, i) => (
            <div key={c.id} className={`flex items-start gap-3 px-4 py-3 ${i < commits.length-1 ? 'border-b border-gh-border' : ''} hover:bg-gh-surface2`}>
              <img src={c.avatar_url} alt={c.username} className="w-6 h-6 rounded-full mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gh-text font-medium truncate">{c.message}</p>
                <p className="text-xs text-gh-muted">
                  <Link to={`/${c.username}`} className="text-gh-blue hover:underline">{c.username}</Link>
                  {' · '}{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                </p>
              </div>
              <code className="text-xs font-mono text-gh-muted bg-gh-surface2 px-2 py-0.5 rounded hidden md:block shrink-0">
                {c.sha?.substring(0, 7)}
              </code>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Book({ size, className }) { return <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg> }

function IssuesTab({ owner, repo, user }) {
  const [issues, setIssues] = useState([])
  const [state, setState] = useState('open')
  const [loading, setLoading] = useState(true)
  const nav = useNavigate()

  useEffect(() => {
    setLoading(true)
    import('../api').then(({ getIssues }) => getIssues(owner, repo, state)).then(setIssues).finally(() => setLoading(false))
  }, [owner, repo, state])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          {['open','closed'].map(s => (
            <button key={s} onClick={() => setState(s)}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${state === s ? 'bg-gh-surface2 text-white' : 'text-gh-muted hover:text-gh-text'}`}>
              {s === 'open' ? `⬤ Open` : `✓ Closed`} {s === state && `(${issues.length})`}
            </button>
          ))}
        </div>
        <button onClick={() => user ? nav(`/${owner}/${repo}/issues/new`) : nav('/login')}
          className="px-3 py-1.5 bg-gh-green text-gh-bg text-sm rounded-md font-medium hover:opacity-90">
          New issue
        </button>
      </div>
      <div className="border border-gh-border rounded-lg overflow-hidden">
        {loading ? <div className="p-8 text-center text-gh-muted">Loading...</div>
          : issues.length === 0 ? (
            <div className="p-12 text-center text-gh-muted">
              <AlertCircle size={32} className="mx-auto mb-3 opacity-50" />
              <p>No {state} issues</p>
            </div>
          ) : issues.map((issue, i) => (
            <Link key={issue.id} to={`/${owner}/${repo}/issues/${issue.number}`}
              className={`flex items-start gap-3 px-4 py-3 ${i < issues.length-1 ? 'border-b border-gh-border' : ''} hover:bg-gh-surface2 block`}>
              <AlertCircle size={16} className={`mt-0.5 shrink-0 ${issue.state === 'open' ? 'text-gh-green' : 'text-gh-purple'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gh-text font-medium">{issue.title} {issue.label && <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-gh-surface2 border border-gh-border">{issue.label}</span>}</p>
                <p className="text-xs text-gh-muted mt-0.5">#{issue.number} opened {formatDistanceToNow(new Date(issue.created_at), { addSuffix: true })} by <span className="text-gh-blue">{issue.author_name}</span> · {issue.comments_count} comments</p>
              </div>
            </Link>
          ))}
      </div>
    </div>
  )
}

function PullsTab({ owner, repo, user }) {
  const [prs, setPrs] = useState([])
  const [state, setState] = useState('open')
  const [loading, setLoading] = useState(true)
  const nav = useNavigate()

  useEffect(() => {
    setLoading(true)
    import('../api').then(({ getPulls }) => getPulls(owner, repo, state)).then(setPrs).finally(() => setLoading(false))
  }, [owner, repo, state])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          {['open','closed'].map(s => (
            <button key={s} onClick={() => setState(s)}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${state === s ? 'bg-gh-surface2 text-white' : 'text-gh-muted hover:text-gh-text'}`}>
              {s === 'open' ? '⬤ Open' : '✓ Closed'} {s === state && `(${prs.length})`}
            </button>
          ))}
        </div>
        <button onClick={() => user ? nav(`/${owner}/${repo}/pulls/new`) : nav('/login')}
          className="px-3 py-1.5 bg-gh-green text-gh-bg text-sm rounded-md font-medium hover:opacity-90">
          New pull request
        </button>
      </div>
      <div className="border border-gh-border rounded-lg overflow-hidden">
        {loading ? <div className="p-8 text-center text-gh-muted">Loading...</div>
          : prs.length === 0 ? (
            <div className="p-12 text-center text-gh-muted">
              <GitPullRequest size={32} className="mx-auto mb-3 opacity-50" />
              <p>No {state} pull requests</p>
            </div>
          ) : prs.map((pr, i) => (
            <div key={pr.id} className={`flex items-start gap-3 px-4 py-3 ${i < prs.length-1 ? 'border-b border-gh-border' : ''} hover:bg-gh-surface2`}>
              <GitPullRequest size={16} className={`mt-0.5 shrink-0 ${pr.state === 'open' ? 'text-gh-green' : pr.merged ? 'text-gh-purple' : 'text-gh-red'}`} />
              <div className="flex-1">
                <p className="text-sm text-gh-text font-medium">{pr.title}</p>
                <p className="text-xs text-gh-muted mt-0.5">#{pr.number} · {pr.head_branch} → {pr.base_branch} · by <span className="text-gh-blue">{pr.author_name}</span> · {formatDistanceToNow(new Date(pr.created_at), { addSuffix: true })}</p>
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}
