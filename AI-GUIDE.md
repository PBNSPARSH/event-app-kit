# AI-GUIDE: instructions for an AI assistant installing or changing this app

You are helping a person who may not write code. Work in small steps, explain each in one plain sentence, and ask before anything that uses their accounts, costs money or cannot be undone.

## Rules (always)

1. **No secret in the code, the page or the chat.** PINs, API keys and tokens live only in Cloudflare (Settings › Variables and Secrets, type *Secret*) or are typed by the person into a Cloudflare / provider form. Never ask the person to paste one into the chat. If they paste one anyway, tell them to change it after setup.
2. **Member mobile numbers stay on the server** (D1 table `mobiles`, kit doc `people`). Never write them into the repository, a page, a log you show, or a file shared with non-core groups.
3. **WhatsApp: official API only** (Meta WhatsApp Cloud API or an official Business Solution Provider). No unofficial gateways, no WhatsApp Web automation.
4. **Never delete a registration or a payment automatically.** Ask first, and prefer hiding/marking.
5. **Test locally first** (see "Local test"). Never put fake registrations on the live site. The name `TEST FAMILY` is the app's built-in test entry.
6. Do not log in to the app or upload with the person's team PIN on their behalf. They do the wizard themselves.
7. Pictures of members' families are not committed to the repository.

## What the app is

- One **Cloudflare Worker** with static assets. Code in `app/`:
  - `server/core.js` settings, `⟦placeholders⟧`, dates, time zone, colours, brand pictures
  - `server/app.js` the event app (registration, team, buses, stage, photos, WhatsApp, timer jobs)
  - `server/setup.js` the setup wizard API (`/api/kit/...`)
  - `public/` pages: `index.html` (member + team app), `setup.html` (wizard), `screen.html` (stage screen), `v.html`, `c.html`, fonts and libraries in `public/a/`, default pictures in `public/a/brand/`
  - `build.py` joins the server files into `dist/_worker.js` and copies `public/` to `dist/`
  - `wrangler.toml` the Cloudflare settings (ids are not secrets)
- Storage: **D1** database (binding `DB`, tables are created by the app on first use), **KV** (binding `REGQ`, a safety queue for registrations), **R2** optional (binding `VIDS`, family videos).
- A cron trigger runs every minute (WhatsApp queue, reminders, daily jobs).
- Settings from the wizard are stored in D1 `docs` with `col = 'kit'`: `event` (all settings), `roster` (chapter → member names), `people` (designations, roles, mobiles: server only), `leaders` (built from people).
- Words in pages and messages are written as placeholders like `⟦EV⟧` (event name), `⟦ORG⟧`, `⟦VENUE⟧`, `⟦D:2026-12-26:W d M Y⟧` (a date that moves with the event date), `⟦DI:2026-12-26T21:00:00⟧` (an ISO time that moves). The code was written for a base day of 2026-12-26; every date is shifted by (event date − base day). Do not "fix" these base dates.

## Installing (do these in order)

Check what the person already has: a GitHub account, a Cloudflare account, Python 3 and Node.js 20+ on the machine you run on.

1. **Repository.** Make a new private GitHub repository from the `app/` folder (offer to create it; the person may need to approve). Commit and push.
2. **Cloudflare login.** Run `npx wrangler login` (the person signs in in the browser) or, in a cloud session, ask them to create an API token (My Profile › API Tokens › "Edit Cloudflare Workers" template plus D1 Edit) and give it through the secure credential form of your tool, never the chat.
3. **Create storage:**
   ```bash
   npx wrangler d1 create event-app-db
   ```
   ```bash
   npx wrangler kv namespace create REGQ
   ```
   (optional, only for family videos; R2 must be enabled once in the dashboard)
   ```bash
   npx wrangler r2 bucket create event-app-videos
   ```
   Put the printed ids in `wrangler.toml` (`database_id`, KV `id`). Remove the `[[r2_buckets]]` block if not used. Change `name` if they want another web address. Commit.
