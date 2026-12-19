import { CONFIG } from '../config.js';

/**
 * Meal Mitra — FastAPI Backend Service Layer
 *
 * No secrets, Gemini API keys, or Firebase service credentials are ever placed
 * in browser code. When a FastAPI backend is configured and reachable, this
 * service calls its real endpoints; otherwise it cleanly reports unavailable
 * so the UI stays in clearly labelled Local Demo Mode.
 *
 * Expected routes are documented in README.md.
 */

export class ApiError extends Error {
  constructor(message, { status = 0, detail = null, isTimeout = false, isNetwork = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
    this.isTimeout = isTimeout;
    this.isNetwork = isNetwork;
  }
}

let apiBaseUrl = CONFIG.defaultApiBaseUrl;
let connectionStatus = 'demo'; // 'demo' | 'checking' | 'live' | 'error'
let lastCheckMessage = 'Local demo mode selected (no backend probed).';

export function setApiBaseUrl(url) {
  apiBaseUrl = String(url || CONFIG.defaultApiBaseUrl).trim().replace(/\/+$/, '');
}

export function getApiBaseUrl() {
  return apiBaseUrl;
}

export function getConnectionState() {
  return {
    status: connectionStatus,
    baseUrl: apiBaseUrl,
    message: lastCheckMessage,
    isLive: connectionStatus === 'live',
  };
}

export function setDemoMode() {
  connectionStatus = 'demo';
  lastCheckMessage = 'Using local demo mode (browser localStorage).';
}

async function request(path, { method = 'GET', body = null, timeoutMs = CONFIG.apiTimeoutMs, headers = {} } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const url = `${apiBaseUrl}${path.startsWith('/') ? path : '/' + path}`;

  try {
    const res = await fetch(url, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        Accept: 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!res.ok) {
      let detail = null;
      try {
        detail = await res.json();
      } catch {
        detail = await res.text().catch(() => null);
      }
      const msg = (detail && (detail.detail || detail.message)) || `HTTP ${res.status} ${res.statusText}`;
      throw new ApiError(String(msg), { status: res.status, detail });
    }

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return await res.json();
    }
    return await res.blob();
  } catch (err) {
    clearTimeout(timer);
    if (err instanceof ApiError) throw err;
    if (err && err.name === 'AbortError') {
      throw new ApiError(`Request timed out after ${timeoutMs}ms`, { isTimeout: true });
    }
    throw new ApiError('Backend unreachable. Falling back to local demo mode.', { isNetwork: true });
  }
}

export const API_ENDPOINTS = {
  health: '/api/health',
  profile: '/api/auth/me',
  sites: '/api/sites',
  wasteLogs: '/api/waste-logs',
  inventory: '/api/inventory',
  predictions: '/api/predictions/prep',
  wasteInsights: '/api/insights/waste',
  experiments: '/api/experiments',
  purchasePlans: '/api/purchase-plans',
  events: '/api/events',
  batches: '/api/batches',
  batchQr: (batchId) => `/api/batches/${encodeURIComponent(batchId)}/qr`,
  rescueRequests: '/api/rescue-requests',
  matches: '/api/rescue/matches',
  exchanges: '/api/exchanges',
  partners: '/api/partners',
  volunteers: '/api/volunteers',
  incidents: '/api/incidents',
  pathways: '/api/pathways',
  impactLedger: '/api/impact-ledger',
};

export async function probeBackend(customUrl) {
  if (customUrl) setApiBaseUrl(customUrl);
  connectionStatus = 'checking';
  lastCheckMessage = `Checking ${apiBaseUrl}${API_ENDPOINTS.health}...`;
  try {
    const data = await request(API_ENDPOINTS.health, { timeoutMs: 3500 });
    connectionStatus = 'live';
    lastCheckMessage = `Connected to ${apiBaseUrl}${data?.version ? ` (v${data.version})` : ''}.`;
    return { ok: true, data, message: lastCheckMessage };
  } catch (err) {
    connectionStatus = 'error';
    lastCheckMessage = err.message || 'Unable to reach FastAPI backend.';
    return { ok: false, error: err, message: lastCheckMessage };
  }
}

/**
 * Calls the backend's Python QR generation endpoint if live.
 * Returns { available: false } in demo mode so the UI never draws a fake QR code.
 */
export async function fetchBatchQrImage(batchId) {
  if (connectionStatus !== 'live') {
    return {
      available: false,
      reason: 'Local demo mode — Python QR generation endpoint is not connected.',
    };
  }
  try {
    const res = await request(API_ENDPOINTS.batchQr(batchId), {
      headers: { Accept: 'image/png, image/svg+xml, application/json' },
    });
    if (res instanceof Blob) {
      const objectUrl = URL.createObjectURL(res);
      return { available: true, objectUrl };
    }
    if (res && res.qr_data_url) {
      return { available: true, objectUrl: res.qr_data_url };
    }
    return { available: false, reason: 'Backend responded without QR image payload.' };
  } catch (err) {
    return { available: false, reason: err.message };
  }
}

/**
 * Requests a preparation forecast from FastAPI when connected.
 * Falls back cleanly with source='unavailable' so the UI labels illustrative demo math.
 */
export async function requestPrepPrediction(payload) {
  if (connectionStatus !== 'live') {
    return { live: false, reason: 'Demo mode active' };
  }
  try {
    const data = await request(API_ENDPOINTS.predictions, { method: 'POST', body: payload });
    return { live: true, data };
  } catch (err) {
    return { live: false, reason: err.message };
  }
}

export const apiClient = {
  request,
  probeBackend,
  fetchBatchQrImage,
  requestPrepPrediction,
  endpoints: API_ENDPOINTS,
};
