import http from "node:http";
import { config } from "./config.js";
import { buildBotReply } from "./bot.js";
import { getPublicSessionSnapshot } from "./conversation.js";
import { hasProcessedEvent, markProcessedEvent } from "./storage.js";
import { sendZaloMessage } from "./zaloClient.js";

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload, null, 2));
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function isAuthorized(req) {
  const candidateSecrets = [
    req.headers["x-webhook-secret"],
    req.headers["x-zalo-webhook-secret"],
    req.headers["x-bot-api-secret-token"]
  ];

  return candidateSecrets.includes(config.webhookSecret);
}

function extractZaloMessage(payload) {
  const messageId =
    payload.message_id ||
    payload.message?.msg_id ||
    payload.message?.id ||
    payload.event?.message?.msg_id ||
    "";

  return {
    userId:
      payload.user_id ||
      payload.sender?.id ||
      payload.follower?.id ||
      payload.message?.from_id ||
      "unknown-user",
    text:
      payload.text ||
      payload.message?.text ||
      payload.message?.content ||
      payload.event?.message?.text ||
      "",
    messageId,
    eventName: payload.event_name || payload.event?.name || "unknown",
    timestamp: payload.timestamp || Date.now()
  };
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "GET" && url.pathname === "/health") {
      return sendJson(res, 200, { ok: true, service: "zalo-ai-chatbot-mvp" });
    }

    if (req.method === "GET" && url.pathname === "/webhook-info") {
      const baseUrl = config.publicBaseUrl || `http://${req.headers.host}`;
      return sendJson(res, 200, {
        webhookUrl: `${baseUrl.replace(/\/$/, "")}/webhooks/zalo`,
        sendMode: config.zaloSendMode,
        aiMode: config.aiMode
      });
    }

    if (req.method === "GET" && url.pathname === "/sessions") {
      const userId = url.searchParams.get("userId");
      return sendJson(res, 200, { session: getPublicSessionSnapshot(userId) });
    }

    if (req.method === "POST" && url.pathname === "/webhooks/zalo") {
      if (!isAuthorized(req)) {
        return sendJson(res, 401, { error: "Invalid webhook secret." });
      }

      const payload = await readJson(req);
      const inbound = extractZaloMessage(payload);

      if (!inbound.text) {
        return sendJson(res, 400, { error: "Missing message text." });
      }

      const eventId = inbound.messageId
        ? `${inbound.eventName}:${inbound.messageId}`
        : `${inbound.userId}:${inbound.timestamp}:${inbound.text}`;

      if (hasProcessedEvent(eventId)) {
        return sendJson(res, 200, { ok: true, duplicate: true, eventId });
      }

      const reply = await buildBotReply({
        userId: inbound.userId,
        messageText: inbound.text
      });

      const sendResult = await sendZaloMessage({
        recipientId: inbound.userId,
        text: reply.answer
      });

      markProcessedEvent(eventId);

      return sendJson(res, 200, {
        ok: true,
        eventId,
        inbound,
        reply,
        sendResult
      });
    }

    return sendJson(res, 404, { error: "Not found." });
  } catch (error) {
    return sendJson(res, 500, { error: error.message });
  }
});

server.listen(config.port, () => {
  console.log(`Zalo AI chatbot MVP listening on http://localhost:${config.port}`);
});
