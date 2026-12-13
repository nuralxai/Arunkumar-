# WhatsApp AI auto-reply: setup guide

Someone messages the number, Meta forwards it to `netlify/functions/whatsapp.js`, Claude writes a reply and
the function sends it back. **The bot does nothing until you finish these steps.**

## Before you start

- **The number (+60 17-240 3080).** A number connected to the WhatsApp Cloud API generally can't be used in
  the normal WhatsApp app at the same time. Use a separate number for the bot, or check whether Meta's
  "coexistence" option is available. Without it, chats stop arriving on the phone.
- **If you use another number,** change `60172403080` in the "Chat on WhatsApp" link in `index.html`.
- **Costs.** You pay for Claude API usage, and Meta may charge for some messages.
- **Seeing chats.** Without coexistence the chats do not show on the phone, and this bot does not save them.
  If someone leaves their name and request, nobody is notified. Sort this out before relying on it for leads.

## Steps

1. **Put the site on Netlify from GitHub** (drag-and-drop does not deploy functions reliably).
2. **Create a Meta app** at developers.facebook.com (type *Business*) and add the **WhatsApp** product.
3. In *WhatsApp, API Setup*, note the **Phone number ID** and add the number. Meta's free test number
   works for up to 5 verified recipients while you try it.
4. In Meta Business Settings, *System users*, create a **permanent access token** with
   `whatsapp_business_messaging` and `whatsapp_business_management`.
5. Copy the **App secret** from *App settings, Basic*.
6. In Netlify, *Site configuration, Environment variables*, add:

   | Name | Value |
   |---|---|
   | `VERIFY_TOKEN` | any secret phrase you invent |
   | `APP_SECRET` | from step 5 |
   | `WHATSAPP_TOKEN` | from step 4 |
   | `PHONE_NUMBER_ID` | from step 3 |
   | `ANTHROPIC_API_KEY` | a Claude API key from the Claude Console |

   Never put these in the repository or on the website. Redeploy afterwards.
7. In Meta, *WhatsApp, Configuration, Webhook*: callback URL `https://YOUR-SITE.netlify.app/whatsapp-webhook`,
   the same verify token, then subscribe to **messages**.
8. **Test** by messaging the number from another phone.

## Changing the bot

- Its facts and rules are in `SYSTEM_PROMPT` in `netlify/functions/whatsapp.js`.
- It answers each message on its own and does not remember earlier ones.
- It uses `claude-opus-5-5`. For a much cheaper option, set `CLAUDE_MODEL` to `claude-haiku-5-5` and remove
  the `betas` and `fallbacks` lines from the function (Haiku 5.5 does not use them).