4. **Build and deploy:**
   ```bash
   python3 build.py
   ```
   ```bash
   npx wrangler deploy
   ```
   Or connect the repository in the dashboard (Workers & Pages › Create › Import a repository) with build command `python3 build.py` and deploy command `npx wrangler deploy`, so every push deploys.
5. **Team PIN.** Ask the person to add the secret themselves: dashboard › Workers & Pages › the worker › Settings › Variables and Secrets › Add › Secret, name `TEAM_PIN`, a PIN of 6+ digits. Or run `npx wrangler secret put TEAM_PIN` and let *them* type the value into the terminal prompt. Optional: `LEADER_PIN` (a second PIN for chapter leaders only).
6. **Open the site** (`https://<name>.<account>.workers.dev`). It redirects to `/setup`. The person does the 10 wizard steps (`docs/3-Setup-Wizard.md`). You may explain each step; do not do it for them.
7. **WhatsApp** (optional, later): see below and `docs/4-WhatsApp.md`.
8. Tell the person the timer is running (Cloudflare › the worker › Settings › Triggers shows the cron) and point them to the manuals.

## Local test

```bash
cd app && python3 build.py
```
Make a `.dev.vars` file (git-ignored) with a throwaway `TEAM_PIN=...`, set dummy ids in a copy of `wrangler.toml`, then:
```bash
npx wrangler dev --local --test-scheduled
```
Open `http://localhost:8787`, do the wizard with made-up names, register a family on the home page, log in as a desk user (`/?team`), check the family in. Playwright is a good way to drive this.

## Adding a WhatsApp provider (when the person uses another one)

Supported now: Meta Cloud API (`WA_META_TOKEN`, `WA_PHONE_ID`), AiSensy (`AISENSY_KEY`), Onbbits (`ONBBITS_TOKEN`). The rest is done by you:

1. Ask for the provider's name and the link to its official API docs. Confirm it is an official WhatsApp Business Solution Provider.
2. In `server/app.js`, read how the existing senders work: search for `aisSend` / `onbSend` / `metaSend` (each takes a template object `{ name, params, img|vid, who }` and a 10-digit mobile, adds `CFG.cc`, and returns `{ ok, info }`), and `waOn` / `waSend`, which pick the sender.
3. Add `xyzSend(env, to, t, origin)` with the same shape; the API key comes only from `env.XYZ_KEY` (a Cloudflare secret). Map our template names (the `WA_TPL` list) to the provider's template/campaign names with an optional `XYZ_MAP` variable.
4. Add it to `waOn` and the sender choice, to `kitState().env` in `server/setup.js` (name only: `xyz: !!env.XYZ_KEY`) and to the `PROV` list in `public/setup.html`.
5. Ask the person to add the secret in Cloudflare, then send **one** test to their own number (Media › WhatsApp › Send me a test). If sending is on hold, they resume it.
6. Update `docs/4-WhatsApp.md`.

## Other common changes

- **Another local language** than Gujarati: local-language lines are in the message builders in `server/app.js` (search `_L⟧` and Gujarati script) and in `index.html`. Translate those strings; keep placeholders.
- **New designation or role**: designations are edited in the wizard (step 6). App roles are in `ROLES` (server) with labels in `ROLE_L`; adding a role means adding its views (`v`) and write rights (`w`).
- **Colours**: themes in `THEMES` (`server/core.js`); the page colours are recoloured at serve time.
- **Event timings** (registration close, certificate time ...): constants built with `EVT("2026-12-..")` in `server/app.js`; see `docs/5-Automatic-Messages.md` for the table.

After any change: `python3 build.py`, run a local test, commit, push (or `npx wrangler deploy`), then open `/a/ver.txt` on the site to see the build id.

## After the event

Switch WhatsApp off (Media › WhatsApp), ask the person to regenerate provider tokens and the team PIN, export what they need, and delete contact files shared during the event.
