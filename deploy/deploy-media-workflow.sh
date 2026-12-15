#!/bin/bash
# Deploy Media Workflow backend on Hetzner at port 3214
#
# Nondestructive: old dist moved to backup. Existing .env is preserved
# in place and copied into the backup; it is never rewritten.
set -e

DEPLOY_DIR=/var/www/media-workflow
mkdir -p "$DEPLOY_DIR"
cd "$DEPLOY_DIR"

BK=/tmp/media-workflow-backup-$(date +%Y%m%d-%H%M%S)
mkdir -p "$BK"
# Move the old tree out (restored manually or by the ERR trap).
for f in dist node_modules package.json frontend; do
  [ -e "$f" ] && mv "$f" "$BK/" 2>/dev/null || true
done
# Copy .env into the backup but LEAVE IT IN PLACE. Never rewrite it:
# it holds DATABASE_URL and every live credential for this app.
if [ -f .env ]; then
  cp .env "$BK/.env"
fi

# On any failure after the old tree is moved out, restore it so the
# live pm2 process keeps its previous files on the next restart.
restore_from_backup() {
  echo "DEPLOY FAILED - restoring previous tree from $BK" >&2
  for f in dist node_modules package.json frontend; do
    [ -e "$BK/$f" ] && mv "$BK/$f" . 2>/dev/null || true
  done
  exit 1
}
trap restore_from_backup ERR

# Stage the shipped tarball (deploy-all.sh convention: packagers write
# deploy-<app>.tar.gz, server scripts untar /tmp/deploy-<app>.tar.gz).
rm -r -f /tmp/media-workflow-dist
mkdir -p /tmp/media-workflow-dist
tar xzf /tmp/deploy-media-workflow.tar.gz -C /tmp/media-workflow-dist

# Copy the built backend
cp -r /tmp/media-workflow-dist/dist .
cp /tmp/media-workflow-dist/package.json .
# Copy the built Vite frontend. express.static serves ../../frontend/dist
# (relative to dist/src/index.js), so a missing tree = a blank page.
# Hard-fail here rather than deploy a backend that serves no UI.
mkdir -p frontend/dist
cp -r /tmp/media-workflow-dist/frontend/dist/. frontend/dist/
npm install --production --legacy-peer-deps 2>&1 | tail -3

# Do NOT rewrite .env. The live file already carries DATABASE_URL
# (Postgres), DEEPSEEK_*, PORT, NODE_ENV. Rewriting it would drop keys
# and can replace a real DATABASE_URL with a bogus path. Only create a
# minimal file on a fresh install; DATABASE_URL must be set manually.
if [ ! -f .env ]; then
  cat > .env << "ENVEOF"
PORT=3214
NODE_ENV=production
ENVEOF
  echo "WARN: no .env present. Wrote PORT/NODE_ENV only." >&2
  echo "WARN: DATABASE_URL and API keys must be added manually before traffic." >&2
fi

mkdir -p prisma

# Deployment succeeded - disarm the restore trap.
trap - ERR

pm2 delete media-workflow 2>/dev/null || true
PORT=3214 pm2 start dist/src/index.js --name media-workflow --cwd "$DEPLOY_DIR"
pm2 save

echo "Media Workflow deployed at port 3214 (old build in $BK)"
pm2 list | grep media

