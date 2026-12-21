import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState
} from '@whiskeysockets/baileys';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import { mkdir } from 'node:fs/promises';

const CONFIRMATION = 'I UNDERSTAND';
if (process.env.ALLOW_WHATSAPP_DEVICE_LINK !== CONFIRMATION) {
  console.error(
    'STOP: no WhatsApp connection was started.\n' +
    'Read README.md and discuss the linked-device risk first.\n' +
    'Only after explicit approval, set ALLOW_WHATSAPP_DEVICE_LINK="I UNDERSTAND".'
  );
  process.exit(2);
}

const authDir = './auth_info';
await mkdir(authDir, { recursive: true });
const { state, saveCreds } = await useMultiFileAuthState(authDir);
const discovered = new Set();

const sock = makeWASocket({
  auth: state,
  logger: pino({ level: 'silent' }),
  markOnlineOnConnect: false,
  syncFullHistory: true,
  browser: ['Jyotirling Read-only Inspector', 'Chrome', '1.0.0']
});

sock.ev.on('creds.update', saveCreds);
sock.ev.on('connection.update', ({ connection, qr, lastDisconnect }) => {
  if (qr) {
    console.log('\nScan this QR only after you have approved linking this device:');
    qrcode.generate(qr, { small: true });
  }
  if (connection === 'open') {
    console.log('\nWhatsApp linked. Collecting chat metadata for a short read-only window...');
  }
  if (connection === 'close') {
    const statusCode = lastDisconnect?.error?.output?.statusCode;
    if (statusCode === DisconnectReason.loggedOut) {
      console.error('The linked session was logged out. Local session files remain in auth_info/.');
    } else {
      console.error('Connection closed. No message was sent.');
    }
  }
});

function rememberChats(chats = []) {
  for (const chat of chats) {
    if (typeof chat?.id === 'string' && chat.id.endsWith('@broadcast')) discovered.add(chat.id);
  }
}
sock.ev.on('chats.set', ({ chats }) => rememberChats(chats));
sock.ev.on('chats.upsert', (chats) => rememberChats(chats));
sock.ev.on('messaging-history.set', ({ chats }) => rememberChats(chats));

await new Promise((resolve) => {
  const onUpdate = ({ connection }) => {
    if (connection === 'open') {
      sock.ev.off('connection.update', onUpdate);
      resolve();
    }
  };
  sock.ev.on('connection.update', onUpdate);
  setTimeout(resolve, 30000);
});

console.log('\nWaiting briefly for existing chat metadata...');
await new Promise((resolve) => setTimeout(resolve, 15000));

if (discovered.size === 0) {
  console.log('No existing Broadcast List IDs were surfaced in the received chat metadata.');
  console.log('This does not prove that the account has no Broadcast Lists.');
} else {
  console.log('Found ' + discovered.size + ' possible existing Broadcast List(s).');
  let index = 0;
  for (const jid of discovered) {
    index += 1;
    try {
      const info = await sock.getBroadcastListInfo(jid);
      const name = typeof info?.name === 'string' && info.name.trim() ? info.name.trim() : '(name unavailable)';
      const recipients = Array.isArray(info?.recipients) ? info.recipients.length : null;
      const countText = recipients === null ? 'recipient count unavailable' : String(recipients) + ' recipients';
      console.log(String(index) + '. ' + name + ' — ' + countText);
    } catch {
      console.log(String(index) + '. Broadcast List metadata could not be read.');
    }
  }
}

console.log('\nREAD-ONLY INSPECTION COMPLETE. No message was sent and no list was changed.');
console.log('The linked device may remain listed in WhatsApp until you unlink it from your phone.');
sock.end(new Error('Read-only inspection complete'));
process.exit(0);
