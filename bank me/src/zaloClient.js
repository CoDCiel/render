import { config } from "./config.js";

export async function sendZaloMessage({ recipientId, text }) {
  if (config.zaloSendMode !== "live") {
    return {
      mode: "mock",
      recipientId,
      text
    };
  }

  if (!config.zaloAccessToken) {
    throw new Error("Missing ZALO_OA_ACCESS_TOKEN for live send mode.");
  }

  const response = await fetch(config.zaloSendMessageUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      access_token: config.zaloAccessToken
    },
    body: JSON.stringify({
      recipient: {
        user_id: recipientId
      },
      message: {
        text
      }
    })
  });

  const payload = await response.json();
  if (!response.ok || (typeof payload.error === "number" && payload.error !== 0)) {
    throw new Error(`Zalo send failed: ${payload.message || response.statusText}`);
  }

  return {
    mode: "live",
    recipientId,
    response: payload
  };
}
