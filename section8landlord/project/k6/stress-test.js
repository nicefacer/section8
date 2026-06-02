import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { randomIntBetween } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';
import { Rate, Trend } from 'k6/metrics';

// ───────────────────────────────────────────────
// AGGRESSIVE STRESS TEST (Shorter Duration, Higher Load)
// Run this first to find breaking points before the 24h test
// ───────────────────────────────────────────────

const BASE_URL = __ENV.BASE_URL || 'http://167.86.99.97:3005';

const errorRate = new Rate('errors');
const pageDwellTime = new Trend('page_dwell_time_seconds');

export const options = {
  // Stress test: rapidly increasing load to find breaking point
  stages: [
    { duration: '2m', target: 50 },     // Warm up
    { duration: '5m', target: 100 },    // Normal load
    { duration: '5m', target: 200 },    // Heavy load
    { duration: '5m', target: 400 },    // Stress
    { duration: '5m', target: 600 },    // Extreme stress
    { duration: '5m', target: 800 },    // Breaking point test
    { duration: '5m', target: 0 },       // Cool down
  ],
  thresholds: {
    http_req_duration: ['p(95)<5000', 'p(99)<10000'],
    http_req_failed: ['rate<0.1'],
    errors: ['rate<0.1'],
  },
};

const userAgents = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
];

function getHeaders() {
  return {
    'User-Agent': userAgents[randomIntBetween(0, userAgents.length - 1)],
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
  };
}

const pages = [
  '/funnel/landing',
  '/funnel/sales',
  '/funnel/pricing',
  '/funnel/faq',
  '/funnel/support',
  '/funnel/success-stories',
  '/blog',
  '/home',
];

export default function () {
  group('Random Funnel Page', () => {
    const page = pages[randomIntBetween(0, pages.length - 1)];
    const res = http.get(`${BASE_URL}${page}`, { headers: getHeaders() });

    const success = check(res, {
      'status is 200': (r) => r.status === 200,
      'response time < 5s': (r) => r.timings.duration < 5000,
      'response has content': (r) => r.body && r.body.length > 1000,
    });

    if (!success) {
      errorRate.add(1);
    }

    // Variable dwell time (3s to 180s) - simulates real user behavior
    const dwell = randomIntBetween(3, 180);
    pageDwellTime.add(dwell);
    sleep(dwell);
  });
}
