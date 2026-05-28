/**
 * API Client — Fetch wrappers for the Express backend
 */

const BASE = '/api';

async function request(path, options = {}) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => 'Unknown error');
    throw new Error(`API ${res.status}: ${errText}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res.text();
}

/* ── Patterns ── */

export async function getPatterns() {
  return request('/patterns');
}

export async function getPattern(slug) {
  return request(`/patterns/${encodeURIComponent(slug)}`);
}

export async function updatePattern(slug, data) {
  return request(`/patterns/${encodeURIComponent(slug)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

/* ── Notes ── */

export async function getNotes(patternSlug) {
  return request(`/notes/${encodeURIComponent(patternSlug)}`);
}

export async function getNote(patternSlug, noteId) {
  return request(`/notes/${encodeURIComponent(patternSlug)}/${encodeURIComponent(noteId)}`);
}

export async function saveNote(patternSlug, noteId, data) {
  return request(`/notes/${encodeURIComponent(patternSlug)}/${encodeURIComponent(noteId)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteNote(patternSlug, noteId) {
  return request(`/notes/${encodeURIComponent(patternSlug)}/${encodeURIComponent(noteId)}`, {
    method: 'DELETE',
  });
}

/* ── File Upload ── */

export async function uploadFile(patternSlug, file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${BASE}/upload/${encodeURIComponent(patternSlug)}`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Upload failed: ${res.status}`);
  }
  return res.json();
}

/* ── Initialize seed data ── */

export async function seedPatterns(patterns) {
  return request('/seed', {
    method: 'POST',
    body: JSON.stringify({ patterns }),
  });
}
