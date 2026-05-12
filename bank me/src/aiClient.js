import { config } from "./config.js";
import { loadFaq } from "./faq.js";

export async function generateAiAnswer({ messageText }) {
  if (config.aiMode !== "openai") {
    return null;
  }

  if (!config.openAiApiKey) {
    throw new Error("AI_MODE=openai requires OPENAI_API_KEY.");
  }

  const faqContext = loadFaq()
    .map((item) => `- ${item.id}: ${item.answer}`)
    .join("\n");

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${config.openAiApiKey}`
    },
    body: JSON.stringify({
      model: config.openAiModel,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "Bạn là trợ lý tư vấn Zalo OA. Chỉ trả lời dựa trên FAQ được cung cấp. Nếu không đủ dữ liệu, hãy nói cần chuyển nhân viên tư vấn, không được tự suy đoán."
        },
        {
          role: "user",
          content: `FAQ:\n${faqContext}\n\nCâu hỏi của khách: ${messageText}`
        }
      ]
    })
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(`OpenAI API error: ${payload.error?.message || response.statusText}`);
  }

  return payload.choices?.[0]?.message?.content?.trim() || null;
}
