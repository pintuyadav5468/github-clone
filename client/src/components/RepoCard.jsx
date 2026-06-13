import { Link } from 'react-router-dom'
import { Star, GitFork, Lock, Circle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const langColors = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
  Go: '#00ADD8', Rust: '#dea584', Java: '#b07219', 'C++': '#f34b7d',
  CSS: '#563d7c', HTML: '#e34c26', Ruby: '#701516', PHP: '#4F5D95',
  Swift: '#F05138', Kotlin: '#A97BFF', Shell: '#89e051',
}

export default function RepoCard({ repo, showOwner = false }) {
  if (!repo) return null
  return (
    <div className="border border-gh-border rounded-lg p-4 bg-gh-surface hover:border-gh-muted transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            {showOwner && (
              <Link to={`/${repo.owner_name}`} className="text-gh-blue text-sm hover:underline font-medium shrink-0">
                {repo.owner_name}
              </Link>
            )}
            {showOwner && <span className="text-gh-muted">/</span>}
            <Link to={`/${repo.owner_name}/${repo.name}`} className="text-gh-blue text-sm hover:underline font-semibold truncate">
              {repo.name}
            </Link>
            {repo.is_private ? (
              <span className="flex items-center gap-1 px-1.5 py-0.5 border border-gh-border rounded-full text-xs text-gh-muted shrink-0">
                <Lock size={10} /> Private
              </span>
            ) : (
              <span className="px-1.5 py-0.5 border border-gh-border rounded-full text-xs text-gh-muted shrink-0">Public</span>
            )}
          </div>
          {repo.description && <p className="text-gh-muted text-xs mb-2 line-clamp-2">{repo.description}</p>}
          <div className="flex items-center gap-4 text-xs text-gh-muted flex-wrap">
            {repo.language && (
              <span className="flex items-center gap-1">
                <Circle size={10} fill={langColors[repo.language] || '#8b949e'} color={langColors[repo.language] || '#8b949e'} />
                {repo.language}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Star size={12} /> {repo.stars_count || 0}
            </span>
            <span className="flex items-center gap-1">
              <GitFork size={12} /> {repo.forks_count || 0}
            </span>
            {repo.updated_at && (
              <span>Updated {formatDistanceToNow(new Date(repo.updated_at), { addSuffix: true })}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
