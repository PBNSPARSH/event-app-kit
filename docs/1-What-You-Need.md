# 1 · What you need before you start (pre-list)

Tick each line before you begin. Most items are free.

## Accounts

| ✓ | What | Why | Cost |
|---|---|---|---|
| ☐ | **An email address** that the team can keep using (not one person's work email) | Owner of all the accounts below | Free |
| ☐ | **GitHub account** (github.com) | Keeps the app's code | Free |
| ☐ | **Cloudflare account** (dash.cloudflare.com) | Runs the website, database and timer | Free plan is enough for most events. The Workers Paid plan (about US$5 a month) is only needed above ~100,000 page visits a day. |
| ☐ | **An AI assistant that can run commands** (recommended): Claude (Claude Code on claude.ai, the desktop app or terminal), or another AI coding assistant | It does the installation for you | Uses your AI plan |
| ☐ | **WhatsApp Business API** (optional): Meta WhatsApp Cloud API, or an official provider such as AiSensy, Onbbits, Interakt, Gupshup, WATI | Automatic WhatsApp messages | Per message, set by Meta/provider. You can start without it. |

## Information to collect (for the setup wizard)

| ✓ | What | Example |
|---|---|---|
| ☐ | Event name and a short name | Family Meet 2027 / Family Meet |
| ☐ | Organisation short and full name, zone/region name | ABC / ABC Network / Zone-3 |
| ☐ | Event date, reporting time, time zone | 20 March 2027, 4:00 PM, India |
| ☐ | Venue name, city, district/state, Google Maps link | City Hall, Pune, Maharashtra |
| ☐ | Venue latitude and longitude (for the weather card) | 18.52, 73.85 |
| ☐ | List of chapters (short code + city) | RUBY – Pune, PEARL – Mumbai |
| ☐ | **Member list in Excel**: Chapter, Member name, Mobile (10 digits), Designation (optional). Use `templates/members-template.csv`. | ALPHA, RAVI KUMAR, 98xxxxxxxx, President |
| ☐ | Outside members and leaders (guests, zone leaders, other zones): name, mobile, where they come from, designation | `templates/outside-people-template.csv` |
| ☐ | Who gets which job in the app (desk, bus, performances, media ...) | See `docs/6-Roles-and-Designations.md` |
| ☐ | Two names and titles for certificates | Zone admin name · ZA |
| ☐ | Logos and pictures (optional): organisation logo, event logo (PNG with transparent background), a wide top picture, venue map | |
| ☐ | A **team PIN**: 6 or more digits that the whole team will use with their own mobile number. Choose it yourself; you will type it only into Cloudflare. | |

## A computer

Any laptop or desktop with Chrome, Edge, Safari or Firefox. If an AI assistant installs the app in the cloud (Claude Code on the web), you need nothing else. For the manual way you also need nothing else: everything is done in the browser.

## Time

- With an AI assistant: about 30 minutes of clicking, then 20 minutes for the setup wizard.
- Manually: about 1 hour, then 20 minutes for the wizard.
- WhatsApp approval by Meta: from a few hours to 2 days, so start it at least 2 weeks before the event.
