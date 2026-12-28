const TOKEN_KEY = 'vedit_studio_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export async function apiFetch(path, options = {}) {
  const token = getToken()
  const headers = { ...(options.headers || {}) }
  const isFormData = options.body instanceof FormData

  if (!isFormData && options.body && typeof options.body !== 'string') {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(options.body)
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(path, { ...options, headers })
  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json() : null

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export const api = {
  // Health & Stats
  stats: () => apiFetch('/api/stats'),

  // Auth
  register: (payload) => apiFetch('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiFetch('/api/auth/login', { method: 'POST', body: payload }),
  me: () => apiFetch('/api/auth/me'),
  updateProfile: (payload) => apiFetch('/api/auth/me', { method: 'PUT', body: payload }),

  // Editors
  listEditors: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)).toString()
    return apiFetch(`/api/editors${qs ? `?${qs}` : ''}`)
  },
  getEditor: (identifier) => apiFetch(`/api/editors/${encodeURIComponent(identifier)}`),
  toggleFollow: (id) => apiFetch(`/api/editors/${id}/follow`, { method: 'POST' }),

  // Videos
  listVideos: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)).toString()
    return apiFetch(`/api/videos${qs ? `?${qs}` : ''}`)
  },
  uploadMedia: (file) => {
    const form = new FormData()
    form.append('file', file)
    return apiFetch('/api/videos/upload', { method: 'POST', body: form })
  },
  publishVideo: (payload) => apiFetch('/api/videos', { method: 'POST', body: payload }),
  updateVideo: (id, payload) => apiFetch(`/api/videos/${id}`, { method: 'PUT', body: payload }),
  deleteVideo: (id) => apiFetch(`/api/videos/${id}`, { method: 'DELETE' }),
  incrementVideoView: (id) => apiFetch(`/api/videos/${id}/view`, { method: 'POST' }),
  toggleVideoLike: (id) => apiFetch(`/api/videos/${id}/like`, { method: 'POST' }),
  toggleVideoBookmark: (id) => apiFetch(`/api/videos/${id}/bookmark`, { method: 'POST' }),

  // Projects
  listProjects: () => apiFetch('/api/projects'),
  getProject: (id) => apiFetch(`/api/projects/${id}`),
  createProject: (payload) => apiFetch('/api/projects', { method: 'POST', body: payload }),
  updateProject: (id, payload) => apiFetch(`/api/projects/${id}`, { method: 'PUT', body: payload }),
  deleteProject: (id) => apiFetch(`/api/projects/${id}`, { method: 'DELETE' }),

  // Reviews
  submitReview: (payload) => apiFetch('/api/reviews', { method: 'POST', body: payload }),
  deleteReview: (id) => apiFetch(`/api/reviews/${id}`, { method: 'DELETE' }),

  // Messages
  listConversations: () => apiFetch('/api/messages/conversations'),
  startConversation: (recipientId) => apiFetch('/api/messages/conversations', { method: 'POST', body: { recipientId } }),
  getConversation: (id) => apiFetch(`/api/messages/conversations/${id}`),
  sendMessage: (id, payload) => apiFetch(`/api/messages/conversations/${id}`, { method: 'POST', body: payload }),
  deleteMessage: (messageId) => apiFetch(`/api/messages/${messageId}`, { method: 'DELETE' }),
}
