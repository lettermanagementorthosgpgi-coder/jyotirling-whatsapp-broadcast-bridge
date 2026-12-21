# Jyotirling Personal WhatsApp Share Bridge

A separate, cloud-first helper that delivers a new video from the designated Telegram Channel to the owner's private Telegram chat. The owner then uses the phone's Share option to send the video to their existing **personal WhatsApp** account and manually forwards it to their existing Broadcast Lists.

## Supported, safe workflow

Friday Release → existing Telegram Channel → Telegram Bot API webhook → Cloudflare Worker → owner's private Telegram chat → phone Share option → personal WhatsApp → manual Broadcast List forwarding.

This project does **not** send messages through WhatsApp. It does not link a WhatsApp device, scan a WhatsApp QR code, access Broadcast Lists, or collect recipients.

## Official-platform boundaries

- Telegram delivery uses the official Telegram Bot API.
- WhatsApp delivery is a manual action in the official WhatsApp mobile app.
- No WhatsApp Web automation, Baileys, whatsmeow, unofficial protocol, QR pairing, or session credentials.
- A GitHub Actions runner is not a WhatsApp linked device and cannot use an official personal-WhatsApp API to deliver a video attachment.
- Meta's official WhatsApp Cloud API is a business messaging product that requires a WhatsApp Business Account and a registered business phone number; it is not used by this project.
- WhatsApp Linked Devices do not provide support for creating/viewing Broadcast Lists.

## What the first version will do

1. Receive Telegram channel-post webhook updates.
2. Accept only posts from the configured source channel.
3. Copy video posts (including their caption) to the configured private Telegram chat.
4. Reject requests without Telegram's configured webhook secret.
5. Never log bot tokens, private chat contents, phone numbers, or recipient data.

The Worker does not store video files. Telegram handles the message copy.

## Required setup (not yet configured)

1. Create a Telegram bot using the official BotFather.
2. Start a private chat with the bot from the owner's Telegram account.
3. Add the bot as an administrator of the source Telegram Channel, with only the permissions needed to receive channel posts.
4. Deploy this Worker to Cloudflare.
5. Set these Worker secrets/variables:
   - Secret: `TELEGRAM_BOT_TOKEN`
   - Secret: `TELEGRAM_WEBHOOK_SECRET` (a strong random value; 1–256 characters)
   - Variable: `SOURCE_CHANNEL_ID` (the numeric channel ID, normally negative)
   - Variable: `DESTINATION_CHAT_ID` (the owner's private Telegram chat ID)
6. Register the Worker URL as the Telegram bot webhook, using Telegram's `secret_token` option.

Do not paste bot tokens or webhook secrets into chat or commit them to GitHub.

## Important limitations

- The bot must be able to receive channel posts from the source channel.
- The owner must start the bot first; Telegram bots cannot initiate a private conversation with a user who has never started them.
- This initial version forwards video posts only. Other post types are ignored.
- This does not automatically place a video inside WhatsApp. The owner downloads/shares it from Telegram on the phone and manually forwards it in WhatsApp.
- No existing repository, Friday Release workflow, WhatsApp number, or Broadcast List is modified by this project.

## Repository status

Cloudflare Worker source is being prepared. No Telegram credentials are configured and no webhook has been registered yet.
