# Jyotirling Telegram Personal Share Bridge

A cloud-first helper that copies new video posts from the designated Telegram Channel into the owner's private Telegram chat. The owner then shares the video from Telegram to their existing **personal WhatsApp** account and manually forwards it to their existing Broadcast Lists.

## Supported workflow

Telegram Channel → official Telegram Bot API → GitHub Actions polling workflow → owner's private Telegram chat → manual share from the phone → personal WhatsApp → manual Broadcast List forwarding.

This project does **not** send messages through WhatsApp. It does not link a WhatsApp device, scan a WhatsApp QR code, access Broadcast Lists, or collect recipients.

## Platform boundaries

- Telegram delivery uses the official Telegram Bot API.
- WhatsApp sharing is a manual action in the official WhatsApp mobile app.
- No WhatsApp Web automation, Baileys, whatsmeow, unofficial protocol, QR pairing, or session credentials.
- A GitHub Actions runner is not a WhatsApp linked device and cannot use an official personal-WhatsApp API to deliver a video attachment.
- Meta's official WhatsApp Cloud API is a business messaging product and is not used by this project.

## Current setup

Repository secrets required:
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHANNEL_ID` (currently the public channel username, `@jyotirlingshivmath`)
- `TELEGRAM_OWNER_CHAT_ID` (the owner's private Telegram chat ID)

The workflow `.github/workflows/telegram-channel-video-bridge.yml` is being tested manually before scheduled polling is enabled.

### First-time test

1. Run **Telegram Channel to Owner Private Chat** from the Actions tab with mode `skip_pending`. This advances the cursor past old queued updates so older posts are not copied.
2. Publish a fresh test video in the source Telegram Channel.
3. Run the same workflow with mode `deliver_pending`.
4. Confirm that the video and its caption arrive in the owner's private Telegram chat.

After the manual test succeeds, scheduled polling can be enabled.

## Safety and limitations

- The bot must be an administrator of the source channel so it can receive channel posts.
- The owner must start the bot in a private chat first.
- Only new video posts (including video files sent as documents) are copied. Other post types are ignored.
- Telegram handles the message copy; this workflow does not download or store video files.
- No existing Friday Release repository, WhatsApp number, or Broadcast List is modified.
- Never commit bot tokens or private chat IDs. Keep credentials only in GitHub Actions repository secrets.
