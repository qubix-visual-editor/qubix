# Deploy

One VPS runs three hosts behind Caddy:

| Host | App | Path on VPS |
| --- | --- | --- |
| `https://qubix-editor.dev` | `apps/website` | `/opt/qubix/www` |
| `https://docs.qubix-editor.dev` | `apps/docs` | `/opt/qubix/docs` |
| `https://realtime.qubix-editor.dev` | `realtime-server` | Docker container |

`www.qubix-editor.dev` redirects to `https://qubix-editor.dev`. Sandbox and MCP stay local.

Each repository runs its own CI workflow. Pull requests run checks only. A push to `main` or a manual run on `main` deploys the checked commit after all checks pass. An active deployment finishes before the next run on the same branch starts.

- [qubix](https://github.com/qubix-visual-editor/qubix) transfers the checked website and docs build as a single workflow artifact, then publishes both directories with rsync. Changes to Compose or Caddy still require a separate VPS update.
- [realtime-server](https://github.com/qubix-visual-editor/realtime-server) publishes the Docker image to GHCR, updates the realtime service and retries the health check for up to one minute.

Node in CI and in the realtime image is **22.13.0**.

## Restarts

PM2 is not used. Each Compose service has `restart: unless-stopped`. If a process dies, Docker starts the container again. If the VPS reboots, systemd starts Docker and Docker starts the containers.

## One-time VPS setup

DNS already points `@`, `www`, `docs` and `realtime` at the VPS.

1. Copy this folder to the server as `/opt/qubix` (`bootstrap.sh`, `docker-compose.yml`, `Caddyfile`, `.env.example`).
2. Run bootstrap as root, passing the CI public key:

```bash
sudo bash /opt/qubix/bootstrap.sh /root/qubix-gh-actions.pub
```

3. Verify that bootstrap generated `/opt/qubix/.env` with a nonempty `COLLAB_ADMIN_KEY`. Keep the existing key when repeating setup.
4. Open ports 22, 80 and 443 in the guest firewall and in the Aéza panel.
5. After the first realtime image is in GHCR:

```bash
cd /opt/qubix
docker compose pull
docker compose up -d
```

Caddy issues Let's Encrypt certificates after 80/443 are reachable.

## GitHub secrets

Set the same Actions secrets in both repositories:

| Secret | Purpose |
| --- | --- |
| `VPS_HOST` | VPS IP |
| `VPS_USER` | `deploy` |
| `VPS_SSH_KEY` | CI private key |
| `VPS_SSH_PORT` | Optional; default `22`. Allow a custom port before enabling UFW |

`COLLAB_ADMIN_KEY` stays only in `/opt/qubix/.env`. The personal SSH key stays on the admin machine and is not stored in GitHub.

## Recovery

If a container died: `docker compose -f /opt/qubix/docker-compose.yml ps`.

If the VPS was recreated: install Docker, restore `/opt/qubix`, restore the SQLite volume, `docker compose up -d`, then re-run both GitHub deploys.

Realtime rooms live in process memory and disappear on restart. Project tokens live in the SQLite volume and need a backup.

## Public collaboration demo

With the realtime-server submodule and workspace dependencies installed, run
`yarn workspace website dev:demo` for a disposable local project on http://127.0.0.1:5175.
Restarting the preview issues a new token.

For production, deploy the room restriction on the server first. Issue a dedicated
project via the admin API with `{"origins":["https://qubix-editor.dev"],"room":"website"}`.
Verify that the project list reports the room restriction and other room names
return 403 **before** publishing the token. Set the website repository variable
`VITE_DEMO_TOKEN` to the public project token and rebuild the website. Leaving
the variable empty hides the copy button. Never put the admin key in Vite variables.

## WebSocket admission limits

For an existing VPS, set `WS_TRUSTED_PROXY=caddy` in `/opt/qubix/.env` before
deploying the server or install the updated Compose file. Otherwise the server
counts all visitors against the proxy IP. Keep port 1234 private. After editing
the environment, recreate the realtime container to load it.

The default demo quota covers projects scoped exclusively to the website origin
and room. Set `WS_DEMO_PROJECT_ID` to an explicit project ID to override this.
See the realtime-server README for the full list of limits.
