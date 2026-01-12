# Push to GitHub - Step by Step Guide

## Step 1: Initialize Git Repository (Run these commands)

Open PowerShell in your project directory and run:

```powershell
# Navigate to your project
cd c:\Users\onech\Desktop\Section8

# Initialize Git repository
git init

# Add the remote repository
git remote add origin https://github.com/nicefacer/section8.git

# Check remote is added
git remote -v
```

## Step 2: Prepare Files for Commit

```powershell
# Add all files
git add .

# Check what will be committed
git status
```

## Step 3: Commit Changes

```powershell
# Commit with a message
git commit -m "Add Contabo deployment configuration and setup files"
```

## Step 4: Push to GitHub

```powershell
# Push to main branch
git push -u origin main

# If that fails, try:
git push -u origin master

# Or if the branch doesn't exist yet:
git branch -M main
git push -u origin main
```

---

## Troubleshooting

### If you get authentication errors:

**Option 1: Using GitHub Personal Access Token (Recommended)**

1. Go to GitHub: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Give it a name: "Section8 Deployment"
4. Select scopes: `repo` (all)
5. Generate token and COPY IT (you won't see it again!)
6. When pushing, use token as password:
   - Username: `nicefacer`
   - Password: `YOUR_PERSONAL_ACCESS_TOKEN`

**Option 2: Using SSH (More secure)**

```powershell
# Generate SSH key
ssh-keygen -t ed25519 -C "your_email@example.com"

# Press Enter for default location
# Add a passphrase (optional)

# Copy public key
Get-Content ~/.ssh/id_ed25519.pub | Set-Clipboard

# Go to GitHub → Settings → SSH and GPG keys → New SSH key
# Paste the key

# Update remote to use SSH
git remote set-url origin git@github.com:nicefacer/section8.git

# Push
git push -u origin main
```

### If branch name conflicts:

```powershell
# Check current branch
git branch

# Rename to main if needed
git branch -M main

# Push
git push -u origin main
```

### If repository is not empty on GitHub:

```powershell
# Pull first, then push
git pull origin main --allow-unrelated-histories
git push -u origin main
```

---

## What Gets Pushed

These deployment files will be pushed:
- ✅ `CONTABO_DEPLOYMENT_GUIDE.md` - Complete deployment documentation
- ✅ `DEPLOYMENT_CHECKLIST.md` - Step-by-step checklist
- ✅ `QUICK_START_DEPLOYMENT.md` - Quick start guide
- ✅ `ecosystem.config.js` - PM2 configuration
- ✅ `deploy.sh` - Deployment automation script
- ✅ `nginx-course-app.conf` - Nginx config for course subdomain
- ✅ `nginx-marketing.conf` - Nginx config for marketing site
- ✅ `.gitignore` - Git ignore file

**Note**: `.env` files are NOT pushed (they're in .gitignore for security)

---

## After Successful Push

1. Visit your repo: https://github.com/nicefacer/section8
2. Verify all files are there
3. You're ready to deploy to Contabo!
4. Follow the [QUICK_START_DEPLOYMENT.md](QUICK_START_DEPLOYMENT.md) guide

---

## Quick Reference

```powershell
# Check status
git status

# Add files
git add .

# Commit
git commit -m "Your message"

# Push
git push

# Pull latest changes
git pull

# View commit history
git log --oneline
```
