import { describe, expect, it } from "vitest";
import {
  buildOfferSummaryText,
  buildOfferSystemMessage,
  getOfferDisplayTotal,
  groupOfferOptionsByRequestedItem,
  normalizeRequestedItems,
} from "@/lib/quoteThread";

describe("quoteThread helpers", () => {
  const requestedItems = [
    { id: "req_1", description: "Vela de ignição", part_number: null, quantity: 4, notes: null },
    { id: "req_2", description: "Alternador", part_number: null, quantity: 1, notes: null },
  ];

  it("normalizes requested items from the new contract", () => {
    const items = normalizeRequestedItems({
      id: 1,
      thread_id: 1,
      original_description: "Peças do motor",
      requested_items_count: 2,
      requested_items: requestedItems,
      part_number: null,
      vehicle_plate: null,
      vehicle_brand: null,
      vehicle_model: null,
      vehicle_year: null,
      vehicle_engine: null,
      vehicle_version: null,
      vehicle_notes: null,
      status: "ready_for_quote",
      created_at: "2026-03-14T00:00:00Z",
    });

    expect(items).toHaveLength(2);
    expect(items[0].description).toBe("Vela de ignição");
    expect(items[1].quantity).toBe(1);
  });

  it("groups seller options by requested item instead of treating them as one purchase list", () => {
    const groups = groupOfferOptionsByRequestedItem({
      items: [
        {
          id: "opt_1",
          offer_id: "offer_1",
          source_type: "manual",
          suggested_part_id: null,
          requested_item_id: "req_1",
          title: "NGK BPR6ES",
          brand: "NGK",
          part_number: "BPR6ES",
          quantity: 4,
          unit_price: 37.5,
          compatibility_note: "Compatível",
          created_at: "2026-03-14T00:00:00Z",
        },
        {
          id: "opt_2",
          offer_id: "offer_1",
          source_type: "manual",
          suggested_part_id: null,
          requested_item_id: "req_1",
          title: "DENSO K20PR-U11",
          brand: "DENSO",
          part_number: "K20PR-U11",
          quantity: 4,
          unit_price: 39.9,
          compatibility_note: "Produto novo",
          created_at: "2026-03-14T00:00:00Z",
        },
        {
          id: "opt_3",
          offer_id: "offer_1",
          source_type: "manual",
          suggested_part_id: null,
          requested_item_id: "req_2",
          title: "Alternador Bosch X",
          brand: "Bosch",
          part_number: "ALT-X",
          quantity: 1,
          unit_price: 850,
          compatibility_note: "À pronta entrega",
          created_at: "2026-03-14T00:00:00Z",
        },
      ],
      groups: [],
    }, requestedItems);

    expect(groups).toHaveLength(2);
    expect(groups[0].options).toHaveLength(2);
    expect(groups[1].options).toHaveLength(1);
  });

  it("builds a useful summary and only exposes total when the offer is finalized", () => {
    const offer = {
      id: "offer_1",
      thread_id: "thread_1",
      seller_id: "seller_1",
      seller_shop_id: "shop_1",
      status: "SUBMITTED_OPTIONS",
      notes: null,
      total_amount: 1000,
      final_total: null,
      created_at: "2026-03-14T00:00:00Z",
      updated_at: "2026-03-14T00:00:00Z",
      submitted_at: "2026-03-14T00:00:00Z",
      seller_name: "Carlos",
      seller_shop_name: "Auto Parts",
      items: [
        {
          id: "opt_1",
          offer_id: "offer_1",
          source_type: "manual",
          suggested_part_id: null,
          requested_item_id: "req_1",
          title: "NGK BPR6ES",
          brand: "NGK",
          part_number: "BPR6ES",
          quantity: 4,
          unit_price: 37.5,
          compatibility_note: "Compatível",
          created_at: "2026-03-14T00:00:00Z",
        },
        {
          id: "opt_3",
          offer_id: "offer_1",
          source_type: "manual",
          suggested_part_id: null,
          requested_item_id: "req_2",
          title: "Alternador Bosch X",
          brand: "Bosch",
          part_number: "ALT-X",
          quantity: 1,
          unit_price: 850,
          compatibility_note: "À pronta entrega",
          created_at: "2026-03-14T00:00:00Z",
        },
      ],
      groups: [],
    };

    expect(buildOfferSummaryText(offer, requestedItems)).toContain("1 opção para vela de ignição");
    expect(getOfferDisplayTotal(offer)).toBeNull();
    expect(getOfferDisplayTotal({ ...offer, status: "FINALIZED_QUOTE", final_total: 1000 })).toBe(1000);
  });

  it("replaces the generic offer message with a useful summary", () => {
    const summary = buildOfferSystemMessage({
      id: "msg_1",
      thread_id: "thread_1",
      sender_role: "seller",
      sender_user_ref: "seller:1",
      type: "offer_notice",
      body: "Offer submitted",
      metadata_json: {},
      created_at: "2026-03-14T00:00:00Z",
    }, [
      {
        id: "offer_1",
        thread_id: "thread_1",
        seller_id: "seller_1",
        seller_shop_id: "shop_1",
        status: "SUBMITTED_OPTIONS",
        notes: null,
        total_amount: null,
        final_total: null,
        created_at: "2026-03-14T00:00:00Z",
        updated_at: "2026-03-14T00:00:00Z",
        submitted_at: "2026-03-14T00:00:00Z",
        seller_name: "Carlos",
        seller_shop_name: "Auto Parts",
        items: [
          {
            id: "opt_1",
            offer_id: "offer_1",
            source_type: "manual",
            suggested_part_id: null,
            requested_item_id: "req_1",
            title: "NGK BPR6ES",
            brand: "NGK",
            part_number: "BPR6ES",
            quantity: 4,
            unit_price: 37.5,
            compatibility_note: "Compatível",
            created_at: "2026-03-14T00:00:00Z",
          },
        ],
        groups: [],
      },
    ], requestedItems);

    expect(summary).toContain("Resposta enviada com");
    expect(summary).not.toContain("Offer submitted");
  });
});
