# Build-only Dockerfile for Vite React frontend
# This builds the frontend; files are served by host Nginx, not Docker

FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
# VITE_API_BASE_URL will be provided at build time or use default
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

RUN npm run build

# The dist folder contains the built files
# Copy them to /dist for extraction
# Usage: docker build --build-arg VITE_API_BASE_URL=http://your-api/api -t frontend-build .
#        docker create --name temp-build frontend-build
#        docker cp temp-build:/app/dist ./dist
#        docker rm temp-build

