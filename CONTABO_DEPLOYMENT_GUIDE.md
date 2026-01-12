# Contabo Deployment Guide - Section 8 Course Platform

## Architecture Overview

**Main Domain**: section8landlordcourse.online (Marketing/Funnel)  
**Course Subdomain**: bido.section8landlordcourse.online (Course App)  
**Hosting**: Contabo VPS  
**Domain Registrar**: Namecheap  
**Repository**: https://github.com/nicefacer/section8

---

## Prerequisites

1. Contabo VPS (Ubuntu 22.04 LTS recommended)
2. Domain configured at Namecheap
3. SSH access to Contabo server
4. GitHub repository access

---

## Part 1: Initial Server Setup (Contabo)

### 1.1 Connect to Your Contabo VPS

```bash
ssh root@YOUR_CONTABO_IP
```

### 1.2 Update System & Install Dependencies

```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 20.x (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install additional dependencies
apt install -y git nginx certbot python3-certbot-nginx postgresql postgresql-contrib

# Install PM2 (Process Manager)
npm install -g pm2

# Verify installations
node -v
npm -v
nginx -v
psql --version
```

### 1.3 Setup PostgreSQL Database

```bash
# Switch to postgres user
sudo -u postgres psql

# In PostgreSQL console:
CREATE DATABASE section8_db;
CREATE USER section8user WITH ENCRYPTED PASSWORD 'YOUR_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE section8_db TO section8user;
\q
```

### 1.4 Configure Firewall

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
ufw status
```

---

## Part 2: Clone & Setup Application

### 2.1 Create Application Directory

```bash
# Create deployment user (optional but recommended)
adduser deployer
usermod -aG sudo deployer
su - deployer

# Create app directory
mkdir -p /home/deployer/apps
cd /home/deployer/apps
```

### 2.2 Clone Repository

```bash
# Clone the repo
git clone https://github.com/nicefacer/section8.git
cd section8/section8landlord/nextjs_space

# Install dependencies
npm install
```

### 2.3 Configure Environment Variables

```bash
# Copy and edit environment file
cp .env .env.production

# Edit the production environment file
nano .env.production
```

**Required Environment Variables**:
```env
# Database
DATABASE_URL="postgresql://section8user:YOUR_STRONG_PASSWORD@localhost:5432/section8_db?schema=public"

# NextAuth
NEXTAUTH_URL=https://bido.section8landlordcourse.online
NEXTAUTH_SECRET=YOUR_NEXTAUTH_SECRET_HERE  # Generate with: openssl rand -base64 32

# AWS S3 (if using)
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name

# Stripe (if using)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret

# Other required vars
NODE_ENV=production
```

### 2.4 Setup Prisma Database

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Optional: Seed database
npx prisma db seed
```

### 2.5 Build the Application

```bash
# Build Next.js app
npm run build

# Test production build locally
npm start
# Should run on port 3000
# Press Ctrl+C to stop
```

---

## Part 3: Nginx Configuration

### 3.1 Create Nginx Configuration for Course App (Subdomain)

```bash
sudo nano /etc/nginx/sites-available/course-app
```

**Add this configuration**:
```nginx
server {
    listen 80;
    server_name bido.section8landlordcourse.online;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Increase timeouts for long requests
        proxy_read_timeout 300;
        proxy_connect_timeout 300;
        proxy_send_timeout 300;
    }

    # Handle Next.js static files
    location /_next/static {
        proxy_pass http://localhost:3000;
        proxy_cache_valid 200 60m;
        add_header Cache-Control "public, immutable";
    }

    client_max_body_size 50M;
}
```

### 3.2 Create Nginx Configuration for Marketing Site (Main Domain)

Since your funnel is part of the same Next.js app, we have two options:

**Option A: Run Two Separate Instances** (Recommended)
```bash
sudo nano /etc/nginx/sites-available/marketing
```

```nginx
server {
    listen 80;
    server_name section8landlordcourse.online www.section8landlordcourse.online;

    # Only allow access to /funnel routes
    location /funnel {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Redirect root to /funnel landing page
    location = / {
        return 301 /funnel;
    }

    # Block access to non-funnel routes
    location / {
        return 404;
    }

    client_max_body_size 50M;
}
```

**Option B: Use Nginx Routing** (Simpler but less secure)
```nginx
server {
    listen 80;
    server_name section8landlordcourse.online www.section8landlordcourse.online;

    # Allow only /funnel routes
    location /funnel {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Redirect root to funnel
    location = / {
        return 301 /funnel;
    }

    # Block everything else
    location / {
        return 404;
    }
}
```

### 3.3 Enable Sites and Test Configuration

```bash
# Enable course app
sudo ln -s /etc/nginx/sites-available/course-app /etc/nginx/sites-enabled/

# Enable marketing site
sudo ln -s /etc/nginx/sites-available/marketing /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

## Part 4: Domain Configuration (Namecheap)

### 4.1 Configure DNS Records

Login to Namecheap → Domain List → Manage → Advanced DNS

**Add these records**:

| Type  | Host | Value | TTL |
|-------|------|-------|-----|
| A Record | @ | YOUR_CONTABO_IP | Automatic |
| A Record | www | YOUR_CONTABO_IP | Automatic |
| A Record | bido | YOUR_CONTABO_IP | Automatic |

**Wait 5-30 minutes for DNS propagation**

### 4.2 Verify DNS Propagation

```bash
# Check from your local machine
nslookup section8landlordcourse.online
nslookup bido.section8landlordcourse.online
```

---

## Part 5: SSL Certificates (Let's Encrypt)

### 5.1 Install SSL for Both Domains

```bash
# Install SSL for course subdomain
sudo certbot --nginx -d bido.section8landlordcourse.online

