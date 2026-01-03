# Frontend Deployment Guide

This guide explains how to deploy the resume-revive frontend to EC2 using host Nginx (no Docker Nginx).

## Prerequisites

1. EC2 instance with:
   - Docker installed (for building, optional)
   - Nginx installed and configured
   - Node.js and npm (if building on server)
2. Backend API running (typically on port 3000)
3. GitHub repository with Actions enabled (for CI/CD)

## Quick Start

### Option 1: Build on EC2 Server (Simplest)

```bash
# On EC2 server
cd ~/resume-revive-frontend
git pull  # or clone your repo

# Install dependencies
npm install

# Build with your backend URL
VITE_API_BASE_URL=http://13.62.171.46/api npm run build

# Copy to Nginx directory
sudo mkdir -p /var/www/resume-revive
sudo cp -r dist/* /var/www/resume-revive/
sudo chown -R www-data:www-data /var/www/resume-revive

# Reload Nginx
sudo nginx -t && sudo systemctl reload nginx
```

### Option 2: Using Deployment Script

```bash
# On EC2 server
cd ~/resume-revive-frontend
chmod +x deploy.sh
VITE_API_BASE_URL=http://13.62.171.46/api ./deploy.sh
```

### Option 3: Using Docker for Building (then copy files)

```bash
# Build using Docker
docker build --build-arg VITE_API_BASE_URL=http://13.62.171.46/api -t frontend-build .

# Extract built files
docker create --name temp-build frontend-build
docker cp temp-build:/app/dist ./dist
docker rm temp-build

# Copy to Nginx
sudo cp -r dist/* /var/www/resume-revive/
sudo chown -R www-data:www-data /var/www/resume-revive
sudo nginx -t && sudo systemctl reload nginx
```

## Nginx Configuration

Update your `/etc/nginx/sites-available/default`:

```nginx
server {
    listen 80;
    server_name 13.62.171.46;  # Your domain or IP

    root /var/www/resume-revive;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript application/json;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Proxy API requests to backend
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Serve frontend static files
    location / {
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Don't cache index.html
    location = /index.html {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires "0";
    }
}
```

## Environment Variables

The frontend needs to know the backend API URL at **build time** (Vite requirement):

```bash
VITE_API_BASE_URL=http://13.62.171.46/api npm run build
```

Or set it in a `.env` file:
```
VITE_API_BASE_URL=http://13.62.171.46/api
```

## CI/CD Setup

For GitHub Actions, add this secret:
- **Name:** `VITE_API_BASE_URL`
- **Value:** `http://13.62.171.46/api` (your backend URL)

The workflow will:
1. Build the frontend using Docker
2. Extract the built files
3. Copy them to EC2
4. Deploy to `/var/www/resume-revive`
5. Reload Nginx

## Updating the Frontend

After making changes:

```bash
# Option 1: Build on server
cd ~/resume-revive-frontend
git pull
VITE_API_BASE_URL=http://13.62.171.46/api npm run build
sudo cp -r dist/* /var/www/resume-revive/
sudo systemctl reload nginx

# Option 2: Use deploy script
./deploy.sh

# Option 3: Push to GitHub (if CI/CD is set up)
git push
# CI/CD will automatically deploy
```

## Troubleshooting

### Nginx returns 404
- Check that files are in `/var/www/resume-revive`
- Verify file permissions: `sudo chown -R www-data:www-data /var/www/resume-revive`
- Check Nginx error log: `sudo tail -f /var/log/nginx/error.log`

### Frontend can't connect to backend
- Verify backend is running: `curl http://localhost:3000/health`
- Check CORS settings on backend
- Verify `VITE_API_BASE_URL` was set correctly during build
- Check browser console for errors

### Nginx configuration errors
```bash
# Test configuration
sudo nginx -t

# Check syntax errors
# Fix any issues shown
```

### Permission denied errors
```bash
# Fix ownership
sudo chown -R www-data:www-data /var/www/resume-revive

# Fix permissions
sudo chmod -R 755 /var/www/resume-revive
```

## File Structure

```
/var/www/resume-revive/          # Nginx serves from here
├── index.html
├── assets/
│   ├── index-*.js
│   ├── index-*.css
│   └── ...
└── ...
```

## Notes

- The frontend is built and served as static files (no Node.js runtime needed)
- Nginx handles routing for React Router (client-side routing)
- API calls are proxied to the backend on port 3000
- All traffic goes through port 80 (Nginx)
- Backend runs on port 3000 (internal, proxied by Nginx)
