# Jyotirling WhatsApp Broadcast Bridge

A separate, experimental project to investigate whether an existing **personal WhatsApp account's existing Broadcast Lists** can be inspected and, only after a separate approval and feasibility test, used in a Telegram-to-WhatsApp workflow.

## Current phase: READ-ONLY INSPECTION ONLY

This repository does not send WhatsApp messages. The inspection script contains no `sendMessage` call and does not create, edit, or delete Broadcast Lists.

**Do not run the inspector or scan the WhatsApp QR code until the account-linking risk has been discussed and the account owner explicitly approves that step.** Pairing a third-party WhatsApp Web client links another device to the account. Baileys is an unofficial WhatsApp Web protocol library, not a Meta/WhatsApp official API. Use may be affected by protocol changes and may expose the account to restriction or security risk.

## Intended architecture (not yet implemented)

Friday Release → Telegram Channel (Bot API) → local bridge on a persistent computer → selected existing WhatsApp Broadcast Lists.

GitHub Actions is not intended to host the live WhatsApp session: the linked-device authentication is persistent and must remain private on a trusted, always-on computer.

## Important boundaries

- Keep this repository separate from all existing Jyotirling projects.
- Do not change the existing WhatsApp number, Broadcast Lists, recipients, or messages.
- Do not send any test message during inspection.
- Never commit QR codes, auth/session files, tokens, phone numbers, recipient JIDs, or private chat data.
- The first inspection should report only list names and recipient counts; it must not print recipient phone numbers.
- No automatic sending will be added until the user explicitly approves it after reviewing the read-only result and risks.

## Local prerequisites

- Windows 11 or another supported desktop OS
- Node.js 20 or later
- npm

## Setup

```powershell
npm install
```

## Read-only inspector

The script is intentionally gated. It refuses to start unless the operator sets an explicit local confirmation variable:

```powershell
$env:ALLOW_WHATSAPP_DEVICE_LINK = "I UNDERSTAND"
npm run inspect
```

This confirmation only unlocks the local QR-pairing flow; it does not authorize sending. Do not set it until the account-linking step has been separately discussed and approved.

The local `auth_info/` directory is a sensitive credential and is excluded from Git. Do not upload or share it.

## Baileys reference

- Official project: https://github.com/WhiskeySockets/Baileys
- Current project documentation: https://baileys.wiki/
- The project README recommends using a published npm release rather than installing directly from the moving `master` branch.

This is an independent community library and is not affiliated with WhatsApp or Meta.
