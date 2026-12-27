# 7 · Problems and fixes

| What you see | Why | Fix |
|---|---|---|
| Build failed in Cloudflare | An id in `wrangler.toml` is wrong or still says FILL-IN | Edit `wrangler.toml` on GitHub (install step D) |
| "Wrong team PIN" but it is right | The secret was added after the last deployment | Deployments › Retry deployment |
| The wizard shows the team PIN in red | `TEAM_PIN` secret missing | Install step F |
| "Only the site owner can change the setup" | You logged in with another number | Log in with the owner's mobile, or ask the owner |
| A member cannot find their name | Not in the member list, or spelt differently | Add them in the wizard step 4 (upload again) or step 5, or register them from the team's Registration page |
| "Mobile number needs 10 digits" | Country code or spaces typed | Type the 10 digits only; the country code is set in the wizard |
| Desk camera does not open | Camera permission blocked, or the page is not https | Allow the camera for the site in the phone settings; or search by name / last 4 digits of the mobile |
| WhatsApp not sending | Not connected, on hold, at night, or daily limit reached | Media › Messages shows the reason. See `4-WhatsApp.md` |
| Pictures still show the default | Not uploaded, or old copy in the phone | Wizard step 8; refresh the page |
| Dates look wrong | Event date or time zone wrong | Wizard step 2 |
| The site is slow or shows errors on the event day | Free plan limits reached | Cloudflare › Workers & Pages › Plans: Workers Paid for the event month |

Still stuck? Open your AI assistant with the project and paste the exact error text and what you clicked. It reads `AI-GUIDE.md` and fixes it with you.
