# --- Build Stage ---
FROM node:20-alpine AS build

WORKDIR /app

# 1. Copy package files for caching
COPY package.json package-lock.json ./
RUN npm ci

# 2. Copy ONLY the files that actually exist in your project
COPY index.html vite.config.js eslint.config.js ./
COPY src/ ./src/
COPY public/ ./public/

# 3. Clear VITE_API_URL to force relative /api paths for Nginx
ENV VITE_API_URL=""
RUN npm run build

# --- Production Stage ---
FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]