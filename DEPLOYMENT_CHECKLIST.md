# Pre-Deployment Checklist for Section 8 Course Platform

## ✅ Before You Start

### 1. Contabo VPS Setup
- [ ] Contabo VPS purchased and active
- [ ] Root SSH credentials received
- [ ] VPS IP address noted: `_________________`
- [ ] Ubuntu 22.04 LTS installed (or latest LTS)

### 2. Domain Setup (Namecheap)
- [ ] Domain purchased: section8landlordcourse.online
- [ ] Namecheap account access confirmed
- [ ] Ready to add DNS A records

### 3. GitHub Repository
- [ ] Repository cloned locally: https://github.com/nicefacer/section8
- [ ] All changes committed and pushed
- [ ] `.env` file configured locally (for reference)
- [ ] GitHub credentials ready for server

### 4. Required Credentials & Keys

#### Database
- [ ] PostgreSQL password chosen: `_________________`

#### NextAuth
- [ ] NEXTAUTH_SECRET generated (use: `openssl rand -base64 32`)
  - Key: `_________________`

#### AWS S3 (if using)
- [ ] AWS Access Key ID: `_________________`
- [ ] AWS Secret Access Key: `_________________`
- [ ] S3 Bucket name: `_________________`
- [ ] AWS Region: `_________________`

#### Stripe (if using)
- [ ] Stripe Secret Key: `_________________`
- [ ] Stripe Publishable Key: `_________________`
- [ ] Stripe Webhook Secret: `_________________`

#### Other API Keys
- [ ] Any other third-party API keys listed: `_________________`

---

## 📋 Deployment Steps

### Phase 1: Server Preparation (Est. 30 mins)
- [ ] 1.1 Connected to Contabo VPS via SSH
- [ ] 1.2 System updated (`apt update && apt upgrade`)
- [ ] 1.3 Node.js 20.x installed
- [ ] 1.4 Nginx installed
- [ ] 1.5 PostgreSQL installed
- [ ] 1.6 PM2 installed globally
- [ ] 1.7 Certbot installed
- [ ] 1.8 Firewall (UFW) configured
- [ ] 1.9 PostgreSQL database created
- [ ] 1.10 PostgreSQL user created

### Phase 2: Application Setup (Est. 20 mins)
- [ ] 2.1 Deployer user created (optional)
- [ ] 2.2 Repository cloned to `/home/deployer/apps/section8`
- [ ] 2.3 Dependencies installed (`npm install`)
- [ ] 2.4 `.env.production` file created and configured
- [ ] 2.5 Prisma client generated
- [ ] 2.6 Database migrations run
- [ ] 2.7 Database seeded (optional)
- [ ] 2.8 Application built (`npm run build`)
- [ ] 2.9 Test build successful (local port 3000)

### Phase 3: DNS Configuration (Est. 15 mins + propagation)
- [ ] 3.1 Logged into Namecheap
- [ ] 3.2 A record for @ → Contabo IP
- [ ] 3.3 A record for www → Contabo IP
- [ ] 3.4 A record for bido → Contabo IP
- [ ] 3.5 DNS propagation verified (use nslookup)

### Phase 4: Nginx Configuration (Est. 15 mins)
- [ ] 4.1 Course app config created: `/etc/nginx/sites-available/course-app`
- [ ] 4.2 Marketing config created: `/etc/nginx/sites-available/marketing`
- [ ] 4.3 Symlinks created in `/etc/nginx/sites-enabled/`
- [ ] 4.4 Default site removed
- [ ] 4.5 Nginx config tested (`nginx -t`)
- [ ] 4.6 Nginx reloaded

### Phase 5: PM2 Process Management (Est. 10 mins)
- [ ] 5.1 `ecosystem.config.js` created
- [ ] 5.2 PM2 started (`pm2 start ecosystem.config.js`)
- [ ] 5.3 PM2 config saved (`pm2 save`)
- [ ] 5.4 PM2 startup configured
- [ ] 5.5 Applications running (check `pm2 status`)

### Phase 6: SSL Certificate Installation (Est. 10 mins)
- [ ] 6.1 Certbot run for bido.section8landlordcourse.online
- [ ] 6.2 Certbot run for section8landlordcourse.online and www
- [ ] 6.3 Auto-renewal tested (`certbot renew --dry-run`)
- [ ] 6.4 HTTPS redirect working

### Phase 7: Testing (Est. 20 mins)
- [ ] 7.1 Main domain loads: https://section8landlordcourse.online
- [ ] 7.2 Funnel accessible: https://section8landlordcourse.online/funnel
- [ ] 7.3 Course subdomain loads: https://bido.section8landlordcourse.online
- [ ] 7.4 Login page works: https://bido.section8landlordcourse.online/auth/login
- [ ] 7.5 Dashboard accessible (after login)
- [ ] 7.6 Database connections working
- [ ] 7.7 File uploads working (if applicable)
- [ ] 7.8 Email notifications working (if applicable)
- [ ] 7.9 Payment processing working (if applicable)
- [ ] 7.10 All static assets loading correctly

