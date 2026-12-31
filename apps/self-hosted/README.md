# Self-host Qubix Server

Run the collaboration service alongside your existing React app. Docker Compose starts the server. Your app still renders the editor, controls who can edit and saves the document. Live rooms are held in memory.

**Free** gives two people one shared room across the installation, without voice. **Pro** adds configurable room and participant limits and optional LiveKit voice. You can try Free on one machine without a domain or license key.

[Configuration and deployment](./configuration.md) · [Admin API](./admin-api.md) · [React client](https://docs.qubix-editor.dev/api/realtime-client.html)

## 1. Get the server kit

Use a Linux AMD64 or ARM64 host, or Docker Desktop or OrbStack running Linux containers. You need Docker Compose v2, OpenSSL, curl and unzip.

On the [releases page](https://github.com/qubix-visual-editor/qubix/releases), find **Qubix Server** with a tag like `server-vX.Y.Z`. Download `qubix-server-X.Y.Z.zip` and `SHA256SUMS` from that release into an empty directory. The source code archives are for the editor. If there is no server release yet, the public Docker image is not available yet.

From that directory, verify the ZIP before extracting it. On macOS use `shasum -a 256 -c SHA256SUMS` in place of `sha256sum -c SHA256SUMS`.

```sh
sha256sum -c SHA256SUMS && unzip 'qubix-server-*.zip' -d qubix-server
cd qubix-server
```

Already inside the extracted kit? Start at step 2.

## 2. Start on localhost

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
docker compose up -d --wait
curl -i http://127.0.0.1:1234/realtime/health
```

Expect HTTP 200, an `X-Qubix-Version` header and `{"ok":true,"voice":false}`. For startup errors run `docker compose ps` and `docker compose logs --tail 100 realtime`.

## 3. Choose the editor address

The **origin** is the address in the browser where the editor runs. The **endpoint** is where the browser sends collaboration requests. A browser on another computer cannot use your server’s loopback address.

| Where the editor runs | Origin to authorize | Client endpoint |
| --- | --- | --- |
| Local sandbox on the Docker host | `http://localhost:5174` | `http://127.0.0.1:1234/realtime` |
| Existing site with Nginx | `https://company.com` | `/qubix/realtime` |
| Existing site with a separate Caddy hostname | `https://company.com` | `https://collab.company.com/realtime` |

For a remote installation, [configure the proxy](./configuration.md) before connecting. Leave port 1234 on loopback. The supplied proxies keep admin requests local.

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
