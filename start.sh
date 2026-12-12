#!/bin/bash

# Exit immediately if a command exits with a non-zero status
set -e

echo "Starting Event Ticket Booking System..."

# 1. Setup Root Environment File
if [ ! -f .env ]; then
    echo "📄 Creating root .env from .env.example..."
    cp .env.example .env
else
    echo "Root .env already exists."
fi

# 2. Setup Backend Environment File
if [ ! -f backend/.env ]; then
    echo "Creating backend/.env from backend/.env.example..."
    cp backend/.env.example backend/.env
else
    echo "backend/.env already exists."
fi

# 3. Setup Frontend Environment File
if [ ! -f frontend/.env ]; then
    echo "Creating frontend/.env from frontend/.env.example..."
    cp frontend/.env.example frontend/.env
else
    echo "frontend/.env already exists."
fi

# 4. Build and Start Docker Containers
echo "🐳 Building and starting Docker containers..."
docker compose up --build -d

echo ""
echo "Application started successfully!"
echo "🌐 Frontend: http://localhost:8080"
echo "⚙️  Backend API: http://localhost:8000/docs"
echo ""
echo "Default Admin Credentials:"
echo "  Email: admin@gmail.com"
echo "  Password: admin123"