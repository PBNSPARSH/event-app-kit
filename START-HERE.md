# Event App Kit: start here

This kit is a complete, ready-to-use **family event app**. A group (a zone, region, club or association with several chapters) can use it to run one event: registration, buses, performances, check-in at the desk, stage screen, photos, certificates and WhatsApp messages.

It is blank. When it is installed, a **setup wizard** opens first and asks for your event name, date, chapters, member list, leaders, logos and WhatsApp choice. Nothing from an earlier event is inside.

## What is in this folder

| Folder / file | What it is | Who reads it |
|---|---|---|
| `00-Pre-Installation-Guide.pdf` | A short printable guide: what to prepare and how to start. Read it first. | Everyone |
| `docs/` | The full guides: what you need, step-by-step installation, setup wizard, WhatsApp, automatic messages, roles, problems, after the event | The person installing |
| `manuals/` | One simple manual per job: member, team login, desk scanning, bus, performances, stage screen, photos, messages, admin, plus process flows | Members and team |
| `templates/` | Excel/CSV templates for the member list and outside guests | The person installing |
| `app/` | The app itself (code). You do not need to open it. | Your AI assistant / a developer |
| `AI-GUIDE.md` | Instructions an AI assistant (Claude or another) follows to install and change the app for you | Your AI assistant |

## The fastest way: let an AI install it

1. Read `00-Pre-Installation-Guide.pdf` and make the three free accounts it lists (GitHub, Cloudflare, and Claude or another AI assistant that can run commands).
2. Open your AI assistant with this folder (for Claude: Claude Code on the web, the desktop app or the terminal).
3. Paste this message:

   > Please install this event app for me. Read AI-GUIDE.md first and follow it step by step. Ask me before each step that needs my account or a decision, and never ask me to paste a PIN or secret in the chat.

The AI does the technical part. You only click where it tells you to (sign in, approve) and then fill the setup wizard.

## The manual way (no AI)

Follow `docs/2-Install-Step-by-Step.md`. It takes about one hour the first time and needs no coding: only clicking in the GitHub and Cloudflare websites.

## After installation

Open your site. It goes to **/setup** by itself. Follow the 10 steps (`docs/3-Setup-Wizard.md`). Then share the home page link with members.
