/**
 * Telegram Channel -> owner's private Telegram chat.
 * Uses the official Telegram Bot API copyMessage method.
 * Does not connect to or automate WhatsApp.
 */
export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const suppliedSecret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
    if (!env.TELEGRAM_WEBHOOK_SECRET || suppliedSecret !== env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response("Unauthorized", { status: 401 });
    }

    let update;
    try {
      update = await request.json();
    } catch {
      return new Response("Bad Request", { status: 400 });
    }

    const message = update.channel_post;
    if (!message || !message.chat || !message.message_id) {
      return new Response("Ignored", { status: 200 });
    }

    const sourceChannelId = String(env.SOURCE_CHANNEL_ID || "");
    if (!sourceChannelId || String(message.chat.id) !== sourceChannelId) {
      return new Response("Ignored: unexpected source", { status: 200 });
    }

    // Only forward Telegram video messages in this first version.
    if (!message.video) {
      return new Response("Ignored: not a video post", { status: 200 });
    }

    if (!env.TELEGRAM_BOT_TOKEN || !env.DESTINATION_CHAT_ID) {
      return new Response("Worker configuration incomplete", { status: 500 });
    }

    const apiUrl = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/copyMessage`;
    const telegramResponse = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: env.DESTINATION_CHAT_ID,
        from_chat_id: message.chat.id,
        message_id: message.message_id
      })
    });

    if (!telegramResponse.ok) {
      // Do not expose Telegram's response body or credentials in logs/responses.
      return new Response("Telegram delivery failed", { status: 502 });
    }

    const result = await telegramResponse.json();
    if (!result.ok) {
      return new Response("Telegram delivery failed", { status: 502 });
    }

    return new Response("Video copied to private Telegram chat", { status: 200 });
  }
};
