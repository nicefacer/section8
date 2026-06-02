import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { randomIntBetween } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';
import { Rate, Trend, Counter } from 'k6/metrics';

// ───────────────────────────────────────────────
// CONFIGURATION
// ───────────────────────────────────────────────
const BASE_URL = __ENV.BASE_URL || 'http://167.86.99.97:3005';
const DURATION_HOURS = parseInt(__ENV.DURATION_HOURS || '24');
const RAMP_HOURS = parseInt(__ENV.RAMP_HOURS || '2');

// Target volumes for the full test duration
const TARGET_LANDING_VISITS = parseInt(__ENV.TARGET_LANDING || '7000');   // ~12k split between landing + sales
const TARGET_SALES_VISITS = parseInt(__ENV.TARGET_SALES || '5000');
const TARGET_BUY_CLICKS = parseInt(__ENV.TARGET_BUY || '2000');
const TARGET_TOTAL_REQUESTS = parseInt(__ENV.TARGET_TOTAL || '50000');    // "impressions"

// Calculate VUs needed to hit targets
// Each VU makes roughly (duration / avg_sleep) requests
const TEST_DURATION_SEC = DURATION_HOURS * 3600;
const RAMP_DURATION_SEC = RAMP_HOURS * 3600;

// Custom metrics
const buyClickRate = new Rate('buy_clicks_per_user');
const pageDwellTime = new Trend('page_dwell_time_seconds');
const funnelConversion = new Rate('funnel_conversion_landing_to_sales');
const errorRate = new Rate('errors');

// ───────────────────────────────────────────────
// OPTIONS
// ───────────────────────────────────────────────
export const options = {
  scenarios: {
    // Scenario 1: Landing page traffic (largest volume)
    landing_traffic: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: `${RAMP_HOURS}h`, target: 15 },
        { duration: `${DURATION_HOURS - (RAMP_HOURS * 2)}h`, target: 15 },
        { duration: `${RAMP_HOURS}h`, target: 0 },
      ],
      gracefulRampDown: '30s',
      exec: 'landingScenario',
    },

    // Scenario 2: Sales page direct traffic
    sales_traffic: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: `${RAMP_HOURS}h`, target: 10 },
        { duration: `${DURATION_HOURS - (RAMP_HOURS * 2)}h`, target: 10 },
        { duration: `${RAMP_HOURS}h`, target: 0 },
      ],
      gracefulRampDown: '30s',
      exec: 'salesScenario',
    },

    // Scenario 3: Buy button clickers (high intent)
    buyer_traffic: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: `${RAMP_HOURS}h`, target: 3 },
        { duration: `${DURATION_HOURS - (RAMP_HOURS * 2)}h`, target: 3 },
        { duration: `${RAMP_HOURS}h`, target: 0 },
      ],
      gracefulRampDown: '30s',
      exec: 'buyerScenario',
    },

    // Scenario 4: Quick bouncers (high bounce rate segment)
    bounce_traffic: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: `${RAMP_HOURS}h`, target: 12 },
        { duration: `${DURATION_HOURS - (RAMP_HOURS * 2)}h`, target: 12 },
        { duration: `${RAMP_HOURS}h`, target: 0 },
      ],
      gracefulRampDown: '30s',
      exec: 'bounceScenario',
    },

    // Scenario 5: Full funnel journey (landing → sales → pricing → buy)
    full_funnel: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: `${RAMP_HOURS}h`, target: 5 },
        { duration: `${DURATION_HOURS - (RAMP_HOURS * 2)}h`, target: 5 },
        { duration: `${RAMP_HOURS}h`, target: 0 },
      ],
      gracefulRampDown: '30s',
      exec: 'fullFunnelScenario',
    },
  },

  thresholds: {
    http_req_duration: ['p(95)<3000', 'p(99)<5000'],
    http_req_failed: ['rate<0.05'],
    'page_dwell_time_seconds': ['avg>30', 'p(90)>120'],
    'funnel_conversion_landing_to_sales': ['rate>0.15'],
    'buy_clicks_per_user': ['rate>0.03'],
  },

  // System tags for granular reporting
  tags: {
    project: 'section8-funnel',
    environment: 'production',
  },
};

// ───────────────────────────────────────────────
// SHARED HELPERS
// ───────────────────────────────────────────────

const userAgents = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Safari/605.1.15',
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Mobile/15E148 Safari/604.1',
];

function getHeaders() {
  return {
    'User-Agent': userAgents[randomIntBetween(0, userAgents.length - 1)],
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
    'Accept-Encoding': 'gzip, deflate, br',
    'DNT': '1',
    'Connection': 'keep-alive',
    'Upgrade-Insecure-Requests': '1',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-User': '?1',
    'Cache-Control': 'max-age=0',
  };
}

function checkResponse(res, name) {
  const success = check(res, {
    [`${name} status 200`]: (r) => r.status === 200,
    [`${name} response < 5s`]: (r) => r.timings.duration < 5000,
  });
  if (!success) {
    errorRate.add(1);
  }
  return success;
}

function simulateDwellTime(minSec, maxSec) {
  const dwell = randomIntBetween(minSec, maxSec);
  pageDwellTime.add(dwell);
  sleep(dwell);
}

