#!/usr/bin/env bash
set -euo pipefail

# --- Configuration (edit these for your app) ---
REPO_URL="https://github.com/theartiquepvtltd/theartique-store.git"
BRANCH="main"
APP_DIR="/var/www/theartique-store"
SERVICE_NAME="theartique-app"
WEB_PORT="3000"                 # local port your app listens on (e.g., 3000, 8000, 5000)

if ! command -v pm2 >/dev/null 2>&1; then
  echo "Error: PM2 is not installed or not available in PATH for user '$USER'."
  exit 1
fi

echo "==> Ensuring UFW allows HTTP/HTTPS..."
sudo ufw allow 80/tcp >/dev/null
sudo ufw allow 443/tcp >/dev/null

if [ -d "$APP_DIR/.git" ] && pm2 describe "$SERVICE_NAME" >/dev/null 2>&1; then
  echo "==> Stopping PM2 process ${SERVICE_NAME}..."
  pm2 stop "$SERVICE_NAME"
fi

echo "==> Cloning or updating repository..."
if [ ! -d "$APP_DIR/.git" ]; then
  sudo mkdir -p "$(dirname "$APP_DIR")"
  sudo chown -R "$USER:$USER" "$(dirname "$APP_DIR")"
  git clone --branch "$BRANCH" --single-branch "$REPO_URL" "$APP_DIR"
else
  cd "$APP_DIR"
  git fetch origin "$BRANCH"
  git checkout "$BRANCH"
  git pull origin "$BRANCH"
fi

cd "$APP_DIR"

# --- Choose your runtime build & start block ---
# Example A: Node.js / Next.js / React app
if [ -f "package.json" ]; then
  npm ci --include=dev
  npm run db:generate
  if npm run | grep -q " build"; then
    npm run build
  fi
  npm run db:migrate:deploy
fi

# Example B: Python (uncomment if using Python/FastAPI/Flask/Django)
# if [ -f "requirements.txt" ]; then
#   python3 -m venv .venv
#   .venv/bin/pip install --upgrade pip
#   .venv/bin/pip install -r requirements.txt
# fi

if pm2 describe "$SERVICE_NAME" >/dev/null 2>&1; then
  pm2 delete "$SERVICE_NAME"
fi

echo "==> Starting ${SERVICE_NAME} with PM2 on port ${WEB_PORT}..."
PORT="$WEB_PORT" pm2 start npm --name "$SERVICE_NAME" -- start
pm2 save
