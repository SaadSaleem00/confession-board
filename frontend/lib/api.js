async function request(path, options) {
  const res = await fetch(path, { cache: 'no-store', ...options });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error || `Request failed: ${res.status}`);
  return body;
}

const sendJson = (method, data) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});

// Confessions
export const getAllConfessions = () => request('/api/confessions');
export const getConfessionById = (id) => request(`/api/confessions/${encodeURIComponent(id)}`);
export const createConfession = (data) => request('/api/confessions', sendJson('POST', data));
export const deleteConfession = (id) =>
  request(`/api/confessions/${encodeURIComponent(id)}`, { method: 'DELETE' });

// Account
export const signInWithGoogle = (data) => request('/api/auth/google', sendJson('POST', data));
export const logout = () => request('/api/auth/logout', { method: 'POST' });
export const getCurrentUser = async () => (await request('/api/me')).user;
export const updateMyProfile = async (data) => (await request('/api/me', sendJson('PATCH', data))).user;
export async function uploadMyAvatar(file) {
  const body = new FormData();
  body.append('avatar', file);
  return request('/api/me/avatar', { method: 'POST', body });
}

// Public profiles
export const getPublicProfile = async (username) =>
  (await request(`/api/users/${encodeURIComponent(username)}`)).user;
