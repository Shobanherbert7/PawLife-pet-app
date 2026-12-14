import { auth } from '../firebase';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
export const API_BASE_URL = rawApiUrl ? rawApiUrl.replace(/\/+$/, '') : 'http://localhost:4000/api';

function resolveWsUrl() {
  const rawWsUrl = import.meta.env.VITE_WS_URL?.trim();
  if (rawWsUrl) {
    return rawWsUrl.replace(/\/+$/, '');
  }
  if (rawApiUrl) {
    try {
      const parsed = new URL(rawApiUrl);
      const wsProtocol = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${wsProtocol}//${parsed.host}`;
    } catch {
      // Fall back to default localhost WS URL when VITE_API_URL is relative or malformed
    }
  }
  return 'ws://localhost:4000';
}

export const WS_BASE_URL = resolveWsUrl();

export async function fetchServerHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    return { status: 'offline', error: err.message };
  }
}

export async function fetchServerPets() {
  try {
    const res = await fetch(`${API_BASE_URL}/pets`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Could not fetch pets from dedicated server:', err.message);
    return null;
  }
}

export async function fetchLatestTelemetry(petId = 1) {
  try {
    const res = await fetch(`${API_BASE_URL}/telemetry/latest/${petId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Could not fetch telemetry:', err.message);
    return null;
  }
}

async function getWriteHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  try {
    const token = await auth.currentUser?.getIdToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore token lookup error; server enforces auth on protected endpoints
  }
  return headers;
}

export async function postCollarTelemetry(data) {
  try {
    const headers = await getWriteHeaders();
    const res = await fetch(`${API_BASE_URL}/telemetry`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Failed to post telemetry:', err.message);
    return null;
  }
}

export async function fetchFamilyTeam(petId = 1) {
  try {
    const res = await fetch(`${API_BASE_URL}/family/${petId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Could not fetch family team:', err.message);
    return null;
  }
}

export async function fetchServerWalks(petId = 1) {
  try {
    const res = await fetch(`${API_BASE_URL}/walks/${petId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Could not fetch walks from server:', err.message);
    return [];
  }
}

export async function fetchServerFeedings(petId = 1) {
  try {
    const res = await fetch(`${API_BASE_URL}/feeding/${petId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Could not fetch feedings from server:', err.message);
    return [];
  }
}

export function subscribeToTelemetryWebSocket(onMessageReceived) {
  let socket = null;
  let retryTimer = null;
  let disposed = false;
  let attempts = 0;
  const maxAttempts = 5;

  const connect = () => {
    if (disposed) return;
    try {
      socket = new WebSocket(WS_BASE_URL);

      socket.onopen = () => {
        attempts = 0;
        console.log('✅ Connected to PawLife Real-time Telemetry WebSocket');
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (onMessageReceived) {
            onMessageReceived(data);
          }
        } catch (e) {
          console.error('Error parsing telemetry frame', e);
        }
      };

      socket.onerror = (err) => {
        console.warn('Telemetry WebSocket notice:', err?.type || 'disconnected');
      };

      socket.onclose = () => {
        if (!disposed && attempts < maxAttempts) {
          attempts += 1;
          retryTimer = setTimeout(connect, 5000);
        }
      };
    } catch (e) {
      console.warn('Could not establish WebSocket connection:', e);
    }
  };

  connect();

  return () => {
    disposed = true;
    if (retryTimer) clearTimeout(retryTimer);
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
      socket.close();
    }
  };
}

export async function fetchDatabaseOverview() {
  const headers = await getWriteHeaders();
  const res = await fetch(`${API_BASE_URL}/db/overview`, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return await res.json();
}
