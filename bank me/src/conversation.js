import { appendMessageEvent, loadSessions, saveSessions } from "./storage.js";

const sessions = loadSessions();

const leadFields = [
  { key: "name", question: "Dạ anh/chị cho em xin tên để tiện xưng hô được không ạ?" },
  { key: "phone", question: "Anh/chị cho em xin số điện thoại để nhân viên tư vấn liên hệ lại nhé." },
  { key: "need", question: "Anh/chị đang cần tư vấn sản phẩm/dịch vụ nào ạ?" },
  { key: "area", question: "Anh/chị ở khu vực nào để bên em hỗ trợ đúng hơn ạ?" }
];

export function getSession(userId) {
  if (!sessions.has(userId)) {
    sessions.set(userId, {
      userId,
      lead: {},
      nextFieldIndex: 0,
      handoffRequested: false,
      messages: []
    });
  }

  return sessions.get(userId);
}

export function addMessage(session, direction, text) {
  const messageEvent = {
    userId: session.userId,
    direction,
    text,
    at: new Date().toISOString()
  };

  session.messages.push(messageEvent);
  appendMessageEvent(messageEvent);
  saveSessions(sessions);
}

export function captureLeadAnswer(session, text) {
  const field = leadFields[session.nextFieldIndex];
  if (!field) {
    return null;
  }

  session.lead[field.key] = text;
  session.nextFieldIndex += 1;
  saveSessions(sessions);

  return field.key;
}

export function getNextLeadQuestion(session) {
  return leadFields[session.nextFieldIndex]?.question || null;
}

export function isLeadComplete(session) {
  return session.nextFieldIndex >= leadFields.length;
}

export function getPublicSessionSnapshot(userId) {
  const session = sessions.get(userId);
  if (!session) {
    return null;
  }

  return {
    userId: session.userId,
    lead: session.lead,
    nextFieldIndex: session.nextFieldIndex,
    handoffRequested: session.handoffRequested,
    messageCount: session.messages.length
  };
}
