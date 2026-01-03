#!/bin/bash

# Deployment script for EC2 server (using host Nginx)
# This script builds the frontend and copies files to Nginx directory

set -e

# Configuration
NGINX_DIR="/var/www/resume-revive"
BACKEND_URL="${VITE_API_BASE_URL:-http://13.62.171.46/api}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Starting frontend deployment...${NC}"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: package.json not found. Please run this script from the resume-revive directory.${NC}"
    exit 1
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    npm install
fi

# Build the frontend
echo -e "${YELLOW}Building frontend with API URL: ${BACKEND_URL}...${NC}"
VITE_API_BASE_URL="${BACKEND_URL}" npm run build

if [ ! -d "dist" ]; then
    echo -e "${RED}Error: Build failed - dist directory not found${NC}"
    exit 1
fi

# Create Nginx directory if it doesn't exist
echo -e "${YELLOW}Setting up Nginx directory...${NC}"
sudo mkdir -p "${NGINX_DIR}"

# Copy built files to Nginx directory
echo -e "${YELLOW}Copying files to ${NGINX_DIR}...${NC}"
sudo cp -r dist/* "${NGINX_DIR}/"
sudo chown -R www-data:www-data "${NGINX_DIR}"

# Test Nginx configuration
echo -e "${YELLOW}Testing Nginx configuration...${NC}"
if sudo nginx -t; then
    echo -e "${GREEN}Nginx configuration is valid${NC}"
    
    # Reload Nginx
    echo -e "${YELLOW}Reloading Nginx...${NC}"
    sudo systemctl reload nginx
    echo -e "${GREEN}✓ Deployment successful!${NC}"
    echo -e "${GREEN}Frontend is now available at http://$(curl -s ifconfig.me || echo 'your-server-ip')${NC}"
else
    echo -e "${RED}✗ Nginx configuration test failed. Please check your configuration.${NC}"
    exit 1
fi
