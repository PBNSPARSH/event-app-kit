# 4 · WhatsApp messages

The app can send registration thank-yous, reminders, the family pass, bus details, the venue map, certificates and thank-you notes on WhatsApp. It uses **only the official WhatsApp Business API**. The app works fully without WhatsApp; leaders can share links themselves.

## Choose a way

| Option | Good for | You need | Secrets to add in Cloudflare |
|---|---|---|---|
| **Meta WhatsApp Cloud API** | Lowest cost, full control | Meta Business account, a phone number not used on normal WhatsApp, a verified business (for higher limits) | `WA_PHONE_ID` (Phone number ID), `WA_META_TOKEN` (permanent System User token), optional `WA_WABA_ID` (business account ID, for template approval from the app) |
| **AiSensy** | Easy dashboard, Indian support | AiSensy account with WhatsApp API connected | `AISENSY_KEY`; optional `AISENSY_CAMPAIGNS` = `{"our template":"your campaign"}` |
| **Onbbits** | Easy dashboard | Onbbits account with API campaigns | `ONBBITS_TOKEN`; optional `ONBBITS_MAP` = `{"our template":"your campaign"}`, `ONBBITS_LIVE` = comma list of ready campaigns |
| **Another provider** (Interakt, Gupshup, WATI, Twilio, Kaleyra ...) | You already pay for one | Its API documentation link | Your AI assistant adds it (below) |

Add secrets in: Cloudflare › Workers & Pages › your project › Settings › Variables and Secrets › Add › **Secret**. Then Deployments › **Retry deployment**.

## Then, in the app

1. Log in as the owner › **Media** › **Messages** (WhatsApp).
2. **Check approval**: for Meta it sends the message templates for approval; for AiSensy/Onbbits it lists the campaign names to make in their dashboard (one per message type, with the same number of `{{ }}` variables).
3. **Send me a test**: one message to your own number.
4. If sending shows **on hold**, tap **Resume sending** when you are ready. Messages are sent one by one with a gap, not at night, and within your daily limit.
5. You can **Hold** sending at any time; nothing is lost, messages wait.

## Using a provider that is not listed

Open your AI assistant (Claude or another) with the project and paste:

> Please add WhatsApp provider **<NAME>** to this event app. Read AI-GUIDE.md, section "Adding a WhatsApp provider". The provider's API documentation is at **<LINK>**. Keep the official-API rule, put the API key only in a Cloudflare secret (I will add it myself), test with one message to my own number, then deploy.

The assistant will tell you which secret name to add. Never paste the key into the chat.

## Rules

- Message only people who gave their number for this event.
- Use the pause and the daily limit; a WhatsApp number that sends too fast gets blocked by Meta.
- After the event: switch WhatsApp off and **regenerate the token/key** in Meta or the provider.
