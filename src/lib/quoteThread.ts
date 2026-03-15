import type {
  OfferGroup,
  OfferItem,
  OfferResponse,
  PartRequest,
  RequestedItem,
  SellerInboxDetail,
  SuggestedPart,
  ThreadMessage,
} from "@/types";

export interface SuggestionGroupView {
  requestedItemId: string;
  requestedItemLabel: string;
  requestedQuantity: number;
  suggestions: SuggestedPart[];
}

export interface OfferGroupView {
  requestedItemId: string;
  requestedItemLabel: string;
  requestedQuantity: number;
  options: OfferItem[];
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}

function asString(value: unknown) {
  if (value == null) {
    return "";
  }

  return String(value);
}

function asNumber(value: unknown, fallback = 0) {
  const next = Number(value);
  return Number.isFinite(next) ? next : fallback;
}

function uniqueById<T extends { id: string | number }>(items: T[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = String(item.id);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

export function normalizeRequestedItems(source?: Partial<PartRequest> | SellerInboxDetail | null): RequestedItem[] {
  const candidateItems = Array.isArray(source?.requested_items) ? source.requested_items : [];

  if (candidateItems.length > 0) {
    return uniqueById(candidateItems).map((item, index) => ({
      id: item.id ?? `requested-${index + 1}`,
      description: item.description || `Item ${index + 1}`,
      part_number: item.part_number ?? null,
      quantity: asNumber(item.quantity, 1),
      notes: item.notes ?? null,
    }));
  }

  const record = asRecord(source);
  const vehicle = asRecord(record.vehicle);
  const description =
    asString(record.original_description).trim() ||
    asString(record.part_description).trim() ||
    asString(record.original_message).trim() ||
    asString(vehicle.notes).trim();

  if (!description) {
    return [];
  }

  return [{
    id: asString(record.id || record.request_id || record.thread_id || "requested-1"),
    description,
    part_number: asString(record.part_number).trim() || null,
    quantity: Math.max(1, asNumber(record.requested_items_count, 1)),
    notes: null,
  }];
}

function resolveRequestedItemId(source: SuggestedPart | OfferItem | OfferGroup) {
  if (source.requested_item_id != null) {
    return String(source.requested_item_id);
  }

  const metadata = asRecord("metadata_json" in source ? source.metadata_json : undefined);
  const direct = metadata.requested_item_id ?? metadata.requestItemId;

  if (direct != null) {
    return String(direct);
  }

  return null;
}

function resolveRequestedItemLabel(source: SuggestedPart | OfferItem | OfferGroup) {
  return (
    source.requested_item_description ||
    asString("description" in source ? source.description : "").trim() ||
    asString("title" in source ? source.title : "").trim() ||
    "Item solicitado"
  );
}

function buildRequestedItemMap(requestedItems: RequestedItem[]) {
  return new Map(requestedItems.map((item) => [String(item.id), item]));
}

function getFallbackRequestedItem(requestedItems: RequestedItem[]) {
  return requestedItems.length === 1 ? requestedItems[0] : null;
}

export function groupSuggestionsByRequestedItem(suggestions: SuggestedPart[], requestedItems: RequestedItem[]): SuggestionGroupView[] {
  const requestedItemMap = buildRequestedItemMap(requestedItems);
  const fallbackItem = getFallbackRequestedItem(requestedItems);
  const groups = new Map<string, SuggestionGroupView>();

  requestedItems.forEach((item) => {
    groups.set(String(item.id), {
      requestedItemId: String(item.id),
      requestedItemLabel: item.description,
      requestedQuantity: item.quantity,
      suggestions: [],
    });
  });

  suggestions.forEach((suggestion) => {
    const requestedItemId = resolveRequestedItemId(suggestion) || (fallbackItem ? String(fallbackItem.id) : null);
    const key = requestedItemId || `unmapped-${suggestion.id}`;
    const requestedItem = requestedItemId ? requestedItemMap.get(requestedItemId) : null;
    const existing = groups.get(key);

    if (existing) {
      existing.suggestions.push(suggestion);
      return;
    }

    groups.set(key, {
      requestedItemId: key,
      requestedItemLabel: requestedItem?.description || resolveRequestedItemLabel(suggestion),
      requestedQuantity: requestedItem?.quantity || 1,
      suggestions: [suggestion],
    });
  });

  return Array.from(groups.values());
}

function normalizeOption(option: OfferItem, fallbackRequestedItem?: RequestedItem | null): OfferItem {
  return {
    ...option,
    requested_item_id: option.requested_item_id ?? fallbackRequestedItem?.id ?? null,
    requested_item_description: option.requested_item_description ?? fallbackRequestedItem?.description ?? null,
    title: option.title || option.description || "Opção sem descrição",
    quantity: Math.max(1, asNumber(option.quantity, fallbackRequestedItem?.quantity ?? 1)),
    unit_price: option.unit_price ?? null,
    compatibility_note: option.compatibility_note ?? option.notes ?? null,
  };
}

export function groupOfferOptionsByRequestedItem(offer: Pick<OfferResponse, "groups" | "items">, requestedItems: RequestedItem[]): OfferGroupView[] {
  const requestedItemMap = buildRequestedItemMap(requestedItems);
  const fallbackItem = getFallbackRequestedItem(requestedItems);
  const groups = new Map<string, OfferGroupView>();

  requestedItems.forEach((item) => {
    groups.set(String(item.id), {
      requestedItemId: String(item.id),
      requestedItemLabel: item.description,
      requestedQuantity: item.quantity,
      options: [],
    });
  });

  const groupedSource = Array.isArray(offer.groups) && offer.groups.length > 0
    ? offer.groups.flatMap((group, groupIndex) => {
        const requestedItemId = resolveRequestedItemId(group) || `group-${groupIndex + 1}`;
        return (group.options || []).map((option) => ({
          option,
          requestedItemId,
          requestedItemDescription: group.requested_item_description || resolveRequestedItemLabel(group),
          requestedQuantity: group.requested_quantity ?? null,
        }));
      })
    : (offer.items || []).map((option) => {
        const resolvedRequestedItemId = resolveRequestedItemId(option) || (fallbackItem ? String(fallbackItem.id) : null);
        return {
          option,
          requestedItemId: resolvedRequestedItemId || `unmapped-${option.id}`,
          requestedItemDescription: option.requested_item_description || resolveRequestedItemLabel(option),
          requestedQuantity: null,
        };
      });

  groupedSource.forEach(({ option, requestedItemId, requestedItemDescription, requestedQuantity }) => {
    const requestedItem = requestedItemMap.get(String(requestedItemId)) || fallbackItem;
    const key = String(requestedItemId);
    const existing = groups.get(key);
    const normalizedOption = normalizeOption(option, requestedItem);

    if (existing) {
      existing.options.push(normalizedOption);
      return;
    }

    groups.set(key, {
      requestedItemId: key,
      requestedItemLabel: requestedItem?.description || requestedItemDescription || "Item solicitado",
      requestedQuantity: requestedItem?.quantity || requestedQuantity || normalizedOption.quantity || 1,
      options: [normalizedOption],
    });
  });

  return Array.from(groups.values());
}

export function isOfferFinalized(offer: Partial<OfferResponse> | null | undefined) {
  if (!offer) {
    return false;
  }

  const status = asString(offer.status).trim().toUpperCase();
  return Boolean(offer.final_total != null || status === "FINALIZED_QUOTE" || status === "FINALIZED" || status === "QUOTE_FINALIZED");
}

export function getOfferDisplayTotal(offer: Partial<OfferResponse> | null | undefined) {
  if (!offer || !isOfferFinalized(offer)) {
    return null;
  }

  return offer.final_total ?? offer.total_amount ?? null;
}

export function calculateOfferItemsTotal(offer: Partial<OfferResponse> | null | undefined) {
  if (!offer) {
    return null;
  }

  const items = Array.isArray(offer.items) ? offer.items : [];
  if (items.length === 0) {
    return null;
  }

  const hasMissingPrice = items.some((item) => item.unit_price == null);
  if (hasMissingPrice) {
    return null;
  }

  return items.reduce((total, item) => total + item.quantity * (item.unit_price || 0), 0);
}

export function getOfferStatusLabel(status: string) {
  const normalized = status.trim().toUpperCase();

  switch (normalized) {
    case "DRAFT":
    case "DRAFT_OPTIONS":
      return "Rascunho";
    case "SUBMITTED":
    case "SUBMITTED_OPTIONS":
      return "Resposta preliminar";
    case "FINALIZED_QUOTE":
    case "FINALIZED":
    case "PROPOSAL_SENT":
      return "Orçamento final";
    case "CANCELLED":
      return "Cancelada";
    default:
      return status;
  }
}

export function buildOfferSummaryText(offer: Partial<OfferResponse>, requestedItems: RequestedItem[]) {
  if (offer.summary_text?.trim()) {
    return offer.summary_text.trim();
  }

  const groups = groupOfferOptionsByRequestedItem({ groups: offer.groups || [], items: offer.items || [] }, requestedItems)
    .filter((group) => group.options.length > 0);

  if (groups.length === 0) {
    return "Resposta enviada sem opções detalhadas.";
  }

  const parts = groups.map((group) => {
    const label = group.requestedItemLabel.toLowerCase();
    const count = group.options.length;
    return `${count} ${count === 1 ? "opção" : "opções"} para ${label}`;
  });

  return `Resposta enviada com ${parts.join(" e ")}.`;
}

export function buildOfferSystemMessage(message: ThreadMessage, offers: OfferResponse[], requestedItems: RequestedItem[]) {
  const summaryFromMetadata = [
    asString(asRecord(message.metadata_json).summary_text).trim(),
    asString(asRecord(message.metadata_json).summary).trim(),
  ].find(Boolean);

  if (summaryFromMetadata) {
    return summaryFromMetadata;
  }

  const body = asString(message.body).trim();
  const isGenericOfferNotice = /offer submitted/i.test(body) || /oferta enviada/i.test(body);

  if (!isGenericOfferNotice && body) {
    return body;
  }

  const latestOffer = [...offers].sort((left, right) => new Date(right.updated_at || right.created_at).getTime() - new Date(left.updated_at || left.created_at).getTime())[0];

  if (!latestOffer) {
    return body || "Resposta enviada.";
  }

  return buildOfferSummaryText(latestOffer, requestedItems);
}

export function resolveWorkshopName(detail: Partial<SellerInboxDetail>) {
  const workshop = detail.workshop || {};

  // Fallback preparado para contratos que ainda alternam entre workshop.name e workshop_name.
  return workshop.name || workshop.trade_name || detail.workshop_name || null;
}

export function resolveSellerThreadId(detail: Partial<SellerInboxDetail>) {
  return detail.thread_id || detail.current_offer?.thread_id || detail.messages?.[0]?.thread_id || detail.suggestions?.[0]?.thread_id || detail.request_id || null;
}
