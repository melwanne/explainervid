#!/usr/bin/env bash
# One-command setup for Explainer Studio on macOS / Linux.
# Usage: bash setup.sh

set -euo pipefail

echo "=== Explainer Studio One-Command Setup (macOS / Linux) ==="

check_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "[MISSING] $2 ($1) is not installed. Please install it and re-run bash setup.sh."
    exit 1
  else
    echo "[OK] $2 found."
  fi
}

check_cmd node "Node.js 18+"
check_cmd python3 "Python 3"
check_cmd ffmpeg "FFmpeg"

echo ""
echo "[1/3] Installing Node.js packages (npm install)..."
npm install

echo ""
echo "[2/3] Installing Playwright Chromium..."
npx playwright-core install chromium

echo ""
echo "[3/3] Installing Python neural TTS (edge-tts)..."
python3 -m pip install --upgrade edge-tts

if [ ! -f ".env" ]; then
  echo "GEMINI_API_KEY=" > .env
  echo "[INFO] Created starter .env file — add your GEMINI_API_KEY if running the Studio Web UI locally."
fi

echo ""
echo "=== Setup Complete! ==="
echo "Start the Studio Web UI anytime with: npm run studio"
