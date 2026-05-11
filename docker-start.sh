#!/bin/bash
set -e

echo "========================================"
echo "Starting Return Management System"
echo "========================================"

echo ""
echo "1. Starting PostgreSQL..."
docker-entrypoint.sh postgres &

echo "Waiting for PostgreSQL to be ready..."
timeout=60
until pg_isready -h 127.0.0.1 -p 5432 -U postgres >/dev/null 2>&1; do
    timeout=$((timeout - 1))
    if [ $timeout -le 0 ]; then
        echo "PostgreSQL did not start within 60 seconds"
        exit 1
    fi
    sleep 1
done
echo "PostgreSQL is ready!"

cd /app

echo ""
echo "2. Running database migrations..."
npm run migration:run:dist

echo ""
echo "3. Running seed data..."
npm run seed:dist

echo ""
echo "4. Starting NestJS application..."
echo "========================================"
exec npm run start:prod
