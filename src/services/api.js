import axios from 'axios';
import {
  ANALYTICS_BY_RANGE,
  INITIAL_RFID_LOGS,
  INITIAL_CONTROL_LOGS,
  INITIAL_REGISTERED_CARDS,
} from '../mocks/parkingMockData';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 4000,
});

export async function fetchAnalyticsData(range = '7d') {
  try {
    const res = await api.get(`/analytics?range=${range}`);
    return res.data;
  } catch {
    // Fallback otomatis ke data simulasi jika backend belum menyala
    return ANALYTICS_BY_RANGE[range] || ANALYTICS_BY_RANGE['7d'];
  }
}

export async function fetchRfidLogs() {
  try {
    const res = await api.get('/rfid/logs');
    return res.data;
  } catch {
    return INITIAL_RFID_LOGS;
  }
}

export async function fetchControlLogs() {
  try {
    const res = await api.get('/control/logs');
    return res.data;
  } catch {
    return INITIAL_CONTROL_LOGS;
  }
}

export async function fetchRegisteredCards() {
  try {
    const res = await api.get('/rfid/cards');
    return res.data;
  } catch {
    return INITIAL_REGISTERED_CARDS;
  }
}

export async function registerRfidCard(cardPayload) {
  try {
    const res = await api.post('/rfid/cards', cardPayload);
    return res.data;
  } catch {
    return { ...cardPayload, active: true };
  }
}

export async function toggleRfidCardStatus(uid, active) {
  try {
    const res = await api.patch(`/rfid/cards/${encodeURIComponent(uid)}`, { active });
    return res.data;
  } catch {
    return { uid, active };
  }
}

export default api;