import type { EventMessage, Notification } from "@/types";
import { getAccessToken } from "./client";

const EVENTS_URL = import.meta.env.VITE_EVENTS_URL || import.meta.env.VITE_API_BASE_URL || "/api";
const POLL_INTERVAL = 20_000;

type EventHandler = (event: EventMessage) => void;

let eventSource: EventSource | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let handlers: EventHandler[] = [];

export function subscribeToEvents(handler: EventHandler) {
  handlers.push(handler);
  if (handlers.length === 1) startConnection();
  return () => {
    handlers = handlers.filter((h) => h !== handler);
    if (handlers.length === 0) stopConnection();
  };
}

function emit(event: EventMessage) {
  handlers.forEach((h) => h(event));
}

function startConnection() {
  // Try SSE first
  try {
    const token = getAccessToken();
    const url = `${EVENTS_URL}/seller/events/stream${token ? `?token=${token}` : ""}`;
    eventSource = new EventSource(url);

    eventSource.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data) as EventMessage;
        emit(data);
      } catch {}
    };

    eventSource.onerror = () => {
      console.warn("[Events] SSE falhou, ativando fallback polling.");
      eventSource?.close();
      eventSource = null;
      startPolling();
    };
  } catch {
    startPolling();
  }
}

function startPolling() {
  if (pollTimer) return;
  pollTimer = setInterval(async () => {
    try {
      const token = getAccessToken();
      const res = await fetch(`${EVENTS_URL}/seller/inbox?status=NEW&page_size=1`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        if (data.total > 0) {
          emit({
            type: "QUOTE_REQUEST_ASSIGNED",
            payload: { total_new: data.total },
            timestamp: new Date().toISOString(),
          });
        }
      }
    } catch {}
  }, POLL_INTERVAL);
}

function stopConnection() {
  eventSource?.close();
  eventSource = null;
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

// Mock notifications
const MOCK_ENABLED = true;

export async function fetchNotifications(): Promise<Notification[]> {
  if (MOCK_ENABLED) {
    await new Promise((r) => setTimeout(r, 300));
    return [
      { id: "n1", type: "QUOTE_REQUEST_ASSIGNED", title: "Nova cotação", message: "Oficina do João solicitou pastilha de freio", read: false, created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(), request_id: "REQ-2024-001", thread_id: 1 },
      { id: "n2", type: "QUOTE_REQUEST_ASSIGNED", title: "Nova cotação", message: "Fast Car solicitou alternador 90A", read: false, created_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(), request_id: "REQ-2024-006", thread_id: 2 },
      { id: "n3", type: "OFFER_STATUS_CHANGED", title: "Oferta aceita", message: "Mecânica Irmãos Silva aceitou sua oferta", read: true, created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), request_id: "REQ-2024-003", thread_id: 3 },
    ];
  }
  return [];
}