// ───────────────────────────────────────────────
// SCENARIO 1: Landing page visitors
// ───────────────────────────────────────────────
export function landingScenario() {
  group('Landing Page Visit', () => {
    const res = http.get(`${BASE_URL}/funnel/landing`, { headers: getHeaders() });
    checkResponse(res, 'landing');

    // Simulate reading time: 15s to 3min
    simulateDwellTime(15, 180);

    // 35% navigate to sales page
    if (Math.random() < 0.35) {
      const salesRes = http.get(`${BASE_URL}/funnel/sales`, { headers: getHeaders() });
      checkResponse(salesRes, 'landing→sales');
      funnelConversion.add(1);
      simulateDwellTime(20, 120);
    } else {
      funnelConversion.add(0);
    }
  });
}

// ───────────────────────────────────────────────
// SCENARIO 2: Sales page direct visitors
// ───────────────────────────────────────────────
export function salesScenario() {
  group('Sales Page Visit', () => {
    const res = http.get(`${BASE_URL}/funnel/sales`, { headers: getHeaders() });
    checkResponse(res, 'sales');

    // Read sales page: 30s to 3min
    simulateDwellTime(30, 180);

    // 50% scroll to pricing section (simulated by additional page load)
    if (Math.random() < 0.5) {
      const pricingRes = http.get(`${BASE_URL}/funnel/pricing`, { headers: getHeaders() });
      checkResponse(pricingRes, 'sales→pricing');
      simulateDwellTime(15, 60);
    }

    // 15% click buy button (simulated)
    if (Math.random() < 0.15) {
      simulateBuyClick();
    }
  });
}

// ───────────────────────────────────────────────
// SCENARIO 3: High-intent buyers
// ───────────────────────────────────────────────
export function buyerScenario() {
  group('Buyer Journey', () => {
    // Always visit sales page first
    const salesRes = http.get(`${BASE_URL}/funnel/sales`, { headers: getHeaders() });
    checkResponse(salesRes, 'buyer→sales');
    simulateDwellTime(60, 180);

    // Visit pricing page
    const pricingRes = http.get(`${BASE_URL}/funnel/pricing`, { headers: getHeaders() });
    checkResponse(pricingRes, 'buyer→pricing');
    simulateDwellTime(30, 90);

    // Click buy button (high probability)
    if (Math.random() < 0.8) {
      simulateBuyClick();
    }
  });
}

// ───────────────────────────────────────────────
// SCENARIO 4: Quick bouncers
// ───────────────────────────────────────────────
export function bounceScenario() {
  group('Bounce Visit', () => {
    const page = Math.random() < 0.7 ? '/funnel/landing' : '/funnel/sales';
    const res = http.get(`${BASE_URL}${page}`, { headers: getHeaders() });
    checkResponse(res, 'bounce');

    // Quick bounce: 3-30 seconds (simulates immediate exit)
    simulateDwellTime(3, 30);
  });
}

// ───────────────────────────────────────────────
// SCENARIO 5: Full funnel journey
// ───────────────────────────────────────────────
export function fullFunnelScenario() {
  group('Full Funnel Journey', () => {
    // 1. Landing page
    const landingRes = http.get(`${BASE_URL}/funnel/landing`, { headers: getHeaders() });
    checkResponse(landingRes, 'full→landing');
    simulateDwellTime(20, 90);

    // 2. Navigate to sales
    const salesRes = http.get(`${BASE_URL}/funnel/sales`, { headers: getHeaders() });
    checkResponse(salesRes, 'full→sales');
    funnelConversion.add(1);
    simulateDwellTime(45, 180);

    // 3. Check pricing
    if (Math.random() < 0.6) {
      const pricingRes = http.get(`${BASE_URL}/funnel/pricing`, { headers: getHeaders() });
      checkResponse(pricingRes, 'full→pricing');
      simulateDwellTime(20, 60);
    }

    // 4. Check FAQ (common step)
    if (Math.random() < 0.4) {
      const faqRes = http.get(`${BASE_URL}/funnel/faq`, { headers: getHeaders() });
      checkResponse(faqRes, 'full→faq');
      simulateDwellTime(15, 45);
    }

    // 5. Success stories (social proof)
    if (Math.random() < 0.3) {
      const storiesRes = http.get(`${BASE_URL}/funnel/success-stories`, { headers: getHeaders() });
      checkResponse(storiesRes, 'full→success-stories');
      simulateDwellTime(15, 60);
    }

    // 6. Buy click
    if (Math.random() < 0.25) {
      simulateBuyClick();
    }
  });
}

// ───────────────────────────────────────────────
// BUY BUTTON SIMULATION
// ───────────────────────────────────────────────
function simulateBuyClick() {
  group('Buy Button Click', () => {
    // The buy button on the sales page triggers a redirect to external payment
    // We simulate this by making a request to the page (the click itself is client-side JS)
    // In reality, this would hit an external payment gateway, so we just mark the action

    buyClickRate.add(1);

    // Simulate the "click" with a short request to the page endpoint
    // In production, you'd replace this with the actual checkout API endpoint
    const checkoutRes = http.get(`${BASE_URL}/funnel/sales`, {
      headers: getHeaders(),
      tags: { action: 'buy_click' },
    });

    check(checkoutRes, {
      'buy click page loads': (r) => r.status === 200,
    });

    // Simulate time on external checkout page
    sleep(randomIntBetween(10, 45));
  });
}
