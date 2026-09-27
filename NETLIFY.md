# Deploy BuildGPT on Netlify

BuildGPT is a full-stack app (login, database, AI). Netlify needs a **build**, not a drag-and-drop of static files.

## 1. Get a free database

1. Create a project at [neon.tech](https://neon.tech) (free).
2. Copy the connection string (`postgresql://…`).

## 2. Connect the project to Netlify

1. In [Netlify](https://app.netlify.com): **Add new site → Import an existing project → GitHub**.
2. Pick this repo. Build settings are already in `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist/client`
   - Node: `22`

Do not use “Deploy manually / drag a folder” for this app. That path is for finished static sites and will not run the server, login, or AI.

## 3. Site environment variables

After the first site exists, open **Site configuration → Environment variables** and add:

| Name | Value |
|---|---|
| `DATABASE_URL` | Neon connection string |
| `BETTER_AUTH_SECRET` | A long random string (32+ characters) |
| `BETTER_AUTH_URL` | Your site URL, e.g. `https://your-name.netlify.app` |
| `VITE_AUTH_ENABLED` | `true` |
| `GEMINI_API_KEY` | Your Gemini key |

Then **trigger a new deploy** so the variables are baked in.

## 4. Open the site

Sign up with **email + password**. Open Studio → Chat, MVP, Portfolio, or Resume.
