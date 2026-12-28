#!/usr/bin/env bash
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run as root" >&2
  exit 1
fi

PUBKEY_FILE="${1:-}"
if [[ -z "${PUBKEY_FILE}" || ! -f "${PUBKEY_FILE}" ]]; then
  echo "Usage: $0 /path/to/ci.pub" >&2
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl gnupg ufw rsync

if ! command -v docker >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  . /etc/os-release
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
fi

systemctl enable --now docker

if ! id deploy >/dev/null 2>&1; then
  useradd -m -s /bin/bash deploy
fi
usermod -aG docker deploy

install -d -o deploy -g deploy /opt/qubix /opt/qubix/www /opt/qubix/docs
if [[ ! -f /opt/qubix/www/index.html ]]; then
  printf '%s\n' '<!doctype html><title>Qubix</title><p>Website is deploying.</p>' > /opt/qubix/www/index.html
  chown deploy:deploy /opt/qubix/www/index.html
fi
if [[ ! -f /opt/qubix/docs/index.html ]]; then
  printf '%s\n' '<!doctype html><title>Qubix Docs</title><p>Docs are deploying.</p>' > /opt/qubix/docs/index.html
  chown deploy:deploy /opt/qubix/docs/index.html
fi

install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
AUTH_KEYS=/home/deploy/.ssh/authorized_keys
touch "${AUTH_KEYS}"
PUBKEY="$(cat "${PUBKEY_FILE}")"
grep -qxF "${PUBKEY}" "${AUTH_KEYS}" || printf '%s\n' "${PUBKEY}" >> "${AUTH_KEYS}"
chown deploy:deploy "${AUTH_KEYS}"
chmod 600 "${AUTH_KEYS}"

if [[ -f /opt/qubix/.env.example && ! -f /opt/qubix/.env ]]; then
  umask 077
  ADMIN_KEY="$(openssl rand -hex 32)"
  printf 'COLLAB_ADMIN_KEY=%s\n' "${ADMIN_KEY}" > /opt/qubix/.env
  chown deploy:deploy /opt/qubix/.env
  chmod 600 /opt/qubix/.env
fi

ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

SSHD_DROPIN=/etc/ssh/sshd_config.d/00-qubix.conf
cat > "${SSHD_DROPIN}" <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
EOF
systemctl reload ssh || systemctl reload sshd

echo "Bootstrap complete. Check: ssh deploy@ this host, then docker compose -f /opt/qubix/docker-compose.yml up -d"
