import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 20 },   // warm up
    { duration: '3m', target: 100 },  // steady traffic
    { duration: '2m', target: 200 },  // stress peak
    { duration: '1m', target: 0 },    // ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.02'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8000/api';
const TOKEN = __ENV.ACCESS_TOKEN || '';

function authHeaders(extra = {}) {
  const headers = { ...extra };
  if (TOKEN) {
    headers.Authorization = TOKEN.startsWith('Bearer') ? TOKEN : `Bearer ${TOKEN}`;
  }
  return headers;
}

export default function () {
  const listRes = http.get(`${BASE_URL}/menu-items/`, { headers: authHeaders() });
  check(listRes, {
    'menu list status is 200': (r) => r.status === 200,
  });

  const payload = JSON.stringify({
    cafe_name: 'Load Test Cafe',
    primary_menu_url: 'https://example.com/menu',
    is_accepting_orders: true,
  });
  const settingsRes = http.post(`${BASE_URL}/site-settings/`, payload, {
    headers: authHeaders({ 'Content-Type': 'application/json' }),
  });
  check(settingsRes, {
    'settings write status is 200/201': (r) => r.status === 200 || r.status === 201,
  });

  sleep(1);
}
