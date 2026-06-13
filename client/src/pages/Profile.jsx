import { useState, useEffect } from 'react'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import { MapPin, Link2, Calendar, Users, Book, Star } from 'lucide-react'
import { getUser, getUserRepos, getUserStarred, getUserFollowers, getUserFollowing, followUser, unfollowUser } from '../api'
import { useAuth } from '../context/AuthContext'
import RepoCard from '../components/RepoCard'
import { format } from 'date-fns'

export default function Profile() {
  const { username } = useParams()
  const [sp] = useSearchParams()
  const { user: me } = useAuth()
  const [profile, setProfile] = useState(null)
  const [repos, setRepos] = useState([])
  const [starred, setStarred] = useState([])
  const [followers, setFollowers] = useState([])
  const [following, setFollowing] = useState([])
  const [tab, setTab] = useState(sp.get('tab') || 'repos')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getUser(username),
      getUserRepos(username),
      getUserStarred(username),
      getUserFollowers(username),
      getUserFollowing(username),
    ]).then(([u, r, s, fol, fow]) => {
      setProfile(u); setRepos(r); setStarred(s); setFollowers(fol); setFollowing(fow)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [username])

  const handleFollow = async () => {
    if (!me) return
    if (profile.isFollowing) {
      await unfollowUser(username)
      setProfile(p => ({ ...p, isFollowing: false, followers_count: p.followers_count - 1 }))
    } else {
      await followUser(username)
      setProfile(p => ({ ...p, isFollowing: true, followers_count: p.followers_count + 1 }))
    }
  }

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-12 text-gh-muted text-center">Loading profile...</div>
  if (!profile) return <div className="max-w-5xl mx-auto px-4 py-12 text-center"><h2 className="text-2xl font-bold text-white mb-2">Not found</h2><p className="text-gh-muted">User {username} does not exist.</p></div>

  const tabs = [
    { key: 'repos', label: 'Repositories', count: profile.repos_count },
    { key: 'stars', label: 'Stars', count: starred.length },
    { key: 'followers', label: 'Followers', count: profile.followers_count },
    { key: 'following', label: 'Following', count: profile.following_count },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="md:w-64 shrink-0">
          <img src={profile.avatar_url} alt={profile.username} className="w-full md:w-56 h-auto rounded-full ring-2 ring-gh-border mb-4" />
          <h1 className="text-2xl font-bold text-white">{profile.name || profile.username}</h1>
          <p className="text-xl text-gh-muted mb-3">{profile.username}</p>
          {profile.bio && <p className="text-gh-text text-sm mb-4">{profile.bio}</p>}

          {me && me.username !== username && (
            <button onClick={handleFollow}
              className={`w-full py-1.5 rounded-md text-sm font-medium mb-4 border transition-colors ${profile.isFollowing ? 'border-gh-border text-gh-text hover:border-gh-red hover:text-gh-red' : 'border-gh-border text-gh-text hover:border-gh-blue hover:text-gh-blue'}`}>
              {profile.isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          )}
          {me && me.username === username && (
            <Link to="/settings" className="block text-center w-full py-1.5 rounded-md text-sm border border-gh-border text-gh-text hover:border-gh-muted mb-4">
              Edit profile
            </Link>
          )}

          <div className="space-y-2 text-sm text-gh-muted">
            <div className="flex items-center gap-2">
              <Users size={14} />
              <span><Link to={`/${username}?tab=followers`} className="text-gh-text font-medium hover:text-gh-blue">{profile.followers_count}</Link> followers · <Link to={`/${username}?tab=following`} className="text-gh-text font-medium hover:text-gh-blue">{profile.following_count}</Link> following</span>
            </div>
            {profile.location && <div className="flex items-center gap-2"><MapPin size={14} />{profile.location}</div>}
            {profile.website && <div className="flex items-center gap-2"><Link2 size={14} /><a href={profile.website} target="_blank" rel="noreferrer" className="text-gh-blue hover:underline truncate">{profile.website}</a></div>}
            <div className="flex items-center gap-2"><Calendar size={14} />Joined {format(new Date(profile.created_at), 'MMMM yyyy')}</div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">
          <div className="border-b border-gh-border mb-6 flex gap-0 overflow-x-auto">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 whitespace-nowrap transition-colors ${tab === t.key ? 'border-gh-orange text-white font-medium' : 'border-transparent text-gh-muted hover:text-gh-text'}`}>
                {t.label}
                <span className={`px-2 py-0.5 rounded-full text-xs ${tab === t.key ? 'bg-gh-surface2 text-gh-text' : 'bg-gh-surface2 text-gh-muted'}`}>{t.count}</span>
              </button>
            ))}
          </div>

          {tab === 'repos' && (
            <div className="space-y-3">
              {repos.length === 0 ? (
                <div className="text-center py-12 text-gh-muted">
                  <Book size={32} className="mx-auto mb-3 opacity-50" />
                  <p>{username} doesn't have any public repositories yet.</p>
                </div>
              ) : repos.map(r => <RepoCard key={r.id} repo={r} />)}
            </div>
          )}

          {tab === 'stars' && (
            <div className="space-y-3">
              {starred.length === 0 ? (
                <div className="text-center py-12 text-gh-muted"><Star size={32} className="mx-auto mb-3 opacity-50" /><p>No starred repositories yet.</p></div>
              ) : starred.map(r => <RepoCard key={r.id} repo={r} showOwner />)}
            </div>
          )}

          {(tab === 'followers' || tab === 'following') && (
            <div className="grid md:grid-cols-2 gap-3">
              {(tab === 'followers' ? followers : following).map(u => (
                <Link key={u.id} to={`/${u.username}`} className="flex items-center gap-3 p-4 border border-gh-border rounded-lg hover:border-gh-blue transition-colors">
                  <img src={u.avatar_url} alt={u.username} className="w-10 h-10 rounded-full" />
                  <div className="min-w-0">
                    <p className="text-white font-medium text-sm truncate">{u.name || u.username}</p>
                    <p className="text-gh-muted text-xs truncate">{u.username}</p>
                    {u.bio && <p className="text-gh-muted text-xs truncate mt-0.5">{u.bio}</p>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
