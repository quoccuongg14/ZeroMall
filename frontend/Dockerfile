FROM node:22-slim AS builder

WORKDIR /app

# Copy root monorepo package configuration files
COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/

RUN npm config set fetch-retries 10 && \
    npm config set fetch-retry-mintimeout 20000 && \
    npm config set fetch-retry-maxtimeout 600000 && \
    npm config set fetch-timeout 600000 && \
    npm config set prefer-offline true
RUN npm ci -w frontend --prefer-offline || npm ci -w frontend

# Copy frontend source code
COPY frontend ./frontend/

# Đón nhận các biến build-time từ docker-compose để Vite có thể nhúng vào bundle
ARG VITE_API_URL
ARG VITE_TRYON_SERVICE_URL
ARG VITE_GOONG_API_KEY
ARG VITE_CLOUDINARY_CLOUD_NAME
ARG VITE_CLOUDINARY_API_KEY
ARG VITE_CLOUDINARY_UPLOAD_PRESET
ARG VITE_GHN_TOKEN
ARG VITE_GHN_SHOP_ID

# Thiết lập chúng làm biến môi trường cho Vite build
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_TRYON_SERVICE_URL=$VITE_TRYON_SERVICE_URL
ENV VITE_GOONG_API_KEY=$VITE_GOONG_API_KEY
ENV VITE_CLOUDINARY_CLOUD_NAME=$VITE_CLOUDINARY_CLOUD_NAME
ENV VITE_CLOUDINARY_API_KEY=$VITE_CLOUDINARY_API_KEY
ENV VITE_CLOUDINARY_UPLOAD_PRESET=$VITE_CLOUDINARY_UPLOAD_PRESET
ENV VITE_GHN_TOKEN=$VITE_GHN_TOKEN
ENV VITE_GHN_SHOP_ID=$VITE_GHN_SHOP_ID

WORKDIR /app/frontend
RUN npm run build

# Stage 2: Serve using Nginx
FROM nginx:alpine

# Copy custom Nginx configuration
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled frontend assets from builder stage
COPY --from=builder /app/frontend/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
