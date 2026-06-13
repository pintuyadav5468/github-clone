import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
  }
  return Promise.reject(err)
})

// Auth
export const register = d => api.post('/auth/register', d).then(r => r.data)
export const login = d => api.post('/auth/login', d).then(r => r.data)
export const getMe = () => api.get('/auth/me').then(r => r.data)

// Users
export const getUser = u => api.get(`/users/${u}`).then(r => r.data)
export const getUserRepos = u => api.get(`/users/${u}/repos`).then(r => r.data)
export const getUserStarred = u => api.get(`/users/${u}/starred`).then(r => r.data)
export const getUserFollowers = u => api.get(`/users/${u}/followers`).then(r => r.data)
export const getUserFollowing = u => api.get(`/users/${u}/following`).then(r => r.data)
export const followUser = u => api.post(`/users/${u}/follow`).then(r => r.data)
export const unfollowUser = u => api.delete(`/users/${u}/follow`).then(r => r.data)
export const updateProfile = d => api.put('/users/settings/profile', d).then(r => r.data)
export const updatePassword = d => api.put('/users/settings/password', d).then(r => r.data)

// Repos
export const createRepo = d => api.post('/repos', d).then(r => r.data)
export const getRepo = (o, r) => api.get(`/repos/${o}/${r}`).then(r => r.data)
export const updateRepo = (o, r, d) => api.put(`/repos/${o}/${r}`, d).then(r => r.data)
export const deleteRepo = (o, r) => api.delete(`/repos/${o}/${r}`).then(r => r.data)
export const getExplore = () => api.get('/repos/explore').then(r => r.data)
export const getContents = (o, r, p) => api.get(`/repos/${o}/${r}/contents${p ? `?path=${p}` : ''}`).then(r => r.data)
export const getFile = (o, r, p) => api.get(`/repos/${o}/${r}/contents/${p}`).then(r => r.data)
export const saveFile = (o, r, p, d) => api.put(`/repos/${o}/${r}/contents/${p}`, d).then(r => r.data)
export const deleteFile = (o, r, p) => api.delete(`/repos/${o}/${r}/contents/${p}`).then(r => r.data)
export const starRepo = (o, r) => api.post(`/repos/${o}/${r}/star`).then(r => r.data)
export const unstarRepo = (o, r) => api.delete(`/repos/${o}/${r}/star`).then(r => r.data)
export const getCommits = (o, r) => api.get(`/repos/${o}/${r}/commits`).then(r => r.data)
export const forkRepo = (o, r) => api.post(`/repos/${o}/${r}/fork`).then(r => r.data)

// Issues
export const getIssues = (o, r, s) => api.get(`/repos/${o}/${r}/issues?state=${s || 'open'}`).then(r => r.data)
export const createIssue = (o, r, d) => api.post(`/repos/${o}/${r}/issues`, d).then(r => r.data)
export const getIssue = (o, r, n) => api.get(`/repos/${o}/${r}/issues/${n}`).then(r => r.data)
export const updateIssue = (o, r, n, d) => api.patch(`/repos/${o}/${r}/issues/${n}`, d).then(r => r.data)
export const addComment = (o, r, n, d) => api.post(`/repos/${o}/${r}/issues/${n}/comments`, d).then(r => r.data)

// Pull Requests
export const getPulls = (o, r, s) => api.get(`/repos/${o}/${r}/pulls?state=${s || 'open'}`).then(r => r.data)
export const createPull = (o, r, d) => api.post(`/repos/${o}/${r}/pulls`, d).then(r => r.data)
export const updatePull = (o, r, n, d) => api.patch(`/repos/${o}/${r}/pulls/${n}`, d).then(r => r.data)

// Search
export const searchRepos = q => api.get(`/search/repos?q=${q}`).then(r => r.data)
export const searchUsers = q => api.get(`/search/users?q=${q}`).then(r => r.data)
export const searchCode = q => api.get(`/search/code?q=${q}`).then(r => r.data)

export default api
