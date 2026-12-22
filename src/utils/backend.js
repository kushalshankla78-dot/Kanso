const DEFAULT_SERVER = import.meta.env.VITE_KANSO_API_URL || 'https://kanso-cloud-backend.onrender.com';

export function getBackendHttp() {
  const saved = (localStorage.getItem('kanso_cloud_url') || '').trim().replace(/\/+$/, '');
  return saved || DEFAULT_SERVER;
}

export function setBackendHttp(url) {
  const clean = (url || '').trim().replace(/\/+$/, '');
  if (clean) localStorage.setItem('kanso_cloud_url', clean);
  else localStorage.removeItem('kanso_cloud_url');
}

export function getBackendWs(token) {
  const httpUrl = getBackendHttp();
  const wsBase = httpUrl.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');
  return `${wsBase}/ws/desktop?token=${encodeURIComponent(token || '')}`;
}

export function getAuthToken() {
  return localStorage.getItem('kanso_auth_token') || '';
}

export function setAuthToken(token) {
  if (token) localStorage.setItem('kanso_auth_token', token);
  else localStorage.removeItem('kanso_auth_token');
}

export function getDropDownloadUrl(itemId) {
  return `${getBackendHttp()}/api/drop/file/${encodeURIComponent(itemId)}?token=${encodeURIComponent(getAuthToken())}`;
}

async function jsonFetch(path, options = {}) {
  const token = getAuthToken();
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${getBackendHttp()}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`);
  return data;
}

// Health & Auth
export const checkBackendHealth = () => jsonFetch('/api/health');

export const authRegister = (name, email, password) =>
  jsonFetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

export const authLogin = (email, password) =>
  jsonFetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

export const authMe = () => jsonFetch('/api/auth/me');

// Pairing & Drop Zone
export const fetchPairingInfo = () => jsonFetch('/api/pairing');
export const fetchDropItems = () => jsonFetch('/api/drop');

export const sendDropNote = (kind, name, detail) =>
  jsonFetch('/api/drop/note', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, name, detail, sender: 'desktop' }),
  });

export const uploadDropFile = (file) => {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('sender', 'desktop');
  return jsonFetch('/api/drop/upload', { method: 'POST', body: fd });
};

export const deleteDropItem = (id) =>
  jsonFetch(`/api/drop/${encodeURIComponent(id)}`, { method: 'DELETE' });

// Cloud Notes & Bookmarks
export const fetchCloudNotes = () => jsonFetch('/api/notes');
export const saveCloudNotes = (notes) =>
  jsonFetch('/api/notes', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ notes }),
  });

export const fetchCloudBookmarks = () => jsonFetch('/api/bookmarks');
export const saveCloudBookmarks = (bookmarks) =>
  jsonFetch('/api/bookmarks', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookmarks }),
  });

// Semantic History & AI
export const recordHistory = (url, title, snippet = '') =>
  jsonFetch('/api/history/record', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, title, snippet }),
  });

export const searchHistorySemantic = (q) =>
  jsonFetch(`/api/history/search?q=${encodeURIComponent(q)}`);

export const askRag = (payload) =>
  jsonFetch('/api/ai/rag', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const synthesizeTabsApi = (tabs, apiKey) =>
  jsonFetch('/api/ai/synthesize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tabs, api_key: apiKey }),
  });

export const clusterTabsApi = (tabs) =>
  jsonFetch('/api/ai/cluster-tabs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tabs }),
  });

// Admin Analytics
export const fetchAdminOverview = () => jsonFetch('/api/admin/overview');
