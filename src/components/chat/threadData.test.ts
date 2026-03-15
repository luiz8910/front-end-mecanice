import { describe, expect, it } from "vitest";
import { buildConversationItem, buildQuoteContextData, buildThreadMessages } from "@/components/chat/threadData";
import type { QuoteInboxItem, QuoteRequestView } from "@/types";

const inboxItem: QuoteInboxItem = {
  inbox_item_id: "42",
  request_id: "REQ-2026-0001",
  store_id: "10",
  vendor_id: "7",
  status: "IN_PROGRESS",
  created_at: "2026-03-09T12:00:00.000Z",
  last_updated_at: "2026-03-09T12:30:00.000Z",
  workshop_name: "Oficina do João",
  part_number: "ABC-123",
  part_description: "Pastilha dianteira",
  vehicle_summary: "Gol 1.6 2020",
  has_offer: false,
  is_urgent: false,
};

const quoteDetail: QuoteRequestView = {
  quotation_id: "99",
  inbox_item_id: "42",
  request_id: "REQ-2026-0001",
  store_id: "10",
  vendor_id: "7",
  seller_name: "Maria",
  status: "IN_PROGRESS",
  created_at: "2026-03-09T12:00:00.000Z",
  last_updated_at: "2026-03-09T12:30:00.000Z",
  part_number: "ABC-123",
  part_description: "Pastilha dianteira",
  vehicle_summary: "Gol 1.6 2020",
  original_message: "Preciso de uma pastilha dianteira com entrega hoje.",
  notes: "Cliente precisa confirmar a marca.",
  has_offer: true,
  is_urgent: false,
  workshop: {
    workshop_id: 1,
    name: "Oficina do João",
  },
  items: [
    {
      item_id: "item-1",
      part_number: "ABC-123",
      description: "Pastilha dianteira premium",
      confidence: 0.92,
      selected: true,
      price: 199.9,
      quantity: 1,
    },
  ],
  offers: [
    {
      offer_id: "offer-1",
      price: 199.9,
      currency: "BRL",
      availability: "IN_STOCK",
      lead_time: "Hoje",
      notes: "Retirada imediata",
      created_at: "2026-03-09T12:25:00.000Z",
    },
  ],
  events: [
    {
      from_status: "NEW",
      to_status: "IN_PROGRESS",
      changed_at: "2026-03-09T12:10:00.000Z",
    },
  ],
};

describe("threadData", () => {
  it("maps inbox items into real quotation conversations", () => {
    const conversation = buildConversationItem(inboxItem);

    expect(conversation.id).toBe("42");
    expect(conversation.title).toContain("ABC-123");
    expect(conversation.subtitle).toContain("REQ-2026-0001");
    expect(conversation.subtitle).toContain("Oficina do João");
  });

  it("builds a quotation context summary from real quote data", () => {
    const context = buildQuoteContextData(quoteDetail, "Maria");

    expect(context.requestId).toBe("REQ-2026-0001");
    expect(context.statusLabel).toBe("Em andamento");
    expect(context.vendorLabel).toBe("Maria");
    expect(context.workshopLabel).toBe("Oficina do João");
    expect(context.partLabel).toContain("ABC-123");
  });

  it("builds thread messages from request, suggestions, events and offers", () => {
    const messages = buildThreadMessages(quoteDetail);

    expect(messages).toHaveLength(6);
    expect(messages[0].body).toContain("Solicitação recebida");
    expect(messages.some((message) => message.body.includes("Peças sugeridas para esta cotação"))).toBe(true);
    expect(messages.some((message) => message.body.includes("Observações adicionais"))).toBe(true);
    expect(messages.some((message) => message.body.includes("Status atualizado: NEW -> IN_PROGRESS"))).toBe(true);
    expect(messages.some((message) => message.direction === "outgoing" && message.body.includes("Oferta enviada"))).toBe(true);
  });
});
