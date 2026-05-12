import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const runtimeDir = join(__dirname, "..", "data", "runtime");
const sessionsPath = join(runtimeDir, "sessions.json");
const messagesPath = join(runtimeDir, "messages.jsonl");
const processedEventsPath = join(runtimeDir, "processed-events.json");

function ensureRuntimeDir() {
  mkdirSync(runtimeDir, { recursive: true });
}

function readJson(path, fallback) {
  ensureRuntimeDir();
  if (!existsSync(path)) {
    return fallback;
  }

  return JSON.parse(readFileSync(path, "utf8"));
}

function writeJson(path, payload) {
  ensureRuntimeDir();
  writeFileSync(path, JSON.stringify(payload, null, 2));
}

export function loadSessions() {
  return new Map(Object.entries(readJson(sessionsPath, {})));
}

export function saveSessions(sessions) {
  writeJson(sessionsPath, Object.fromEntries(sessions));
}

export function appendMessageEvent(event) {
  ensureRuntimeDir();
  appendFileSync(messagesPath, `${JSON.stringify(event)}\n`);
}

export function hasProcessedEvent(eventId) {
  if (!eventId) {
    return false;
  }

  const processedEvents = readJson(processedEventsPath, {});
  return Boolean(processedEvents[eventId]);
}

export function markProcessedEvent(eventId) {
  if (!eventId) {
    return;
  }

  const processedEvents = readJson(processedEventsPath, {});
  processedEvents[eventId] = new Date().toISOString();
  writeJson(processedEventsPath, processedEvents);
}
