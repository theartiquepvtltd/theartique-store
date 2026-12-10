#!/usr/bin/env bash
set -euo pipefail

# --- Configuration (edit these for your app) ---
REPO_URL="https://github.com/theartiquepvtltd/theartique-store.git"
BRANCH="main"
APP_DIR="/var/www/theartique-store"
SERVICE_NAME="theartique-app"   # systemd service name (optional if running a custom start cmd)
WEB_PORT="3000"                 # local port your app listens on (e.g., 3000, 8000, 5000)

echo "==> Ensuring UFW allows HTTP/HTTPS..."
sudo ufw allow 80/tcp >/dev/null
sudo ufw allow 443/tcp >/dev/null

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

# --- Restart service or start directly ---
if systemctl list-unit-files | grep -q "^${SERVICE_NAME}\.service"; then
  echo "==> Restarting systemd service ${SERVICE_NAME}..."
  sudo systemctl restart "$SERVICE_NAME"
  sudo systemctl status "$SERVICE_NAME" --no-pager -l
else
  echo "==> No systemd unit '${SERVICE_NAME}.service' found yet."
  echo "    Test your start command here (for example: PORT=$WEB_PORT npm start)"
fi