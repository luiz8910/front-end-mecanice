import type { QuoteRequestView, QuoteInboxItem, InboxStatus, OfferView, StatusChange } from "@/types";
import type { ChatMessage, ConversationItem, QuoteContextData } from "@/types/chat";

const statusLabels: Record<InboxStatus, string> = {
  NEW: "Nova",
  IN_PROGRESS: "Em andamento",
  OFFERED: "Ofertada",
  CLOSED: "Fechada",
};

function formatCurrency(value: number, currency = "BRL") {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(value);
}

function formatOfferMessage(offer: OfferView) {
  const lines = [
    "Oferta enviada",
    `Total: ${formatCurrency(offer.price, offer.currency)}`,
    `Disponibilidade: ${offer.availability}`,
  ];

  if (offer.lead_time) {
    lines.push(`Prazo: ${offer.lead_time}`);
  }

  if (offer.notes) {
    lines.push(`Observações: ${offer.notes}`);
  }

  return lines.join("\n");
}

function formatEventMessage(event: StatusChange) {
  if (event.from_status && event.to_status) {
    return `Status atualizado: ${event.from_status} -> ${event.to_status}`;
  }

  return "Atualização na cotação";
}

export function buildConversationItem(item: QuoteInboxItem): ConversationItem {
  const partLabel = item.part_number?.trim() || item.part_description?.trim() || `Cotação ${item.request_id}`;
  const subtitleParts = [item.request_id];

  if (item.workshop_name) {
    subtitleParts.push(item.workshop_name);
  }

  if (item.vehicle_summary) {
    subtitleParts.push(item.vehicle_summary);
  }

  return {
    id: item.inbox_item_id,
    title: partLabel,
    subtitle: subtitleParts.join(" • "),
    status: item.status === "CLOSED" ? "offline" : "online",
    channelLabel: item.workshop_name ?? "Thread de cotação",
  };
}

export function buildQuoteContextData(quote: QuoteRequestView, vendorName: string): QuoteContextData {
  const partLabel = [quote.part_number, quote.part_description].filter(Boolean).join(" • ") || "Peça não identificada";
  const summaryBits = [quote.part_description, quote.vehicle_summary, quote.notes].filter(Boolean);

  return {
    requestId: quote.request_id,
    statusLabel: statusLabels[quote.status] ?? quote.status,
    vendorLabel: vendorName,
    workshopLabel: quote.workshop?.name ?? "Oficina não identificada",
    partLabel,
    vehicleLabel: quote.vehicle_summary ?? undefined,
    latestSummary: summaryBits.length > 0 ? summaryBits.join(" • ") : undefined,
  };
}

export function buildThreadMessages(quote: QuoteRequestView): ChatMessage[] {
  const messages: ChatMessage[] = [];
  const requestSummary = [
    "Solicitação recebida",
    `Pedido: ${quote.request_id}`,
    [quote.part_number, quote.part_description].filter(Boolean).join(" • ") || "Peça não identificada",
    quote.vehicle_summary ? `Veículo: ${quote.vehicle_summary}` : null,
  ].filter(Boolean).join("\n");

  messages.push({
    id: `${quote.inbox_item_id}-request`,
    body: requestSummary,
    direction: "incoming",
    sentAt: quote.created_at,
  });

  if (quote.original_message) {
    messages.push({
      id: `${quote.inbox_item_id}-original-message`,
      body: quote.original_message,
      direction: "incoming",
      sentAt: quote.created_at,
    });
  }

  const suggestedItems = (quote.items ?? []).filter((item) => !item.is_manual);
  if (suggestedItems.length > 0) {
    const suggestions = suggestedItems.map((item) => {
      const parts = [item.part_number, item.description].filter(Boolean).join(" • ");
      const confidence = item.confidence != null ? ` (${Math.round(item.confidence * 100)}%)` : "";
      return `- ${parts || "Peça sem descrição"}${confidence}`;
    });

    messages.push({
      id: `${quote.inbox_item_id}-suggestions`,
      body: `Peças sugeridas para esta cotação:\n${suggestions.join("\n")}`,
      direction: "incoming",
      sentAt: quote.last_updated_at || quote.created_at,
    });
  }

  if (quote.notes) {
    messages.push({
      id: `${quote.inbox_item_id}-notes`,
      body: `Observações adicionais:\n${quote.notes}`,
      direction: "incoming",
      sentAt: quote.last_updated_at || quote.created_at,
    });
  }

  (quote.events ?? []).forEach((event, index) => {
    messages.push({
      id: `${quote.inbox_item_id}-event-${index}`,
      body: formatEventMessage(event),
      direction: "incoming",
      sentAt: event.changed_at,
    });
  });

  (quote.offers ?? []).forEach((offer, index) => {
    messages.push({
      id: `${quote.inbox_item_id}-offer-${offer.offer_id || index}`,
      body: formatOfferMessage(offer),
      direction: "outgoing",
      sentAt: offer.created_at,
    });
  });

  return messages.sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime());
}