# Install SSL for main domain
sudo certbot --nginx -d section8landlordcourse.online -d www.section8landlordcourse.online

# Test auto-renewal
sudo certbot renew --dry-run
```

---

## Part 6: PM2 Process Management

### 6.1 Create PM2 Ecosystem File

```bash
cd /home/deployer/apps/section8/section8landlord/nextjs_space
nano ecosystem.config.js
```

**Add this configuration**:
```javascript
module.exports = {
  apps: [
    {
      name: 'course-app',
      script: 'npm',
      args: 'start',
      cwd: '/home/deployer/apps/section8/section8landlord/nextjs_space',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      env_file: '.env.production',
    },
    // If using Option A (separate instance for marketing)
    {
      name: 'marketing-site',
      script: 'npm',
      args: 'start',
      cwd: '/home/deployer/apps/section8/section8landlord/nextjs_space',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      env_file: '.env.production',
    }
  ]
};
```

### 6.2 Start Applications with PM2

```bash
# Start apps
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Follow the command it gives you (will be something like):
# sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u deployer --hp /home/deployer

# Check status
pm2 status
pm2 logs
```

---

## Part 7: Security Hardening

### 7.1 Setup Automatic Security Updates

```bash
sudo apt install unattended-upgrades
sudo dpkg-reconfigure --priority=low unattended-upgrades
```

### 7.2 Configure Fail2Ban

```bash
sudo apt install fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 7.3 Disable Root SSH Login

```bash
sudo nano /etc/ssh/sshd_config
```

Change:
```
PermitRootLogin no
PasswordAuthentication no  # Use SSH keys only
```

Restart SSH:
```bash
sudo systemctl restart sshd
```

---

## Part 8: Deployment & Updates

### 8.1 Create Deployment Script

```bash
nano /home/deployer/apps/section8/deploy.sh
```

```bash
#!/bin/bash

echo "🚀 Starting deployment..."

cd /home/deployer/apps/section8

# Pull latest changes
git pull origin main

cd section8landlord/nextjs_space

# Install dependencies
npm install

# Run database migrations
npx prisma migrate deploy

# Rebuild application
npm run build

# Restart PM2 apps
pm2 restart all

echo "✅ Deployment complete!"
pm2 status
```

Make it executable:
```bash
chmod +x /home/deployer/apps/section8/deploy.sh
```

### 8.2 Deploy Updates

```bash
# Run deployment script
cd /home/deployer/apps/section8
./deploy.sh
```

---

## Part 9: Monitoring & Maintenance

### 9.1 Monitor Applications

```bash
# View logs
pm2 logs

# Monitor resources
pm2 monit

# Check status
pm2 status

# View specific app logs
pm2 logs course-app
```

### 9.2 Database Backups

Create backup script:
```bash
nano /home/deployer/backup-db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/home/deployer/backups"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

pg_dump -U section8user section8_db > $BACKUP_DIR/section8_db_$DATE.sql

# Keep only last 7 days of backups
find $BACKUP_DIR -name "section8_db_*.sql" -mtime +7 -delete

echo "Backup completed: section8_db_$DATE.sql"
```

Make executable and add to cron:
```bash
chmod +x /home/deployer/backup-db.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /home/deployer/backup-db.sh
```

---

## Part 10: Testing & Verification

### 10.1 Test URLs

After deployment, test these URLs:

**Marketing Site**:
- https://section8landlordcourse.online
- https://www.section8landlordcourse.online/funnel

**Course App**:
- https://bido.section8landlordcourse.online
- https://bido.section8landlordcourse.online/auth/login
- https://bido.section8landlordcourse.online/dashboard

### 10.2 Performance Checks

```bash
# Check server resources
htop

# Check disk space
df -h

# Check memory
free -h

# Check Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

---

## Troubleshooting

### Application Won't Start
```bash
pm2 logs course-app
# Check for errors in database connection, env vars, etc.
```

### Database Connection Issues
```bash
# Test PostgreSQL connection
psql -U section8user -d section8_db -h localhost
```

### SSL Certificate Issues
```bash
# Renew certificates manually
sudo certbot renew --force-renewal
```

### Out of Memory
```bash
# Check memory usage
free -h

# Restart apps
pm2 restart all

# Consider upgrading Contabo VPS plan
```

---

## Quick Commands Reference

```bash
# Restart apps
pm2 restart all

# View logs
pm2 logs

# Deploy updates
cd /home/deployer/apps/section8 && ./deploy.sh

# Restart Nginx
sudo systemctl restart nginx

# Check SSL expiry
sudo certbot certificates

# Database backup
/home/deployer/backup-db.sh
```

---

## Cost Estimate

- **Contabo VPS**: ~$6-15/month (depending on plan)
- **Domain**: ~$12/year (Namecheap)
- **SSL**: Free (Let's Encrypt)
- **Total**: ~$84-192/year

---

## Next Steps

1. ✅ Setup Contabo VPS
2. ✅ Configure DNS at Namecheap
3. ✅ Deploy application
4. ✅ Install SSL certificates
5. 🔄 Test all functionality
6. 🔄 Setup monitoring
7. 🔄 Configure backups
8. 🔄 Setup CI/CD (optional - GitHub Actions)

---

**Need Help?**
- Contabo Support: https://contabo.com/support
- Namecheap Support: https://www.namecheap.com/support
- Let's Encrypt: https://letsencrypt.org/docs