### Phase 8: Security & Backups (Est. 20 mins)
- [ ] 8.1 Unattended upgrades configured
- [ ] 8.2 Fail2ban installed and running
- [ ] 8.3 Root SSH login disabled
- [ ] 8.4 Password authentication disabled
- [ ] 8.5 Database backup script created
- [ ] 8.6 Cron job for daily backups configured
- [ ] 8.7 Test backup manually

### Phase 9: Monitoring Setup (Est. 10 mins)
- [ ] 9.1 PM2 monitoring working (`pm2 monit`)
- [ ] 9.2 Nginx logs accessible
- [ ] 9.3 Application logs accessible (`pm2 logs`)
- [ ] 9.4 Error alerting configured (optional)

### Phase 10: Documentation (Est. 10 mins)
- [ ] 10.1 Server credentials documented (securely)
- [ ] 10.2 Deployment process documented
- [ ] 10.3 Team notified of URLs
- [ ] 10.4 Admin account created and tested

---

## 🧪 Post-Deployment Tests

### Functionality Tests
- [ ] User registration works
- [ ] User login/logout works
- [ ] Password reset works
- [ ] Course content loads
- [ ] Video playback works
- [ ] Quiz/assignment submission works
- [ ] Certificate generation works
- [ ] Payment checkout works
- [ ] Email notifications arrive
- [ ] File download works

### Performance Tests
- [ ] Page load times acceptable (<3 seconds)
- [ ] API response times good (<500ms)
- [ ] Database queries optimized
- [ ] Images loading fast
- [ ] Mobile responsiveness good

### Security Tests
- [ ] HTTPS working on all pages
- [ ] HTTP redirects to HTTPS
- [ ] Course routes blocked on main domain
- [ ] SQL injection protection working
- [ ] XSS protection headers present
- [ ] CORS configured correctly

---

## 🚨 Troubleshooting Common Issues

### Application Won't Start
```bash
# Check PM2 logs
pm2 logs course-app

# Common issues:
# - Database connection string incorrect
# - Missing environment variables
# - Port already in use
# - Build failed
```

### Database Connection Failed
```bash
# Test PostgreSQL
psql -U section8user -d section8_db -h localhost

# Check if service is running
sudo systemctl status postgresql
```

### DNS Not Resolving
```bash
# Check DNS propagation
nslookup bido.section8landlordcourse.online
dig section8landlordcourse.online

# Wait 5-30 minutes for propagation
```

### SSL Certificate Issues
```bash
# Check certificate status
sudo certbot certificates

# Renew manually
sudo certbot renew --force-renewal
```

### 502 Bad Gateway
```bash
# Check if app is running
pm2 status

# Check Nginx config
sudo nginx -t

# Check Nginx logs
sudo tail -f /var/log/nginx/error.log
```

---

## 📝 Important URLs

After deployment, save these URLs:

**Public URLs:**
- Marketing Site: https://section8landlordcourse.online
- Funnel: https://section8landlordcourse.online/funnel
- Course App: https://bido.section8landlordcourse.online
- Login: https://bido.section8landlordcourse.online/auth/login

**Admin URLs:**
- Admin Panel: https://bido.section8landlordcourse.online/admin
- Database Admin (if installed): `_________________`

**Server Access:**
- SSH: `ssh deployer@YOUR_CONTABO_IP`
- Contabo Panel: https://my.contabo.com

---

## 🎯 Success Criteria

Deployment is successful when:
- ✅ All URLs are accessible via HTTPS
- ✅ User can register and login
- ✅ Course content is viewable
- ✅ Marketing site is separate from course app
- ✅ Database is working and backed up
- ✅ PM2 processes are running
- ✅ SSL certificates are valid
- ✅ No errors in logs

---

## 📞 Support Resources

- **Contabo Support**: https://contabo.com/support
- **Namecheap DNS Help**: https://www.namecheap.com/support/knowledgebase/category/10195/domain-name-system-dns/
- **Let's Encrypt Docs**: https://letsencrypt.org/docs/
- **Next.js Deployment**: https://nextjs.org/docs/deployment
- **PM2 Documentation**: https://pm2.keymetrics.io/docs/usage/quick-start/
- **Nginx Documentation**: https://nginx.org/en/docs/

---

## 🔄 Next Steps After Deployment

1. **Monitor Performance**
   - Set up monitoring tools (optional: Grafana, Prometheus)
   - Monitor PM2 dashboard regularly

2. **Setup CI/CD** (Optional but recommended)
   - GitHub Actions for automated deployments
   - Automated testing before deployment

3. **Optimize Performance**
   - Enable Redis caching (optional)
   - Configure CDN for static assets (optional)
   - Database query optimization

4. **Marketing**
   - Google Analytics setup
   - Facebook Pixel (if using ads)
   - SEO optimization

5. **Legal**
   - Privacy policy updated
   - Terms of service updated
   - GDPR compliance (if applicable)

---

**Estimated Total Time**: 2.5 - 3.5 hours (excluding DNS propagation)

**Difficulty Level**: Intermediate

**Prerequisites**: Basic Linux/terminal knowledge, understanding of web servers
