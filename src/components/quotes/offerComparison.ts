import type { OfferView } from "@/types";

const IMMEDIATE_KEYWORDS = ["imediata", "imediato", "hoje", "agora", "pronta retirada"];

export function formatOfferCurrency(value: number, currency = "BRL") {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(value);
}

export function getLeadTimeScore(leadTime?: string) {
  if (!leadTime) {
    return Number.POSITIVE_INFINITY;
  }

  const normalized = leadTime.trim().toLowerCase();
  if (!normalized) {
    return Number.POSITIVE_INFINITY;
  }

  if (IMMEDIATE_KEYWORDS.some((keyword) => normalized.includes(keyword))) {
    return 0;
  }

  const match = normalized.match(/(\d+[.,]?\d*)\s*(min|mins|minuto|minutos|h|hr|hrs|hora|horas|dia|dias|semana|semanas)/i);
  if (!match) {
    return Number.POSITIVE_INFINITY;
  }

  const amount = Number(match[1].replace(",", "."));
  const unit = match[2].toLowerCase();

  if (Number.isNaN(amount)) {
    return Number.POSITIVE_INFINITY;
  }

  if (unit.startsWith("min")) {
    return amount / 60;
  }

  if (unit === "h" || unit.startsWith("hr") || unit.startsWith("hora")) {
    return amount;
  }

  if (unit.startsWith("dia")) {
    return amount * 24;
  }

  if (unit.startsWith("semana")) {
    return amount * 24 * 7;
  }

  return Number.POSITIVE_INFINITY;
}

export function getBestOfferPrice(offers: OfferView[]) {
  if (offers.length === 0) {
    return null;
  }

  return Math.min(...offers.map((offer) => offer.price));
}

export function getFastestLeadTimeScore(offers: OfferView[]) {
  const ranked = offers.map((offer) => getLeadTimeScore(offer.lead_time)).filter(Number.isFinite);
  if (ranked.length === 0) {
    return null;
  }

  return Math.min(...ranked);
}
