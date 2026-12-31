# Server admin API

Use this API from the Docker host or a trusted backend to manage your own collaboration server. The editor uses a project token. It never needs an admin key.

## Access and credentials

The supplied Caddy and Nginx configurations block `/realtime/admin/*` on public routes, even with a valid key. SSH into the Docker host, change to the kit directory and run the examples there. Adjust port 1234 if you changed `PORT`. Keep the server bound to loopback.

```sh
base=http://127.0.0.1:1234/realtime
admin=$(sed -n 's/^COLLAB_ADMIN_KEY=//p' .env)
metrics=$(sed -n 's/^COLLAB_METRICS_KEY=//p' .env)
```

These commands assume the generated unquoted hex keys. Send secrets in the `Authorization: Bearer` header. Keep them out of URLs, frontend bundles, shared logs and screenshots. Missing or incorrect keys return HTTP 403. Metrics use a separate key.

| Method and path relative to `$base` | Required key | Success |
| --- | --- | --- |
| `GET /health` | Public | 200 with readiness and voice state |
| `POST /admin/projects` | Admin | 201 with project ID and token |
| `GET /admin/projects` | Admin | 200 with project list |
| `DELETE /admin/projects/:projectId/token` | Admin | 204 with empty body |
| `GET /admin/license` | Admin | 200 with license and admission state |
| `GET /admin/voice` | Admin | 200 with effective voice availability |
| `PATCH /admin/voice` | Admin | 200 with updated voice state |
| `GET /admin/metrics` | Metrics | 200 with Prometheus text |

## Create a project

Use the origin of the editor website, including the scheme and any nonstandard port. Supply at least one origin without a path or trailing slash. The optional `room` limits the token to that exact document ID. Omit it for access to all rooms of the project.

```sh
curl -fsS "$base/admin/projects" \
  -H "Authorization: Bearer $admin" \
  -H 'Content-Type: application/json' \
  -d '{"origins":["https://company.com"],"room":"home"}'
```

Example HTTP 201 response with illustrative values

```json
{"projectId":"f9b9be12-c019-472b-a91a-9c052480bed7","token":"<project-token>"}
```

Store both values securely. Give the token only to users allowed to edit that scope. A token issued for `home` must be used with `room="home"`. Invalid origins or an empty room return 400.

## List and revoke

```sh
curl -fsS "$base/admin/projects" -H "Authorization: Bearer $admin"
```

```json
{
  "projects": [
    {
      "projectId": "f9b9be12-c019-472b-a91a-9c052480bed7",
      "origins": ["https://company.com"],
      "room": "home",
      "revokedAt": null
    }
  ]
}
```

The list includes revoked projects. It omits tokens and hashes. The room field appears only for scoped projects.

**Revocation disconnects editors in that project.** Save open documents first. Replace the example ID with the project ID you want to revoke.

```sh
project_id=f9b9be12-c019-472b-a91a-9c052480bed7
curl -i -X DELETE "$base/admin/projects/$project_id/token" \
  -H "Authorization: Bearer $admin"
```

The response is 204 even for a repeated or unknown ID. List projects again and check the UTC timestamp in `revokedAt`. For a replacement, create a new project and distribute its token. The new project has a separate room namespace.

## Check the subscription

```sh
curl -fsS "$base/admin/license" -H "Authorization: Bearer $admin"
```

Without a key the response is `{"mode":"free","admission":"free"}`. When available, `lastChecked` and `expiresAt` are Unix timestamps in milliseconds. A perpetual grant has a null expiration.

| Field | Meaning |
| --- | --- |
| `mode` | `free`, `pro`, `expired`, `revoked`, `bound` to another installation, `duplicate` active process or `unavailable` without usable verification |
| `admission` | `free` or `pro` accepts connections within plan limits. `draining` preserves current sessions until everyone leaves. `unavailable` pauses new connections until verification succeeds. |

A successful health check alone does not confirm Pro access. This endpoint is read-only. Email [hello@qubix-editor.dev](mailto:hello@qubix-editor.dev) to renew or transfer your Pro subscription.

## Check or change voice

```sh
curl -fsS "$base/admin/voice" -H "Authorization: Bearer $admin"
curl -i -X PATCH "$base/admin/voice" \
  -H "Authorization: Bearer $admin" \
  -H 'Content-Type: application/json' -d '{"enabled":true}'
```

Expect `{"enabled":true}` when Pro and LiveKit are available. Sending `{"enabled":false}` disables voice and closes current calls. Use a JSON boolean. Invalid values return 400. A 409 means another update is in progress or Pro or LiveKit is unavailable. If cleanup returns 503, check LiveKit connectivity and repeat the disable request.

## Read metrics and health

```sh
curl -fsS "$base/admin/metrics" -H "Authorization: Bearer $metrics"
curl -i "$base/health"
unset admin metrics
```

Scrape metrics from a trusted process with the metrics key. The public health response includes `ok` and `voice`. Use the `X-Qubix-Version` and `X-Qubix-Commit` headers to check the running build.
