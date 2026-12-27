# 3 · The setup wizard (/setup)

The wizard opens by itself the first time. Later, the site owner can open `https://<your site>/setup` at any time to change things. Everything you save is kept, so you can stop and continue later.

```
 0 Welcome ─► 1 Owner ─► 2 Event ─► 3 Chapters ─► 4 Member list ─► 5 Outside people
                                                                        │
 10 Finish ◄─ 9 WhatsApp ◄─ 8 Look & logos ◄─ 7 Special rights ◄─ 6 Designations & logins
```

## 0 · Welcome
Shows what is connected in Cloudflare (database, team PIN, KV, R2, WhatsApp keys). The **database** and the **team PIN** must be green. If the PIN is red, the page shows how to add it.

## 1 · Owner login
Type your full name, **your own** mobile number and the team PIN. The first person to do this becomes the **site owner**: the only one who can change the setup, the team list and the messages. (Later the owner logs in on the normal team login with the same mobile + PIN.)

## 2 · Event details
Event name, short name, organisation, zone, tagline, live-stream link (optional), date, reporting time, time zone, venue, city, state, Google Maps link, latitude/longitude, venue note, country calling code, and the two names printed on certificates. A local-language section (e.g. Gujarati) is optional.
All automatic dates move with the event date (see `5-Automatic-Messages.md`).

## 3 · Chapters
One line per chapter: a short **code** in capitals (`RUBY`), its **city**, and optionally its name in the local language. You can paste many lines like `RUBY, Pune`. Chapters in the same city share buses and city coordinators.

## 4 · Member list
Columns, in this order: **Chapter, Member name, Mobile, Designation**. Download the template, fill it in Excel, save as CSV (or copy the cells) and paste. Click **Check the list**: lines with an unknown chapter or a short mobile are listed. Then **Upload**.
- Uploading again replaces the list. Registrations already made stay.
- Mobile numbers are kept on the server and are never shown back in the page.

## 5 · Outside members and leaders
Guests, zone leaders and members of other zones or chapters who attend or help. Name, mobile, where they come from, city, designation. They register in the leadership group you named in step 2.

## 6 · Designations and team logins
1. Check the designation list: ZA, Past ZA, CA, Past CA, LT President, President, Vice President, Secretary, LVH, CC, Convener, Coordinator, Volunteer. Add or rename any. *Shows as* decides where the name appears (chapter sheet, team page, certificates). *Suggested app role* is ticked automatically when you pick that designation.
2. People from the member list with a designation are already here. Add anyone else with **Add a member**.
3. Tap **✎ roles** on a row to give app roles (desk, bus head, performance coordinator ...). *Sees*: own chapter or all.
4. Click **Save people**, then **Create / update team logins**. Each person with a role can now log in with *their* mobile + the team PIN.

## 7 · Special rights (optional)
Who can make invitation flyers, who are the official timekeepers for performances, who can see evaluation results, names left out of the lucky draw, and cities whose own-car families are asked about lunch.

## 8 · Look & logos
Pick a colour style. Upload your logos and pictures (PNG with transparent background for logos; JPG for photos). Anything not uploaded keeps a neutral picture. Large pictures are made smaller by the page before upload.

| Picture | Used for |
|---|---|
| lockup.png | logo on dark backgrounds (top of the app, certificates) |
| org-logo.png / event-logo.png | organisation and event logos |
| lockup-bg.jpg | logo on the colour background (flyers, certificates) |
| hero.jpg | wide top picture of the home page |
| poster.jpg | the preview when the link is shared |
| story-bg.jpg | background of shareable posts |
| wa-invite / wa-thanks / wa-update.jpg | WhatsApp message header pictures |
| venue-map.jpg | the venue map |
| icons | the phone app icons |

## 9 · WhatsApp
Choose **No WhatsApp yet**, **Meta Cloud API**, **AiSensy**, **Onbbits** or **Another provider**. The page lists the secret names to add in Cloudflare and shows ✓ when they are found. Details: `4-WhatsApp.md`.

## 10 · Finish
A checklist of what is ready. Click **Finish setup and open the app**. The home page now opens for members. Share the link.
