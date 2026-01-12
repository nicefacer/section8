#!/bin/bash

echo "🚀 Starting deployment for Section 8 Course Platform..."

# Navigate to project directory
cd /home/deployer/apps/section8

# Pull latest changes from GitHub
echo "📥 Pulling latest changes from GitHub..."
git pull origin main

# Navigate to Next.js app directory
cd section8landlord/nextjs_space

# Install/update dependencies
echo "📦 Installing dependencies..."
npm install

# Run database migrations
echo "🗄️  Running database migrations..."
npx prisma migrate deploy

# Generate Prisma Client
echo "⚙️  Generating Prisma Client..."
npx prisma generate

# Build the Next.js application
echo "🔨 Building Next.js application..."
npm run build

# Restart PM2 processes
echo "🔄 Restarting applications..."
pm2 restart all

# Show status
echo "✅ Deployment complete!"
echo ""
echo "📊 Application Status:"
pm2 status

echo ""
echo "📝 View logs with: pm2 logs"
echo "🔍 Monitor apps with: pm2 monit"
