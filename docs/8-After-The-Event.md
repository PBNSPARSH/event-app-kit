# 8 · After the event: close it safely

1. **Switch WhatsApp off / hold it** (Media › Messages) so no automatic message goes out.
2. **Regenerate keys:** in Meta, AiSensy, Onbbits or your provider, make a new token/key (the old one stops working). Delete the old secret in Cloudflare if you will not send more.
3. **Change the team PIN** (Cloudflare secret `TEAM_PIN`) or delete it, so old team logins stop.
4. **Download what you need:** registration CSV, certificates, photos, reports.
5. **Delete contact files** (CSV/Excel with mobile numbers) that were shared on phones or computers during the event.
6. **For the next event:** use a fresh copy of the kit (a new D1 database), or open `/setup`, change the date and details, and upload the new member list. Old registrations stay in the old database.
7. To remove everything: Cloudflare › Workers & Pages › the project › Settings › Delete; Storage › D1 › the database › Delete; KV and R2 the same.
