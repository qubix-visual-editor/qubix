# Server configuration

Edit `.env` in the extracted kit directory on the Docker host. Run `docker compose up -d --wait` to apply changes. A plain restart keeps the old container environment. Exported shell variables override values in `.env`. Keep the same Compose project directory across upgrades.

## Environment variables

The supplied Compose files read the following settings from `.env`. Use positive integers for all numeric limits. Room and connection limits apply to each server process.

| Variable | Default or example | Purpose |
| --- | --- | --- |
| `QUBIX_VERSION` | Release version | Image tag without the leading v. The repository template uses latest. Pin a version for deployments. |
| `BIND_ADDRESS` | `127.0.0.1` | Host address for the raw server port. Keep it on loopback behind a proxy. |
| `PORT` | `1234` | Host port. Update local API calls and Nginx upstreams if changed. The container listens on 1234. |
| `COLLAB_ADMIN_KEY` | Required | Secret for managing projects, voice and license status. |
| `COLLAB_METRICS_KEY` | Required | Separate secret for Prometheus. Generate each secret with `openssl rand -hex 32`. |
| `QUBIX_LICENSE_KEY` | Empty | Free when empty. Request a Pro key at [hello@qubix-editor.dev](mailto:hello@qubix-editor.dev) and set it here. |
| `LOG_LEVEL` | `info` | Use `error` for errors only or `debug` temporarily for troubleshooting. |
| `MAX_ROOMS_PER_TOKEN` | `5` | Pro limits concurrent rooms per project. Rotating the project token does not reset the count. Free ignores this setting and allows one room across the installation. |
| `MAX_PARTICIPANTS_PER_ROOM` | `5` | Editor seats per room, including the host. Pro uses the configured value. Free allows at most two seats. |
| `WS_MAX_CONNECTIONS` | `500` | Maximum concurrent WebSocket connections across all projects, including pending upgrades. |
| `WS_TRUSTED_PROXY` | Empty | IP or hostname of the proxy trusted to supply the last client IP in `X-Forwarded-For`. Leave empty for direct connections. The Caddy overlay sets this to `caddy`. |
| `PROXY_BIND` | `127.0.0.1` | Address on which Caddy publishes ports 80 and 443. |
| `REALTIME_SITE` | `http://localhost` | Caddy site for the editor API and WebSocket. |
| `VOICE_SITE` | Unset | Optional second voice hostname. Omit it for a single hostname. |
| `LIVEKIT_URL` | `ws://localhost` | Browser-visible signaling URL for Pro voice. Use WSS with HTTPS. |
| `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | Empty | Separate random values required by the voice overlay. Generate each with `openssl rand -hex 32`. |

### Additional server settings

The supplied Compose files do not forward the following WebSocket settings from `.env`. To override a default, add the setting under `services.realtime.environment` in a Compose override file.

| Variable | Default | Purpose |
| --- | --- | --- |
| `WS_MAX_CONNECTIONS_PER_IP` | `30` | Maximum concurrent connections from one client IP. |
| `WS_NEW_PER_IP_PER_MINUTE` | `60` | Maximum new connections from one IP in any 60-second window, including reconnects. |
| `WS_AUTH_TIMEOUT_MS` | `5000` | Milliseconds allowed for a connection to authenticate before the server closes it. |
| `WS_AUTH_QUEUE_BYTES` | `65536` | Maximum total bytes queued per connection while authentication is pending. |
| `WS_AUTH_QUEUE_MESSAGES` | `10` | Maximum messages in the same queue. Both limits apply. |
| `WS_MAX_DEMO_CONNECTIONS` | `50` | Maximum concurrent authenticated demo connections within the overall connection limit. |
| `WS_DEMO_PROJECT_ID` | Empty | Project ID subject to the demo limit. By default, the server matches the project scoped to `website` and `https://qubix-editor.dev`. |

The Pro voice overlay sets `LIVEKIT_API_URL=http://livekit:7880` for server-to-server calls inside Docker. Set `LIVEKIT_URL` in `.env` to the address browsers can reach.

## Choose one proxy

### Existing site with Nginx

