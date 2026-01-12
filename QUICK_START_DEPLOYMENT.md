# Quick Start - Deploy Section 8 to Contabo

## 🎯 Your Setup

**Main Domain**: section8landlordcourse.online (Marketing)  
**Course Subdomain**: bido.section8landlordcourse.online (Course App)  
**Repository**: https://github.com/nicefacer/section8  
**Hosting**: Contabo VPS  
**Domain Provider**: Namecheap

---

## 🚀 Quick Deployment (Copy-Paste Commands)

### Step 1: Push Your Code to GitHub

```bash
# From your local project directory
cd c:\Users\onech\Desktop\Section8

# Add all changes
git add .

# Commit changes
git commit -m "Add Contabo deployment configuration"

# Push to GitHub
git push origin main
```

### Step 2: Configure DNS at Namecheap (Do this FIRST!)

1. Login to Namecheap: https://www.namecheap.com/myaccount/login/
2. Go to Domain List → section8landlordcourse.online → Manage
3. Click "Advanced DNS"
4. Add these A Records (replace YOUR_CONTABO_IP with actual IP):

| Type | Host | Value | TTL |
|------|------|-------|-----|
| A Record | @ | YOUR_CONTABO_IP | Automatic |
| A Record | www | YOUR_CONTABO_IP | Automatic |
| A Record | bido | YOUR_CONTABO_IP | Automatic |

**Wait 5-30 minutes for DNS to propagate**

### Step 3: Initial Server Setup (One-Time)

SSH into your Contabo server and run these commands:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs

# Install dependencies
sudo apt install -y git nginx postgresql postgresql-contrib certbot python3-certbot-nginx

# Install PM2
sudo npm install -g pm2

# Setup PostgreSQL
sudo -u postgres psql << EOF
CREATE DATABASE section8_db;
CREATE USER section8user WITH ENCRYPTED PASSWORD 'CHANGE_THIS_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE section8_db TO section8user;
\q
EOF

# Setup firewall
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable
```

### Step 4: Deploy Application

```bash
# Create app directory
mkdir -p ~/apps
cd ~/apps

# Clone repository
git clone https://github.com/nicefacer/section8.git
cd section8/section8landlord/nextjs_space

# Install dependencies
npm install

# Create production environment file
cp .env .env.production

# IMPORTANT: Edit .env.production with your values
nano .env.production
```

**In `.env.production`, set these values:**
```env
DATABASE_URL="postgresql://section8user:YOUR_PASSWORD@localhost:5432/section8_db?schema=public"
NEXTAUTH_URL=https://bido.section8landlordcourse.online
NEXTAUTH_SECRET=$(openssl rand -base64 32)
NODE_ENV=production

# Add your other environment variables (AWS, Stripe, etc.)
```

**Continue deployment:**
```bash
# Generate Prisma Client & run migrations
npx prisma generate
npx prisma migrate deploy

# Build application
npm run build

# Copy PM2 config
cp ~/apps/section8/section8landlord/nextjs_space/ecosystem.config.js .

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Follow the command it outputs
```

### Step 5: Configure Nginx

```bash
# Create course app config
sudo nano /etc/nginx/sites-available/course-app
```

**Paste this** (from [nginx-course-app.conf](nginx-course-app.conf)):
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
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 50M;
}
```

**Create marketing config:**
```bash
sudo nano /etc/nginx/sites-available/marketing
```

**Paste this** (from [nginx-marketing.conf](nginx-marketing.conf)):
```nginx
server {
    listen 80;
    server_name section8landlordcourse.online www.section8landlordcourse.online;

    location /funnel {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location = / {
        return 301 /funnel;
    }

    location / {
        return 404;
    }
}
```

**Enable sites:**
```bash
# Enable configs
sudo ln -s /etc/nginx/sites-available/course-app /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/marketing /etc/nginx/sites-enabled/

# Remove default
sudo rm /etc/nginx/sites-enabled/default

# Test and reload
sudo nginx -t
sudo systemctl reload nginx
```

### Step 6: Install SSL Certificates

```bash
# Install SSL for course subdomain
sudo certbot --nginx -d bido.section8landlordcourse.online

# Install SSL for main domain
sudo certbot --nginx -d section8landlordcourse.online -d www.section8landlordcourse.online

# Test auto-renewal
sudo certbot renew --dry-run
```

### Step 7: Test Everything

Visit these URLs:
- ✅ https://section8landlordcourse.online (should redirect to /funnel)
- ✅ https://bido.section8landlordcourse.online (course app)
- ✅ https://bido.section8landlordcourse.online/auth/login (login page)

---

## 🔄 Future Deployments (After Initial Setup)

When you make changes to your code:

```bash
# On your local machine
git add .
git commit -m "Your changes"
git push origin main

# On Contabo server
cd ~/apps/section8
./deploy.sh
```

---

## 📊 Useful Commands

```bash
# Check application status
pm2 status

# View logs
pm2 logs

# Restart application
pm2 restart all

# Check Nginx status
sudo systemctl status nginx

# View Nginx logs
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx

# Check database
psql -U section8user -d section8_db
```

---

## 🆘 Common Issues

**502 Bad Gateway**
```bash
pm2 status  # Check if app is running
pm2 restart all  # Restart if needed
```

**Can't connect to database**
```bash
# Test connection
psql -U section8user -d section8_db -h localhost

# Check PostgreSQL is running
sudo systemctl status postgresql
```

**SSL certificate errors**
```bash
sudo certbot renew --force-renewal
```

---

## 📁 Files Created

- ✅ [CONTABO_DEPLOYMENT_GUIDE.md](CONTABO_DEPLOYMENT_GUIDE.md) - Full detailed guide
- ✅ [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) - Step-by-step checklist
- ✅ [ecosystem.config.js](section8landlord/nextjs_space/ecosystem.config.js) - PM2 configuration
- ✅ [deploy.sh](deploy.sh) - Deployment script
- ✅ [nginx-course-app.conf](nginx-course-app.conf) - Nginx config for course subdomain
- ✅ [nginx-marketing.conf](nginx-marketing.conf) - Nginx config for marketing domain

---

## 💡 Pro Tips

1. **Security**: Change database password immediately
2. **Backups**: Setup daily database backups (see full guide)
3. **Monitoring**: Use `pm2 monit` to monitor resources
4. **Updates**: Run `sudo apt update && sudo apt upgrade` weekly
5. **Logs**: Check logs regularly with `pm2 logs`

---

**Need detailed instructions?** See [CONTABO_DEPLOYMENT_GUIDE.md](CONTABO_DEPLOYMENT_GUIDE.md)

**Want a checklist?** Use [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)
