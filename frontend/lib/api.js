async function request(path, options) {
  const res = await fetch(path, options);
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
export function getConfessions({ category, cursor } = {}) {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (cursor) params.set('cursor', cursor);
  return request(`/api/confessions?${params}`);
}
export const createConfession = (data) => request('/api/confessions', sendJson('POST', data));
export const deleteConfession = (id) =>
  request(`/api/confessions/${encodeURIComponent(id)}`, { method: 'DELETE' });

// Account
export const signInWithGoogle = (data) => request('/api/auth/google', sendJson('POST', data));
export const logout = () => request('/api/auth/logout', { method: 'POST' });
export const getSession = () => request('/api/me', { cache: 'no-store' });
export const updateMyProfile = async (data) => (await request('/api/me', sendJson('PATCH', data))).user;
export async function uploadMyAvatar(file) {
  const body = new FormData();
  body.append('avatar', file);
  return request('/api/me/avatar', { method: 'POST', body });
}
