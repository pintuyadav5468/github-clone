import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../api'
import { useAuth } from '../context/AuthContext'
import { AlertCircle, CheckCircle } from 'lucide-react'

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', name: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const nav = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const data = await register(form)
      signIn(data)
      nav('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally { setLoading(false) }
  }

  const field = (key, label, type = 'text', hint) => (
    <div>
      <label className="block text-sm font-medium text-gh-text mb-1">{label}</label>
      <input
        type={type} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
        className="w-full bg-gh-bg border border-gh-border rounded-md px-3 py-1.5 text-gh-text text-sm focus:outline-none focus:border-gh-blue focus:ring-1 focus:ring-gh-blue"
        required={key !== 'name'}
      />
      {hint && <p className="text-xs text-gh-muted mt-1">{hint}</p>}
    </div>
  )

  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4">
      <svg height="48" viewBox="0 0 16 16" width="48" fill="#e6edf3" className="mb-6">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
      </svg>
      <h1 className="text-2xl font-semibold text-white mb-2">Join GitClone today</h1>
      <p className="text-gh-muted text-sm mb-6">Start your software journey</p>

      <div className="w-full max-w-sm">
        <div className="bg-gh-surface border border-gh-border rounded-lg p-6">
          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-red-900/20 border border-gh-red/30 rounded-lg text-gh-red text-sm">
              <AlertCircle size={16} /> {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            {field('name', 'Name (optional)')}
            {field('username', 'Username', 'text', 'Must be 3+ characters, letters/numbers/_/-/.')}
            {field('email', 'Email address', 'email')}
            {field('password', 'Password', 'password', 'Must be 6+ characters')}
            <div className="flex items-start gap-2 p-3 bg-gh-surface2 border border-gh-border rounded-lg text-xs text-gh-muted">
              <CheckCircle size={14} className="text-gh-green mt-0.5 shrink-0" />
              By creating an account you agree to GitClone's Terms of Service and Privacy Policy.
            </div>
            <button
              type="submit" disabled={loading}
              className="w-full py-1.5 bg-gh-green text-gh-bg rounded-md font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        </div>
        <div className="mt-4 text-center text-sm text-gh-muted border border-gh-border rounded-lg p-4">
          Already have an account? <Link to="/login" className="text-gh-blue hover:underline">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
