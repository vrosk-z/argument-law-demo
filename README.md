# Argument Law Demo

Multipage SSR website for a fictional law practice. Built earlier with AI assistance and published under the MIT License. All names, phone numbers, addresses, prices, tax IDs, and reviews are synthetic placeholders.

Live demo: [law.xook.duckdns.org](https://law.xook.duckdns.org) (RU/EN via `?lang=ru` or `?lang=en`, dark/light via `?theme=dark` or `?theme=light`).

<table>
<tr>
<td width="50%" valign="top"><img src="docs/media/home-en-dark.png" alt="Home page in English (dark theme)"><br><sub>EN · Dark</sub></td>
<td width="50%" valign="top"><img src="docs/media/home-en-light.png" alt="Home page in English (light theme)"><br><sub>EN · Light</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/media/home-ru-dark.png" alt="Home page in Russian (dark theme)"><br><sub>RU · Dark</sub></td>
<td width="50%" valign="top"><img src="docs/media/home-ru-light.png" alt="Home page in Russian (light theme)"><br><sub>RU · Light</sub></td>
</tr>
</table>

![FAQ page with project overview card (EN, dark theme)](docs/media/faq-dark.png)

## What is included

- Service catalog, practice-area pricing tables, lawyer profiles, reviews, and exclusive FAQ accordions
- Consultation and support forms with client and server validation (Zod)
- Registration, login, and client account area backed by SQLite and Argon2id sessions
- Full RU and EN JSON localization with automated key parity checks
- Borderless tonal Warm Atelier UI (`Golos Text`, `PT Serif`, local `.woff2` fonts)

## Stack

- Bun (`bun:sqlite` and `Bun.password` Argon2id)
- Hono JSX server-side rendering
- Zod validation
- Plain CSS and minimal progressive-enhancement JavaScript

## Environment

| Variable   | Default            | Purpose                                              |
| ---------- | ------------------ | ---------------------------------------------------- |
| `PORT`     | `3000`             | HTTP listen port                                     |
| `HOST`     | `127.0.0.1`        | Bind address                                         |
| `DATA_DIR` | `data`             | Directory for SQLite files                           |
| `DB_PATH`  | `$DATA_DIR/app.db` | Explicit SQLite file path                            |
| `NODE_ENV` | unset              | Set to `production` to mark session cookies `Secure` |

The database schema is created automatically on first start.

## Run with Docker or Podman

```bash
git clone https://github.com/vrosk-z/argument-law-demo.git
cd argument-law-demo
docker compose up -d --build
```

The Dockerfile uses fully-qualified `docker.io/oven/bun:1-alpine` so it builds cleanly in both Docker and Podman. By default Compose binds `127.0.0.1:4176` to container port `3000`, runs as the unprivileged `bun` user with a read-only root filesystem, drops all Linux capabilities, and keeps SQLite data in the `argument-data` volume. Override the port with `ARGUMENT_PORT=8081 docker compose up -d --build`.

Terminate TLS in Caddy or Nginx in front of `127.0.0.1:4176`. Because `NODE_ENV=production` marks session cookies `Secure`, login sessions require HTTPS outside `localhost`.

Update base image and dependencies:

```bash
docker compose build --pull && docker compose up -d
```

Reset the database volume:

```bash
docker compose down -v && docker compose up -d
```

## Run on Debian (without Docker)

```bash
sudo apt-get update && sudo apt-get install -y curl unzip ca-certificates
sudo useradd --system --home /opt/argument-law-demo --shell /usr/sbin/nologin argument
curl -fsSL https://bun.sh/install | sudo BUN_INSTALL=/usr/local bash
sudo mkdir -p /opt/argument-law-demo /var/lib/argument-law-demo
sudo chown argument:argument /opt/argument-law-demo /var/lib/argument-law-demo
sudo -u argument git clone https://github.com/vrosk-z/argument-law-demo.git /opt/argument-law-demo
cd /opt/argument-law-demo
sudo -u argument bun install --frozen-lockfile --production
```

Create `/etc/systemd/system/argument-law-demo.service`:

```ini
[Unit]
Description=Argument Law Demo
After=network.target

[Service]
Type=simple
User=argument
Group=argument
WorkingDirectory=/opt/argument-law-demo
Environment=NODE_ENV=production
Environment=HOST=127.0.0.1
Environment=PORT=4176
Environment=DATA_DIR=/var/lib/argument-law-demo
ExecStart=/usr/local/bin/bun src/index.tsx
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ReadWritePaths=/var/lib/argument-law-demo

[Install]
WantedBy=multi-user.target
```

Enable and verify:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now argument-law-demo
curl -fsS http://127.0.0.1:4176/ >/dev/null
```

Proxy `127.0.0.1:4176` through Caddy or Nginx with HTTPS.

## Local development and checks

```bash
bun install
bun run dev
bun run typecheck
bun run fmt:check
bun test
```

Latest verified run: `53 pass, 0 fail` (295 assertions).

## Layout

- `src/index.tsx`: routes, middleware, auth, form handlers
- `src/db.ts`, `src/auth.ts`: SQLite schema and Argon2id sessions
- `src/data/site.ts`: synthetic contact placeholders and demo config
- `src/locales/{en,ru}/`: translated JSON content and UI strings
- `src/views/`: layout, shared components, page templates
- `public/`: CSS, progressive-enhancement script, local fonts, images
- `tests/`: HTTP, i18n parity, auth, and security tests

## Author and contacts

Contacts and other projects are listed on the [GitHub profile](https://github.com/vrosk-z) and [portfolio](https://vrosk-z.github.io/). Licensed under [MIT](LICENSE).
