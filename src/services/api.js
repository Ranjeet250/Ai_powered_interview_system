// API service for backend communication
const API_BASE = '/api';

export async function saveConfig(config) {
  const res = await fetch(`${API_BASE}/config`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  });
  if (!res.ok) throw new Error('Failed to save config');
  return res.json();
}

export async function getConfig() {
  const res = await fetch(`${API_BASE}/config`);
  if (!res.ok) return null;
  return res.json();
}

export async function saveInterview(interview) {
  const res = await fetch(`${API_BASE}/interviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(interview),
  });
  if (!res.ok) throw new Error('Failed to save interview');
  return res.json();
}

export async function getInterviews() {
  const res = await fetch(`${API_BASE}/interviews`);
  if (!res.ok) return [];
  return res.json();
}

export async function getApiKey() {
  const res = await fetch(`${API_BASE}/gemini-key`);
  if (!res.ok) throw new Error('API key not configured on server');
  const data = await res.json();
  return data.apiKey;
}
