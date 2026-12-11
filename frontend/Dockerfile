# --- Build Stage ---
FROM node:20-alpine AS build

WORKDIR /app

# 1. Copy ONLY the package files first (this caches the npm install layer)
COPY package.json package-lock.json ./

# 2. Install dependencies (fails safely if lockfile is out of sync)
RUN npm ci

# 3. Copy ONLY the necessary build files and source code
COPY index.html vite.config.js tailwind.config.js postcss.config.js ./
COPY src/ ./src/
COPY public/ ./public/

# 4. Build the React app
RUN npm run build

# --- Production Stage ---
FROM nginx:alpine

# Clear default nginx html
RUN rm -rf /usr/share/nginx/html/*

# Copy the built files from the build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy the custom Nginx config (ensure this file exists in the frontend folder)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]