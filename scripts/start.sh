#!/bin/sh

set -e

echo "========================================"
echo "Starting Return Management System"
echo "========================================"

echo ""
echo "1. Running database migrations..."
echo "----------------------------------------"
node ./dist/scripts/run-migrations.js

echo ""
echo "2. Running seed data..."
echo "----------------------------------------"
node ./dist/seeds/seed.js

echo ""
echo "3. Starting the application..."
echo "----------------------------------------"
npm run start:prod
