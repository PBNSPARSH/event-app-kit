# Manual 8 · Process flows (the whole event on one page)

## A · From installation to opening

```
 Accounts (GitHub, Cloudflare, AI) ─► install (AI-GUIDE or docs/2) ─► TEAM_PIN secret
   ─► open site ─► /setup: owner ─► event ─► chapters ─► member list ─► outside people
   ─► designations + team logins ─► special rights ─► look ─► WhatsApp ─► Finish ─► share link
```

## B · Member journey

```
 link ─► Register ─► thank-you + family link ─► (changes until E−10) ─► reminders
   ─► E morning: family pass + bus + venue map ─► desk scan ─► event ─► certificate ─► thank-you + photos
```

## C · Team login

```
 /?team ─► mobile + TEAM_PIN ─► role decides the menu ─► work ─► log out
            (10 wrong tries ─► locked 15 minutes)
```

## D · Desk check-in (scanning)

```
 Scan family pass ─► QR read ─┬─ found in my list ─► card ─► adjust count ─► Arrived
                              ├─ already arrived ─► shows the time
                              ├─ other chapter ─► send to the right desk
                              └─ not a pass ─► search by name / last 4 digits
```

## E · WhatsApp sending

```
 event in the app (registration, timer job, batch) ─► queue (outbox) ─► every minute the timer
   ─► checks: connected? on hold? night? daily limit? ─► sends one ─► log (sent / failed)
```

## F · Performances

```
 chapter entry ─► participants ─► running order ─► call-ups ─► run sheet ─► jury marks ─► lock ─► top 3 ─► certificates
```

## G · Data safety

```
 mobile numbers: member list upload ─► server only (never shown back, never in files for groups)
 secrets: typed only into Cloudflare ─► never in code, chat or messages
```
