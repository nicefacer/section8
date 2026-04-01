#!/bin/bash

# SSH into your server and run these commands:

ssh root@vmi2912000

# Edit the nginx config
nano /etc/nginx/sites-available/section8-marketing

# Replace this block:
#     # Redirect root to funnel landing
#     location = / {
#         return 301 /funnel/landing;
#     }
#
# With this block (proxy to Next.js, let it handle the rewrite):
#     # Serve root via Next.js (rewrite handled in next.config.js)
#     location = / {
#         proxy_pass http://127.0.0.1:3005;
#         proxy_http_version 1.1;
#         proxy_set_header Upgrade $http_upgrade;
#         proxy_set_header Connection 'upgrade';
#         proxy_set_header Host $host;
#         proxy_set_header X-Real-IP $remote_addr;
#         proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
#         proxy_set_header X-Forwarded-Proto $scheme;
#         proxy_cache_bypass $http_upgrade;
#     }

# Test nginx config
nginx -t

# Reload nginx
systemctl reload nginx

# Done! Root URL will now serve landing page without redirect
