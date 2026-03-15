import { buildVehicleLabel } from "@/lib/mecanice";
import { getOfferDisplayTotal, groupOfferOptionsByRequestedItem, normalizeRequestedItems } from "@/lib/quoteThread";
import type {
  MechanicServiceOrderDetail,
  MechanicServiceOrderSummary,
  OfferResponse,
  ServiceOrderLineItem,
  ThreadDetailResponse,
  ThreadSummary,
} from "@/types";

function toNumber(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function calculateLineTotal(quantity: number, unitPrice: number | null) {
  if (unitPrice == null) {
    return null;
  }

  return quantity * unitPrice;
}

function pickLatestOffer(offers: OfferResponse[]) {
  return [...offers]
    .sort((left, right) => {
      const rightDate = new Date(right.submitted_at || right.updated_at || right.created_at).getTime();
      const leftDate = new Date(left.submitted_at || left.updated_at || left.created_at).getTime();
      return rightDate - leftDate;
    })[0] ?? null;
}

function resolveOfferTotal(offer: OfferResponse | null) {
  if (!offer) {
    return null;
  }

  const displayTotal = getOfferDisplayTotal(offer);
  if (displayTotal != null) {
    return displayTotal;
  }

  const sum = offer.items.reduce((total, item) => {
    if (item.unit_price == null) {
      return total;
    }

    return total + item.quantity * item.unit_price;
  }, 0);

  return sum > 0 ? sum : null;
}

export function mapThreadToServiceOrderSummary(thread: ThreadSummary): MechanicServiceOrderSummary {
  return {
    id: String(thread.id),
    thread_id: String(thread.id),
    offer_id: null,
    status: thread.status,
    title: thread.original_description || `Thread ${thread.id}`,
    workshop_name: thread.workshop_name || null,
    vehicle_summary: buildVehicleLabel([
      thread.vehicle_brand,
      thread.vehicle_model,
      thread.vehicle_year,
    ]) || null,
    total_amount: null,
    item_count: Math.max(thread.requested_items_count || 0, 0),
    created_at: thread.created_at,
    submitted_at: thread.last_message_at || thread.updated_at || thread.created_at,
    auto_parts_name: null,
    seller_name: null,
  };
}

export function mapThreadDetailToServiceOrderDetail(detail: ThreadDetailResponse): MechanicServiceOrderDetail {
  const requestedItems = normalizeRequestedItems(detail.request);
  const latestOffer = pickLatestOffer(detail.offers || []);

  if (!latestOffer) {
    throw new Error("Ainda nao existe uma proposta enviada para esta thread.");
  }

  const optionGroups = groupOfferOptionsByRequestedItem(latestOffer, requestedItems);
  const items: ServiceOrderLineItem[] = optionGroups.flatMap((group, groupIndex) =>
    group.options.map((option, optionIndex) => ({
      id: `${group.requestedItemId}-${option.id}-${groupIndex + 1}-${optionIndex + 1}`,
      requested_item_id: group.requestedItemId,
      requested_item_label: group.requestedItemLabel,
      description: option.title || option.description || "Item sem descricao",
      brand: option.brand || null,
      part_number: option.part_number || null,
      quantity: option.quantity,
      unit_price: toNumber(option.unit_price),
      line_total: calculateLineTotal(option.quantity, toNumber(option.unit_price)),
      notes: option.compatibility_note || option.notes || null,
    })),
  );

  return {
    id: String(detail.thread.id),
    thread_id: String(detail.thread.id),
    offer_id: String(latestOffer.id),
    status: latestOffer.status || detail.thread.status,
    title: detail.request.original_description || `Thread ${detail.thread.id}`,
    created_at: detail.request.created_at || detail.thread.created_at,
    submitted_at: latestOffer.submitted_at || latestOffer.updated_at || latestOffer.created_at,
    workshop_name: detail.thread.workshop?.name || detail.request.workshop?.name || null,
    vehicle_summary: buildVehicleLabel([
      detail.request.vehicle_brand,
      detail.request.vehicle_model,
      detail.request.vehicle_year,
      detail.request.vehicle_engine,
    ]) || null,
    request_notes: detail.request.vehicle_notes || null,
    auto_parts: {
      name: latestOffer.seller_shop_name || latestOffer.seller_store?.name || "Autopeca",
      phone: latestOffer.seller_store?.phone || null,
      address: latestOffer.seller_store?.address || null,
    },
    seller: {
      name: latestOffer.seller_name || latestOffer.seller_user?.name || null,
      phone: latestOffer.seller_user?.phone || null,
    },
    items,
    total_amount: resolveOfferTotal(latestOffer),
  };
}
