# Deploying Frontend with Host Nginx

Since you already have Nginx running on your EC2 server, you can use it to serve the frontend instead of using Docker's Nginx. This is the recommended production setup.

## Option 1: Use Host Nginx (Recommended)

### Step 1: Build Frontend and Extract Files

**On your local machine or in CI/CD:**

```bash
# Build the frontend
npm run build

# Or using Docker to build
docker build --build-arg VITE_API_BASE_URL=http://13.62.171.46/api -t resume-revive-frontend:build -f Dockerfile.export .
docker create --name temp-container resume-revive-frontend:build
docker cp temp-container:/dist ./dist
docker rm temp-container
```

### Step 2: Copy Files to EC2

```bash
# From your local machine
scp -r dist/* ubuntu@13.62.171.46:/var/www/resume-revive/
```

**Or on EC2, build directly:**

```bash
# On EC2 server
cd ~/resume-revive-frontend
git pull  # or copy files
npm install
VITE_API_BASE_URL=http://13.62.171.46/api npm run build
sudo mkdir -p /var/www/resume-revive
sudo cp -r dist/* /var/www/resume-revive/
sudo chown -R www-data:www-data /var/www/resume-revive
```

### Step 3: Update Nginx Configuration

**On your EC2 server:**

```bash
sudo nano /etc/nginx/sites-available/default
```

**Replace with this configuration:**

```nginx
server {
    listen 80;
    server_name 13.62.171.46;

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

### Step 4: Test and Reload Nginx

```bash
# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

### Step 5: Update Frontend Build URL

When building the frontend, set:
```bash
VITE_API_BASE_URL=http://13.62.171.46/api
```

Since everything goes through port 80, the frontend should use `/api` (relative) or the full URL.

## Option 2: Proxy to Docker Container

If you prefer to keep the Docker Nginx setup, update your host Nginx to proxy to it:

```nginx
server {
    listen 80;
    server_name 13.62.171.46;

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

    # Proxy everything else to frontend Docker container
    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Then:
- Frontend Docker container runs on port 8080 (internal)
- Backend runs on port 3000 (internal)
- Nginx on port 80 routes traffic

**Update VITE_API_BASE_URL to:**
```bash
VITE_API_BASE_URL=http://13.62.171.46/api
```

## Recommendation

**Use Option 1** - it's simpler and more efficient:
- Single Nginx instance
- No need for Docker Nginx
- Direct file serving (faster)
- Easier to manage

## CI/CD Update for Option 1

You'll need to modify your CI/CD to:
1. Build the frontend
2. Copy files to EC2 (via SCP or rsync)
3. Reload Nginx

Or use a deployment script that builds on EC2 and copies to /var/www/resume-revive.

