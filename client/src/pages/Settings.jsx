import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { updateProfile, updatePassword } from '../api'
import { CheckCircle, AlertCircle } from 'lucide-react'

export default function Settings() {
  const { user, refreshUser } = useAuth()
  const [profile, setProfile] = useState({ name: user?.name || '', bio: user?.bio || '', location: user?.location || '', website: user?.website || '' })
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [profileMsg, setProfileMsg] = useState(null)
  const [passwordMsg, setPasswordMsg] = useState(null)
  const [section, setSection] = useState('profile')

  const saveProfile = async e => {
    e.preventDefault()
    try {
      await updateProfile(profile)
      await refreshUser()
      setProfileMsg({ ok: true, text: 'Profile saved successfully!' })
    } catch (err) {
      setProfileMsg({ ok: false, text: err.response?.data?.error || 'Failed to save' })
    }
  }

  const savePassword = async e => {
    e.preventDefault()
    if (passwords.newPassword !== passwords.confirm) {
      return setPasswordMsg({ ok: false, text: 'Passwords do not match' })
    }
    try {
      await updatePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword })
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' })
      setPasswordMsg({ ok: true, text: 'Password updated successfully!' })
    } catch (err) {
      setPasswordMsg({ ok: false, text: err.response?.data?.error || 'Failed to update' })
    }
  }

  const sections = [
    { key: 'profile', label: 'Public profile' },
    { key: 'password', label: 'Password and authentication' },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 flex gap-8">
      <aside className="w-52 shrink-0">
        <nav className="space-y-1">
          {sections.map(s => (
            <button key={s.key} onClick={() => setSection(s.key)}
              className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors ${section === s.key ? 'bg-gh-surface2 text-white font-medium' : 'text-gh-muted hover:text-gh-text hover:bg-gh-surface2'}`}>
              {s.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 min-w-0">
        {section === 'profile' && (
          <div>
            <h2 className="text-xl font-semibold text-white mb-6 pb-4 border-b border-gh-border">Public profile</h2>
            {profileMsg && (
              <div className={`flex items-center gap-2 p-3 mb-4 rounded-lg text-sm border ${profileMsg.ok ? 'bg-green-900/20 border-gh-green/30 text-gh-green' : 'bg-red-900/20 border-gh-red/30 text-gh-red'}`}>
                {profileMsg.ok ? <CheckCircle size={16}/> : <AlertCircle size={16}/>} {profileMsg.text}
              </div>
            )}
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="flex items-start gap-8">
                <div className="flex-1 space-y-4">
                  {[
                    { key: 'name', label: 'Name' },
                    { key: 'bio', label: 'Bio', type: 'textarea' },
                    { key: 'location', label: 'Location' },
                    { key: 'website', label: 'Website' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-sm font-medium text-gh-text mb-1">{f.label}</label>
                      {f.type === 'textarea' ? (
                        <textarea value={profile[f.key]} onChange={e => setProfile({ ...profile, [f.key]: e.target.value })}
                          className="w-full bg-gh-bg border border-gh-border rounded-md px-3 py-1.5 text-gh-text text-sm focus:outline-none focus:border-gh-blue resize-none h-20" />
                      ) : (
                        <input value={profile[f.key]} onChange={e => setProfile({ ...profile, [f.key]: e.target.value })}
                          className="w-full bg-gh-bg border border-gh-border rounded-md px-3 py-1.5 text-gh-text text-sm focus:outline-none focus:border-gh-blue" />
                      )}
                    </div>
                  ))}
                </div>
                <div className="shrink-0 text-center">
                  <img src={user?.avatar_url} alt="" className="w-24 h-24 rounded-full ring-2 ring-gh-border mb-2" />
                  <p className="text-xs text-gh-muted">Avatar auto-generated</p>
                </div>
              </div>
              <button type="submit" className="px-4 py-1.5 bg-gh-green text-gh-bg rounded-md text-sm font-medium hover:opacity-90">Update profile</button>
            </form>
          </div>
        )}

        {section === 'password' && (
          <div>
            <h2 className="text-xl font-semibold text-white mb-6 pb-4 border-b border-gh-border">Change password</h2>
            {passwordMsg && (
              <div className={`flex items-center gap-2 p-3 mb-4 rounded-lg text-sm border ${passwordMsg.ok ? 'bg-green-900/20 border-gh-green/30 text-gh-green' : 'bg-red-900/20 border-gh-red/30 text-gh-red'}`}>
                {passwordMsg.ok ? <CheckCircle size={16}/> : <AlertCircle size={16}/>} {passwordMsg.text}
              </div>
            )}
            <form onSubmit={savePassword} className="space-y-4 max-w-md">
              {[
                { key: 'currentPassword', label: 'Current password' },
                { key: 'newPassword', label: 'New password' },
                { key: 'confirm', label: 'Confirm new password' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-medium text-gh-text mb-1">{f.label}</label>
                  <input type="password" value={passwords[f.key]} onChange={e => setPasswords({ ...passwords, [f.key]: e.target.value })}
                    className="w-full bg-gh-bg border border-gh-border rounded-md px-3 py-1.5 text-gh-text text-sm focus:outline-none focus:border-gh-blue" required />
                </div>
              ))}
              <button type="submit" className="px-4 py-1.5 bg-gh-green text-gh-bg rounded-md text-sm font-medium hover:opacity-90">Update password</button>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}