For an editor on `https://company.com`, keep your frontend running. Copy the supplied `nginx.conf.example` to a separate file such as `/etc/nginx/snippets/qubix.conf`. Include it inside the existing HTTPS server block. The example assumes Nginx runs on the Docker host. The optional voice section requires the Nginx auth request module. Omit both voice locations when voice is disabled.

```nginx
include /etc/nginx/snippets/qubix.conf;
```

```sh
sudo nginx -t && sudo nginx -s reload
curl -i https://company.com/qubix/realtime/health
curl -i https://company.com/qubix/realtime/admin/projects
```

Expect 200 for health and 403 for admin. Use `/qubix/realtime` in React. The proxy removes only `/qubix` and forwards the WebSocket upgrade. Keep the public route list narrow. Do not publish a second catch-all route to port 1234.

### Bundled Caddy

Use this if ports 80 and 443 are available. Set these values in `.env` on Linux or macOS. For a public hostname point DNS at the server and allow inbound TCP 80 and 443.

```dotenv
COMPOSE_FILE=compose.yaml:compose.caddy.yaml
BIND_ADDRESS=127.0.0.1
PROXY_BIND=0.0.0.0
REALTIME_SITE=collab.company.com
```

Run `docker compose up -d --wait`. Check `https://collab.company.com/realtime/health` and use `https://collab.company.com/realtime` as the endpoint. Keep the defaults for a localhost test. On Windows use a semicolon between Compose filenames.

### No domain

For one machine, use the base Compose file with loopback. For a trusted private network, bind Caddy to the LAN address, for example `PROXY_BIND=192.168.1.20` and `REALTIME_SITE=http://192.168.1.20`. Connect to `http://192.168.1.20/realtime`. Restrict access with the network firewall. Plain HTTP exposes project tokens in transit. Use trusted TLS for sensitive data, HTTPS editors and microphone access outside localhost.

Changing `BIND_ADDRESS` to a LAN or public address exposes port 1234 directly, including the authenticated admin routes. Keep it on loopback when using either proxy.

## Pro and voice

Set `QUBIX_LICENSE_KEY`, apply the environment and check license status through the local Admin API. Pro requires HTTPS access at startup for first activation. The server sends the key, installation UUID, process UUID and operation to `realtime.qubix-editor.dev/licensing/v1` on startup and every 55 to 65 minutes. It also tries to release the lease on shutdown. Document content is not included in these checks.

A signed approval survives restarts for up to 72 hours after the last successful check, capped by subscription expiry. After that offline window, new connections wait for verification. Expiry or confirmed revocation blocks new joins while existing sessions finish. Free applies when the last editor leaves. Renewals apply at the next successful check.

Use one running instance per key. A crash can leave a lease active for three hours after the last successful check. Email [hello@qubix-editor.dev](mailto:hello@qubix-editor.dev) to transfer the license. Keep the original data volume during updates.

For voice with Caddy, enter the LiveKit key and secret and set the following values.

```dotenv
COMPOSE_FILE=compose.yaml:compose.caddy.yaml:compose.voice.yaml
LIVEKIT_URL=wss://collab.company.com
```

For separate voice DNS, add `VOICE_SITE=voice.company.com` and use `LIVEKIT_URL=wss://voice.company.com`. With the Nginx example use `COMPOSE_FILE=compose.yaml:compose.voice.yaml` and `LIVEKIT_URL=wss://company.com/qubix`.

Allow TCP 7881 and UDP 7882 for media. Keep LiveKit ports 7880 and 7883 private. Test from another network and adjust `livekit.yaml` for NAT or private routing. Check `/realtime/health` for `voice: true` and test a call between two editors.

## Backups and upgrades

1. Save open documents in your app. Rooms live in memory. Stop the stack with `docker compose stop`.
2. Back up the entire `realtime_data` volume, `.env`, configuration and Caddy volumes privately. The server volume contains project token hashes, settings, the installation ID and the signed license cache. Preserve ownership by UID 1000. Avoid `docker compose down -v` on an installation you want to keep.
3. Extract the new kit separately. Review template changes, replace the configuration files and set `QUBIX_VERSION` in the existing `.env`. Keep the original directory and project name.
4. Run `docker compose pull` and `docker compose up -d --wait`. Verify version headers, health, license and editor access. To roll back, stop the stack and restore the old configuration, image version and matching volume backup before starting.
