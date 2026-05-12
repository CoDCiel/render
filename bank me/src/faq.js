import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const faqPath = join(__dirname, "..", "data", "faq.json");

export function loadFaq() {
  return JSON.parse(readFileSync(faqPath, "utf8"));
}

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function findFaqAnswer(message, faqItems = loadFaq()) {
  const normalizedMessage = normalize(message);

  for (const item of faqItems) {
    const matched = item.keywords.some((keyword) =>
      normalizedMessage.includes(normalize(keyword))
    );

    if (matched) {
      return {
        source: "faq",
        faqId: item.id,
        answer: item.answer
      };
    }
  }

  return null;
}
