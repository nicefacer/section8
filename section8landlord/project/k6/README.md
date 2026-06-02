# k6 Load Testing for Section 8 Funnel

> **CRITICAL WARNING:** These scripts perform HTTP load testing on your server.
> They **WILL NOT** generate valid Google Analytics 4 or Google Search Console
> metrics. Both platforms filter bot traffic aggressively. Attempting to use
> synthetic traffic to manipulate analytics data violates Google's Terms of
> Service and can result in penalties or account suspension.
>
> Use these scripts only for **legitimate server performance testing**.

## Prerequisites

### Install k6

**Linux (Debian/Ubuntu):**
```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C802E315D3
sudo echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

**Mac:**
```bash
brew install k6
```

**Windows:**
```powershell
# Using Chocolatey
choco install k6

# Or download from https://github.com/grafana/k6/releases
```

**Docker:**
```bash
docker pull grafana/k6
```

## Scripts

### 1. `stress-test.js` — Aggressive Stress Test (32 minutes)

Find your server's breaking point with rapidly increasing load:

```bash
# Run directly
cd k6
k6 run stress-test.js

# With custom target URL
k6 run -e BASE_URL=https://yourdomain.com stress-test.js

# Run from Docker
docker run -v $(pwd):/scripts grafana/k6 run /scripts/stress-test.js
```

**What it does:**
- Ramps from 50 → 800 virtual users over 30 minutes
- Hits random funnel pages with realistic dwell times (3s–3min)
- Measures response times, error rates, throughput

**Expected results for a healthy server:**
- 95th percentile response < 5s
- Error rate < 10%
- No memory leaks or crashes

---

### 2. `funnel-load-test.js` — 24-Hour Sustained Load Test

Simulates sustained traffic matching your target metrics:

```bash
# Default: 24-hour test against localhost:3005
k6 run funnel-load-test.js

# Custom target and duration
k6 run -e BASE_URL=https://yourdomain.com -e DURATION_HOURS=24 funnel-load-test.js

# Shorter test for validation (2 hours)
k6 run -e DURATION_HOURS=2 -e RAMP_HOURS=0.5 funnel-load-test.js
```

**Scenario breakdown:**

| Scenario | VUs | Behavior |
|----------|-----|----------|
| `landing_traffic` | 15 | Visit landing, 35% go to sales, dwell 15s–3min |
| `sales_traffic` | 10 | Visit sales, 50% check pricing, 15% click buy |
| `buyer_traffic` | 3 | High-intent: sales → pricing → buy click |
| `bounce_traffic` | 12 | Quick exit: 3–30 seconds on page |
| `full_funnel` | 5 | Complete journey: landing → sales → pricing → FAQ → buy |

**Environment variables:**

| Variable | Default | Description |
|----------|---------|-------------|
| `BASE_URL` | `http://167.86.99.97:3005` | Target server |
| `DURATION_HOURS` | `24` | Total test duration |
| `RAMP_HOURS` | `2` | Ramp up/down duration |
| `TARGET_LANDING` | `7000` | Target landing visits |
| `TARGET_SALES` | `5000` | Target sales visits |
| `TARGET_BUY` | `2000` | Target buy clicks |
| `TARGET_TOTAL` | `50000` | Target total requests |

---

## Run on Your VPS (Cloud Execution)

For a true 24-hour test, run k6 on the VPS itself or use k6 Cloud:

```bash
# SSH to your VPS
ssh root@167.86.99.97

# Install k6 (if not already)
apt-get update && apt-get install -y k6

# Or use Docker on VPS
docker pull grafana/k6

# Run the test in background (tmux/screen recommended)
tmux new-session -d -s k6-test 'cd /var/www/section8/section8landlord/project/k6 && k6 run -e BASE_URL=http://localhost:3005 funnel-load-test.js'

# Monitor
tmux attach -t k6-test
```

**Important:** Running k6 from the same server that hosts the app will consume
CPU/memory and skew results. For accurate tests, run k6 from a separate
machine/VPS.

---

## View Results

### k6 stdout output
Real-time metrics during the test including:
- `http_req_duration` — Response times
- `http_req_failed` — Error rate
- `page_dwell_time_seconds` — Simulated user dwell time
- `funnel_conversion_landing_to_sales` — Conversion rate
- `buy_clicks_per_user` — Buy action rate

### JSON output for analysis
```bash
k6 run --out json=results.json stress-test.js
```

### InfluxDB + Grafana (recommended for long tests)
```bash
k6 run --out influxdb=http://localhost:8086/k6 funnel-load-test.js
```

---

## Google Analytics / Search Console Reality Check

### Why k6 traffic won't show in GA4
1. **No JavaScript execution**: k6 is an HTTP client, not a browser. It does not
   execute `gtag.js` or Google Tag Manager.
2. **Bot filtering**: GA4 automatically filters known bot user agents and
   non-interactive sessions.
3. **No cookies/session storage**: GA4 requires persistent client-side storage.

### Why k6 won't create GSC impressions
- Google Search Console "impressions" = your site appeared in Google search
  results. This requires actual Googlebot crawling and indexing, not page
  visits.

### Legitimate ways to get real metrics
- **Google Ads**: Pay for real traffic to your funnel
- **SEO**: Optimize pages for organic search rankings
- **Social media**: Drive traffic from Facebook, TikTok, etc.
- **Email marketing**: Send campaigns to your list
- **Content marketing**: Blog posts that rank in search

---

## Troubleshooting

### "Too many open files" error
```bash
ulimit -n 65535  # Increase file descriptor limit
```

### High memory usage on VPS
The 24-hour test with 45 concurrent VUs is lightweight (~50MB RAM). If running
k6 and the app on the same server, monitor with:
```bash
htop
pm2 monit
```

### Adjusting load for your server capacity
If your VPS has limited resources (1–2 CPU cores, 2–4GB RAM), reduce VUs:
```bash
# Edit the script and lower stage targets, or run stress-test.js first
target: 5   # Instead of 15 for landing_traffic
target: 2  # Instead of 10 for sales_traffic
target: 1  # Instead of 3 for buyer_traffic
```

## Safety Checklist

Before running long tests:
- [ ] Verify `BASE_URL` points to the correct server
- [ ] Confirm your VPS has enough bandwidth (50k requests ≈ 5–10GB)
- [ ] Run `stress-test.js` first to find the breaking point
- [ ] Monitor server logs during the test (`pm2 logs`)
- [ ] Have a rollback plan (stop k6, restart app if needed)
