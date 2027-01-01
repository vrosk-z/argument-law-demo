# argument-law-demo

Multipage SSR website for a fictional law practice. Published under MIT. All names, phone numbers, addresses, prices, tax IDs, and reviews are synthetic placeholders.

Live demo: [argument.vrosk.duckdns.org](https://argument.vrosk.duckdns.org/#blue) with i18n `en/ru`, three color themes (blue default, orange, green), dark and light modes, and shareable `/#orange`, `/#blue`, `/#green` links.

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

Screenshots use the default blue theme; `docs/media/` also includes orange and green variants for both languages and polarities.

## Features

- Service catalog, practice-area pricing tables, lawyer profiles, reviews, and FAQ accordions
- Consultation and support forms with client and server validation (Zod)
- Registration, login, and client account area backed by SQLite sessions and Argon2id password hashing (`Bun.password`)
- i18n `en/ru` JSON locales with automated key parity tests, light/dark modes, and three color themes (`orange`, `blue` default, `green`); shareable `/#orange`, `/#blue`, `/#green` links
- Sharp `0px` corners across cards, buttons, inputs, tags, and map blocks; header language and theme controls are temporarily hidden (`display: none` with `gap: 0`)

## Stack and layout

Stack: Bun (`bun:sqlite`, `Bun.password`), Hono JSX SSR, Zod, plain CSS, progressive-enhancement JS, Podman/Docker.

- `src/index.tsx`: routes, middleware, auth, form handlers
- `src/db.ts`, `src/auth.ts`: SQLite schema and sessions
- `src/data/site.ts`: synthetic contact placeholders and demo config
- `src/locales/{en,ru}/`: translated JSON strings
- `src/views/`: layout, shared components, page templates
- `public/`: CSS, client script, local fonts, images
- `tests/`: HTTP, i18n parity, auth, and security tests

## Configuration

| Variable   | Default            | Purpose                                              |
| ---------- | ------------------ | ---------------------------------------------------- |
| `PORT`     | `3000`             | HTTP listen port                                     |
| `HOST`     | `127.0.0.1`        | Bind address                                         |
| `DATA_DIR` | `data`             | Directory for SQLite files                           |
| `DB_PATH`  | `$DATA_DIR/app.db` | Explicit SQLite file path                            |
| `NODE_ENV` | unset              | Set to `production` to mark session cookies `Secure` |

The schema is created automatically on first start.

## Run

### Local development

```bash
bun install
bun run dev
```

### Docker or Podman

```bash
docker compose up -d --build
```

Uses `docker.io/oven/bun:1-alpine`, binds `127.0.0.1:4176` to container port `3000`, runs read-only as the unprivileged `bun` user with dropped capabilities, and persists SQLite data in the `argument-data` volume. Override the host port with `ARGUMENT_PORT=8081 docker compose up -d --build`.

Terminate TLS in Caddy or Nginx in front of `127.0.0.1:4176`. With `NODE_ENV=production`, session cookies are `Secure` and require HTTPS outside `localhost`.

## Checks

```bash
bun run typecheck
bun run fmt:check
bun test
```

## Limitations

- All business data, reviews, contacts, and legal copy are synthetic placeholders.
- Not intended as production legal software without real compliance, email delivery, and backup setup.

## Links and license

Profile: [github.com/vrosk-z](https://github.com/vrosk-z) | Portfolio: [vrosk-z.github.io](https://vrosk-z.github.io/) | License: [MIT](LICENSE).
