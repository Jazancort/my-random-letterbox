#!/bin/bash
set -e

echo "=== Build frontend ==="
cd frontend
npm ci
npm run build
cd ..

echo "=== Frontend buildado em frontend/dist ==="
