import {
  addMessage,
  captureLeadAnswer,
  getNextLeadQuestion,
  getSession,
  isLeadComplete
} from "./conversation.js";
import { generateAiAnswer } from "./aiClient.js";
import { findFaqAnswer } from "./faq.js";

const handoffKeywords = ["nhân viên", "nguoi that", "người thật", "tư vấn viên", "gặp người"];

function shouldHandoff(text) {
  const normalized = String(text || "").toLowerCase();
  return handoffKeywords.some((keyword) => normalized.includes(keyword));
}

export async function buildBotReply({ userId, messageText }) {
  const session = getSession(userId);
  addMessage(session, "inbound", messageText);

  if (shouldHandoff(messageText)) {
    session.handoffRequested = true;
    const answer = "Dạ em đã ghi nhận yêu cầu gặp nhân viên. Anh/chị để lại số điện thoại và nhu cầu chính, bên em sẽ liên hệ lại sớm nhất.";
    addMessage(session, "outbound", answer);
    return { answer, action: "handoff_requested", lead: session.lead };
  }

  if (session.nextFieldIndex > 0 && !isLeadComplete(session)) {
    captureLeadAnswer(session, messageText);
    const nextQuestion = getNextLeadQuestion(session);
    const answer = nextQuestion
      ? nextQuestion
      : "Dạ em đã nhận đủ thông tin cơ bản. Nhân viên bên em sẽ kiểm tra và phản hồi lại anh/chị sớm nhất.";
    addMessage(session, "outbound", answer);
    return { answer, action: "lead_collection", lead: session.lead };
  }

  const faqMatch = findFaqAnswer(messageText);
  if (faqMatch) {
    const nextQuestion = getNextLeadQuestion(session);
    const answer = nextQuestion ? `${faqMatch.answer}\n\n${nextQuestion}` : faqMatch.answer;
    addMessage(session, "outbound", answer);
    return { answer, action: "faq_answer", faqId: faqMatch.faqId, lead: session.lead };
  }

  const aiAnswer = await generateAiAnswer({ messageText });
  if (aiAnswer) {
    const nextQuestion = getNextLeadQuestion(session);
    const answer = nextQuestion ? `${aiAnswer}\n\n${nextQuestion}` : aiAnswer;
    addMessage(session, "outbound", answer);
    return { answer, action: "ai_answer", lead: session.lead };
  }

  if (!isLeadComplete(session)) {
    captureLeadAnswer(session, messageText);
    const nextQuestion = getNextLeadQuestion(session);
    const answer = nextQuestion
      ? nextQuestion
      : "Dạ em đã nhận đủ thông tin cơ bản. Nhân viên bên em sẽ kiểm tra và phản hồi lại anh/chị sớm nhất.";
    addMessage(session, "outbound", answer);
    return { answer, action: "lead_collection", lead: session.lead };
  }

  const answer = "Dạ em đã ghi nhận thông tin. Với nội dung này, em sẽ chuyển nhân viên kiểm tra để tránh trả lời sai cho anh/chị.";
  session.handoffRequested = true;
  addMessage(session, "outbound", answer);
  return { answer, action: "fallback_handoff", lead: session.lead };
}
