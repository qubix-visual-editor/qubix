# Self-host Qubix Server

Run the collaboration service alongside your existing React app. Docker Compose starts the server. Your app still renders the editor, controls who can edit and saves the document. Live rooms are held in memory.

**Free** gives two people one shared room across the installation, without voice. **Pro** adds configurable room and participant limits and optional LiveKit voice. You can try Free on one machine without a domain or license key.

To request a Pro key or ask about plans, email [hello@qubix-editor.dev](mailto:hello@qubix-editor.dev).

[Configuration and deployment](./configuration.md) · [Admin API](./admin-api.md) · [React client](https://docs.qubix-editor.dev/api/realtime-client.html)

## 1. Get the server kit

The [public Docker image](https://github.com/orgs/qubix-visual-editor/packages/container/package/qubix-server) contains the ready-to-run server. The [release ZIP](https://github.com/qubix-visual-editor/qubix/releases) contains the Compose files, settings and proxy examples. You can install without a GitHub account, a repository checkout or a local build.

Choose where to run Docker Compose v2 with Linux AMD64 or ARM64 containers.

- **On your computer**, open a terminal with Docker running. Docker Desktop and OrbStack both work. You can test with a local editor without setting up a proxy.
- **On a VPS**, connect with SSH (for example, `ssh deploy@your-server`). Run steps 1–4 in that session. Your existing frontend can stay where it is. In step 3, choose how browsers will reach the server.

Already extracted the ZIP? Start at step 2. Otherwise, run this in an empty directory with curl, unzip and OpenSSL installed. The example uses [v1.0.0](https://github.com/qubix-visual-editor/qubix/releases/tag/server-v1.0.0). For another release, change `version` to its number without the leading `v`.

```sh
(
  version=1.0.0
  base="https://github.com/qubix-visual-editor/qubix/releases/download/server-v$version"
  curl -fsSLO "$base/qubix-server-$version.zip" || exit 1
  curl -fsSLO "$base/SHA256SUMS" || exit 1
  if command -v sha256sum >/dev/null; then
    sha256sum -c SHA256SUMS
  else
    shasum -a 256 -c SHA256SUMS
  fi || exit 1
  unzip "qubix-server-$version.zip" -d qubix-server
) && cd qubix-server
```

## 2. Start the server on the Docker host

[compose.yaml](https://github.com/qubix-visual-editor/qubix/blob/main/apps/self-hosted/compose.yaml) reads `QUBIX_VERSION` from `.env`. For version 1.0.0, Compose downloads `ghcr.io/qubix-visual-editor/qubix-server:1.0.0` automatically. To download just the image, run `docker pull ghcr.io/qubix-visual-editor/qubix-server:1.0.0`. Skip this command when using Compose.

Run these commands on the Docker host. The first block creates a private `.env` with separate admin and metrics keys. It preserves the release version. Skip that block if you already have a configured `.env`.

```sh
(
  set -eu
  umask 077
  set -C
  admin=$(openssl rand -hex 32)
  metrics=$(openssl rand -hex 32)
  sed -e "s/^COLLAB_ADMIN_KEY=$/COLLAB_ADMIN_KEY=$admin/" \
      -e "s/^COLLAB_METRICS_KEY=$/COLLAB_METRICS_KEY=$metrics/" \
      .env.example > .env
)
docker compose config --images
docker compose up -d --wait
curl -i http://127.0.0.1:1234/realtime/health
```

The first Compose command prints the image name. The second starts the service. The health URL checks the API on the Docker host. Open your own editor in the browser in step 5.

Expect HTTP 200, an `X-Qubix-Version` header and `{"ok":true,"voice":false}`. For startup errors run `docker compose ps` and `docker compose logs --tail 100 realtime`.

## 3. Choose the editor address

The **origin** is the address in the browser where the editor runs. The **endpoint** is where the browser sends collaboration requests. A browser on another computer cannot use your server’s loopback address.

| Where the editor runs | Origin to authorize | Client endpoint |
| --- | --- | --- |
| Local sandbox on the Docker host | `http://localhost:5174` | `http://127.0.0.1:1234/realtime` |
| [Nginx on your existing site](./configuration.md#existing-site-with-nginx) | `https://company.com` | `/qubix/realtime` |
| [Caddy on a separate hostname](./configuration.md#bundled-caddy) | `https://company.com` | `https://collab.company.com/realtime` |

**Local test** — Use the first row and continue to step 4. Replace `http://localhost:5174` if your editor runs on a different origin.

### Proxy files included in the ZIP

On a VPS, keep port 1234 bound to `127.0.0.1` and choose one proxy. The ZIP includes both configurations next to `compose.yaml`. Both block remote access to the admin API.

- **Nginx** — Include [`nginx.conf.example`](https://github.com/qubix-visual-editor/qubix/blob/main/apps/self-hosted/nginx.conf.example) inside your existing HTTPS `server` block to serve `/qubix/realtime`.
- **Caddy** — Use [`Caddyfile`](https://github.com/qubix-visual-editor/qubix/blob/main/apps/self-hosted/Caddyfile) with [`compose.caddy.yaml`](https://github.com/qubix-visual-editor/qubix/blob/main/apps/self-hosted/compose.caddy.yaml) to serve `/realtime` on a separate hostname.

From your computer, check the public endpoint with `/health` appended, for example `https://company.com/qubix/realtime/health`. Expect HTTP 200. Run the next step on the VPS.

## 4. Issue a project token

On the Docker host, run the following from the kit directory. Replace the sandbox origin with the editor’s exact scheme, hostname and port. Omit the path and trailing slash.

```sh
admin=$(sed -n 's/^COLLAB_ADMIN_KEY=//p' .env)
curl -fsS http://127.0.0.1:1234/realtime/admin/projects \
  -H "Authorization: Bearer $admin" \
  -H 'Content-Type: application/json' \
  -d '{"origins":["http://localhost:5174"]}'
unset admin
```

Save the returned `projectId` for revocation. Give only the returned `token` to authorized editors. It appears once. Never send admin, metrics, LiveKit or license keys to the browser.

## 5. Connect two editors

**Try the sandbox** in the [Qubix repository](https://github.com/qubix-visual-editor/qubix). Set `VITE_COLLAB_ENDPOINT=http://127.0.0.1:1234/realtime` in `apps/sandbox/.env.local`. Run `yarn install --frozen-lockfile` and `yarn sandbox` from the repository root with Node.js 22.13+ and Yarn Classic.

**Use your React app** with the [realtime client package](https://docs.qubix-editor.dev/api/realtime-client.html#add-the-package). The client is a private Yarn workspace included in the repository. External apps need access to it separately. The Docker kit contains the server only.

For an existing site using the Nginx example, pass the same-origin path to your existing editor. Use a stable document ID so teammates meet in the same room.

```tsx
import { Collaboration } from "@qubix-editor/realtime-client";

<qubix.Editor
  collaboration={(api) => (
    <Collaboration api={api} room={page.id} endpoint="/qubix/realtime" />
  )}
/>
```

Open the same document in two tabs, enter the same project token and select **Join** in both. Type in one tab and confirm the other updates. Save through your app before stopping the server.

## If you cannot join

| Symptom | Check |
| --- | --- |
| Health works on the VPS only | Test the public endpoint with `/health` appended. Verify DNS, HTTPS and the proxy path. |
| Session returns 403 | Check the project token and browser origin, including the port. `localhost` and `127.0.0.1` are different origins. |
| Session returns 402 or 429 | Check [license status](./admin-api.md) or close a room to free capacity. |
| HTTP works but editing stays offline | Forward WebSocket upgrades on the same endpoint. An HTTPS page needs HTTPS and WSS. |
| Admin returns 403 | Run the command on the Docker host using loopback and the correct key. The public proxy blocks admin calls even with a valid key. |
