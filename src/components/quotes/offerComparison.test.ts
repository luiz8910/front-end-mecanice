import { describe, expect, it } from "vitest";
import { formatOfferCurrency, getBestOfferPrice, getFastestLeadTimeScore, getLeadTimeScore } from "@/components/quotes/offerComparison";
import type { OfferView } from "@/types";

const offers: OfferView[] = [
  {
    offer_id: "1",
    price: 220,
    currency: "BRL",
    availability: "ON_ORDER",
    lead_time: "2 dias",
    created_at: "2026-03-09T12:00:00.000Z",
    vendor_name: "Loja A",
  },
  {
    offer_id: "2",
    price: 199.9,
    currency: "BRL",
    availability: "IN_STOCK",
    lead_time: "4h",
    created_at: "2026-03-09T12:05:00.000Z",
    vendor_name: "Loja B",
  },
];

describe("offerComparison helpers", () => {
  it("formats BRL totals for comparison cards", () => {
    expect(formatOfferCurrency(199.9)).toBe("R$ 199,90");
  });

  it("finds the best price and fastest lead time", () => {
    expect(getBestOfferPrice(offers)).toBe(199.9);
    expect(getFastestLeadTimeScore(offers)).toBe(4);
  });

  it("scores immediate lead times ahead of non-parsed values", () => {
    expect(getLeadTimeScore("retirada imediata")).toBe(0);
    expect(getLeadTimeScore("sob consulta")).toBe(Number.POSITIVE_INFINITY);
  });
});
