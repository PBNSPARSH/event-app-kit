# 5 · What the app does by itself, and when

**E** = the event day you set in the wizard. Every time below moves with it. Messages go out only if WhatsApp is connected and not on hold. Times are in your event's time zone.

| When | What happens |
|---|---|
| As soon as a family registers | Thank-you message with their private family link (change details, bus, pass) |
| E − 19 days | First reminders to team members about their pending tasks; then daily |
| Daily until E − 1 | Daily summary to coordinators (registrations, pending families) |
| E − 11 days | Last reminder to families not yet registered |
| **E − 10 days, 23:59** | **Registration closes** for members (the team can still add families) |
| E − 5 days, 17:00 | Lunch answers (own-car families on the way) close |
| E − 3 days, 21:00 | Reminder to chapter performance coordinators to upload chapter photos |
| E − 2 days, 13:00 | "Chapter cheer": behind-the-scenes photos shared with each chapter |
| **E − 2 days, 18:00** | **Bus seats lock** |
| E − 2 days, 23:59 | Late registrations by the team close |
| E − 1 day, 17:00 | Chapter cheer, round 2 |
| E, morning | Family pass (QR) and event-day details; bus pickup details to bus families; venue map with your venue note |
| E, 10:00 | "Coming / not coming" answers close |
| E, during the event | Live-stream link (if you set one); 30-minute call to the next performers |
| E, 21:00 | Certificates open in the app |
| E, 21:15 | Certificates sent automatically to performers |
| E, 21:30 | Chapter thank-you / coffee-table messages |
| E, 22:00 | Thank-you message to every family who came |
| E, 23:59 | Desk check-in closes |
| E + 1 day, 12:00 | Automatic certificate sending stops |

To change a time, ask your AI assistant (the times are in `app/server/app.js`, written as `EVT("2026-12-..")`, where 2026-12-26 stands for E).
