import type { OfferResponse, RequestedItem, ThreadMessage, ThreadStatus } from "@/types";
import type { ChatMessage } from "@/types/chat";
import { buildOfferSystemMessage } from "@/lib/quoteThread";

export function getThreadStatusLabel(status: string) {
  const normalizedStatus = status.trim();
  const map: Record<string, string> = {
    open: "Aberta",
    awaiting_seller_response: "Aguardando vendedor",
    offer_received: "Resposta recebida",
    proposal_sent: "Proposta enviada",
    closed: "Fechada",
    OPEN: "Aberta",
    AWAITING_SELLER_RESPONSE: "Aguardando vendedor",
    OFFER_RECEIVED: "Resposta recebida",
    PROPOSAL_SENT: "Proposta enviada",
    CLOSED: "Fechada",
    created: "Criada",
    processing: "Processando",
    ready_for_quote: "Pronta para cotação",
  };

  return map[normalizedStatus] || status;
}

export function getThreadStatusTone(status: ThreadStatus | string) {
  switch (String(status).trim().toLowerCase()) {
    case "open":
      return "badge-new";
    case "awaiting_seller_response":
      return "badge-in-progress";
    case "offer_received":
      return "badge-offered";
    case "proposal_sent":
    case "closed":
      return "badge-closed";
    default:
      return "";
  }
}

export function formatCurrency(value?: number | null) {
  if (value == null) {
    return "Nao informado";
  }

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function buildVehicleLabel(parts: Array<string | number | null | undefined>) {
  return parts.filter(Boolean).join(" / ");
}

export function formatDateTime(value?: string | null) {
  if (!value) {
    return "Nao informado";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Nao informado";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

interface MessageMapOptions {
  offers?: OfferResponse[];
  requestedItems?: RequestedItem[];
}

const ROLE_ALIASES: Record<string, string[]> = {
  seller: ["seller", "vendor"],
  mechanic: ["mechanic", "workshop"],
};

function normalizeRole(value?: string | null) {
  return value?.trim().toLowerCase() || "";
}

function isOutgoingMessage(senderRole: string, senderUserRef: string | null, currentRole: string) {
  const normalizedCurrentRole = normalizeRole(currentRole);
  const normalizedSenderRole = normalizeRole(senderRole);

  if (!normalizedCurrentRole) {
    return false;
  }

  const aliases = ROLE_ALIASES[normalizedCurrentRole] || [normalizedCurrentRole];

  if (aliases.includes(normalizedSenderRole)) {
    return true;
  }

  const normalizedSenderUserRef = normalizeRole(senderUserRef);
  return aliases.some((alias) => normalizedSenderUserRef.startsWith(`${alias}:`));
}

function getThreadMessageBody(message: ThreadMessage, options?: MessageMapOptions) {
  const body = message.body?.trim();
  const looksLikeGenericOffer = /offer submitted/i.test(body || "") || /oferta enviada/i.test(body || "");

  if ((message.type === "offer_notice" || message.type === "system" || looksLikeGenericOffer) && options?.offers) {
    return buildOfferSystemMessage(message, options.offers, options.requestedItems || []);
  }

  return body || "Mensagem sem conteúdo";
}

export function mapThreadMessagesToChat(messages: ThreadMessage[], currentRole: string, options?: MessageMapOptions): ChatMessage[] {
  return messages.map((message) => ({
    id: String(message.id),
    body: getThreadMessageBody(message, options),
    direction: isOutgoingMessage(message.sender_role, message.sender_user_ref, currentRole) ? "outgoing" : "incoming",
    sentAt: message.created_at,
  }));
}
