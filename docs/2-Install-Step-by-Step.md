# 2 · Install step by step (no coding)

Do the steps in order. Each step says exactly where to click. If something looks different on screen, the websites may have moved a button: look for the same words, or ask your AI assistant.

> **Easier:** an AI assistant can do steps B to F for you. Open it with this folder and say: *"Please install this event app for me. Read AI-GUIDE.md and follow it."*

---

## A · Make the accounts

1. **GitHub:** go to github.com › *Sign up*. Confirm your email.
2. **Cloudflare:** go to dash.cloudflare.com › *Sign up*. Confirm your email. Choose the **Free** plan if asked.

## B · Put the app on GitHub

1. On GitHub click **+** (top right) › **New repository**.
2. Name: `event-app` (or any name). Choose **Private**. Click **Create repository**.
3. On the new page click **uploading an existing file**.
4. Open the `app` folder of this kit on your computer, select **everything inside it** (not the `app` folder itself) and drag it into the browser. Wait until all files are listed.
5. Click **Commit changes**.

## C · Make the database and the storage in Cloudflare

1. In Cloudflare, left menu › **Storage & databases** › **D1 SQL database** › **Create database**. Name: `event-app-db` › **Create**.
   Copy the **Database ID** shown on the page (a long code like `1a2b3c4d-...`). This is not a secret.
2. Left menu › **Storage & databases** › **KV** › **Create a namespace** (or *Create instance*). Name: `REGQ` › **Add**. Copy its **ID**.
3. (Optional, only if you will send personal family videos) Left menu › **R2 object storage** › enable it, then **Create bucket** named `event-app-videos`.

## D · Write the two IDs into the app

1. On GitHub, open your repository › click the file **wrangler.toml** › click the **pencil** (Edit).
2. Replace `FILL-IN-D1-DATABASE-ID` with the database ID from C1.
3. Replace `FILL-IN-KV-NAMESPACE-ID` with the KV ID from C2.
4. If you did **not** make the R2 bucket, delete these three lines:
   ```
   [[r2_buckets]]
   binding = "VIDS"
   bucket_name = "event-app-videos"
   ```
5. You may change `name = "event-app"`: it becomes your web address `https://event-app.<your-account>.workers.dev`.
6. Click **Commit changes**.

## E · Connect GitHub to Cloudflare (the site goes live)

1. Cloudflare left menu › **Workers & Pages** › **Create** › **Import a repository** (Workers tab).
2. Click **Connect GitHub**, allow Cloudflare to see your `event-app` repository, and pick it.
3. Fill in:
   - **Project name:** the same as `name` in wrangler.toml (e.g. `event-app`)
   - **Build command:** `python3 build.py`
   - **Deploy command:** `npx wrangler deploy`
   - leave the rest as it is
4. Click **Create and deploy** (or *Save and deploy*). Wait 1–3 minutes until it says **Success**.
5. Every time the code on GitHub changes, Cloudflare now deploys it again by itself.

## F · Add the team PIN (a secret)

1. **Workers & Pages** › your project › **Settings** › **Variables and Secrets** › **Add**.
2. Type: **Secret**. Name: `TEAM_PIN`. Value: your 6+ digit team PIN. **Save**.
3. Optional second PIN for chapter leaders only: name `LEADER_PIN`.
4. Open **Deployments** and click **Retry deployment** (or push any small change) so the new secret is used.

> Never send the PIN in a WhatsApp group, email or AI chat. Tell it to each team member in person or by phone.

## G · Open your site and run the setup wizard

1. Open `https://<project-name>.<your-account>.workers.dev` (shown on the project page as *Visit* / your workers.dev address).
2. It goes to **/setup** by itself. Follow `docs/3-Setup-Wizard.md`.
3. Optional: a nicer address like `event.yourdomain.org`: project › **Settings** › **Domains & Routes** › **Add** › *Custom domain* (the domain must be in your Cloudflare account).

## H · Check that the timer runs

Project › **Settings** › **Trigger events** (or *Triggers*) shows a cron `* * * * *`. It sends WhatsApp messages and reminders every minute. Nothing else to do.

---

### If something fails

- *Build failed*: open the failed deployment › **View logs**. Most often an ID in `wrangler.toml` is wrong or still says FILL-IN.
- *The site says the database is missing*: the D1 ID in `wrangler.toml` is wrong.
- *Wrong team PIN*: the secret was added after the last deployment: do step F4 again.
- More in `docs/7-Troubleshooting.md`, or ask your AI assistant with the error text.
