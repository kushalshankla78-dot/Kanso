export const SPOTIFY_REDIRECT_URI = 'http://127.0.0.1:5173/spotify-callback';
const SCOPES = 'user-read-playback-state user-modify-playback-state user-read-currently-playing';

export const PRESET_PLAYLISTS = [
  { name: 'Lofi Beats', url: 'https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn' },
  { name: 'Deep Focus', url: 'https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ' },
  { name: 'Synthwave', url: 'https://open.spotify.com/playlist/37i9dQZF1DXdLEN7aqioXM' },
];

function base64UrlEncode(buffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function generateCodeVerifier(length = 64) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const randomValues = new Uint8Array(length);
  window.crypto.getRandomValues(randomValues);
  return Array.from(randomValues, (v) => chars[v % chars.length]).join('');
}

export async function generateCodeChallenge(verifier) {
  const data = new TextEncoder().encode(verifier);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return base64UrlEncode(digest);
}

export async function buildSpotifyAuthUrl(clientId, verifier) {
  const challenge = await generateCodeChallenge(verifier);
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: SCOPES,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    redirect_uri: SPOTIFY_REDIRECT_URI,
  });
  return `https://accounts.spotify.com/authorize?${params.toString()}`;
}

export async function exchangeSpotifyCode(clientId, code, verifier) {
  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'authorization_code',
    code,
    redirect_uri: SPOTIFY_REDIRECT_URI,
    code_verifier: verifier,
  });

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error_description || data.error || 'Token exchange failed');
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
  };
}

export async function refreshSpotifyToken(clientId, refreshToken) {
  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error_description || 'Refresh failed');
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || refreshToken,
    expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
  };
}

export async function fetchSpotifyPlayback(accessToken) {
  const res = await fetch('https://api.spotify.com/v1/me/player', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (res.status === 204) return null;
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) return null;
  const data = await res.json();
  if (!data?.item) return null;

  return {
    track: data.item.name,
    artist: (data.item.artists || []).map((a) => a.name).join(', '),
    albumArt: data.item.album?.images?.[0]?.url || '',
    isPlaying: Boolean(data.is_playing),
    progressMs: data.progress_ms || 0,
    durationMs: data.item.duration_ms || 1,
    deviceName: data.device?.name || 'Spotify Device',
  };
}

export async function controlSpotifyPlayback(accessToken, action) {
  const map = {
    play: { method: 'PUT', path: '/play' },
    pause: { method: 'PUT', path: '/pause' },
    next: { method: 'POST', path: '/next' },
    previous: { method: 'POST', path: '/previous' },
  };
  const cfg = map[action];
  if (!cfg) return;
  await fetch(`https://api.spotify.com/v1/me/player${cfg.path}`, {
    method: cfg.method,
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function parseSpotifyEmbedUrl(rawUrl) {
  if (!rawUrl) return '';
  const match = rawUrl.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/);
  if (!match) return '';
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
}

export function formatMs(ms) {
  const totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
  const m = Math.floor(totalSec / 60);
  const s = String(totalSec % 60).padStart(2, '0');
  return `${m}:${s}`;
}
