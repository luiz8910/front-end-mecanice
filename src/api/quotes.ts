import type {
  QuoteRequestView,
  QuoteItem,
  QuoteItemCreate,
  QuoteItemUpdate,
  StatusChange,
  OfferCreate,
} from "@/types";
import { apiRequest } from "./client";

const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN;

/** GET /seller/inbox/{id} — Detalhe completo */
export async function fetchQuoteDetail(
  inboxId: string
): Promise<QuoteRequestView> {
  return apiRequest<QuoteRequestView>(`/seller/inbox/${inboxId}`);
}

/** GET /seller/inbox/{id}/items — Listar peças */
export async function fetchQuoteItems(
  inboxId: string
): Promise<QuoteItem[]> {
  return apiRequest<QuoteItem[]>(`/seller/inbox/${inboxId}/items`);
}

/** POST /seller/inbox/{id}/items — Adicionar peça manual */
export async function addQuoteItem(
  inboxId: string,
  data: QuoteItemCreate
): Promise<QuoteItem> {
  return apiRequest<QuoteItem>(`/seller/inbox/${inboxId}/items`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/** PATCH /seller/inbox/{id}/items/{item_id} — Definir preço, selecionar, etc. */
export async function updateQuoteItem(
  inboxId: string,
  itemId: string,
  data: QuoteItemUpdate
): Promise<QuoteItem> {
  return apiRequest<QuoteItem>(`/seller/inbox/${inboxId}/items/${itemId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

/** DELETE /seller/inbox/{id}/items/{item_id} — Remover peça */
export async function deleteQuoteItem(
  inboxId: string,
  itemId: string
): Promise<{ success: boolean }> {
  return apiRequest<{ success: boolean }>(
    `/seller/inbox/${inboxId}/items/${itemId}`,
    { method: "DELETE" }
  );
}

/** GET /seller/inbox/{id}/events — Histórico da cotação */
export async function fetchQuoteEvents(
  inboxId: string
): Promise<StatusChange[]> {
  return apiRequest<StatusChange[]>(`/seller/inbox/${inboxId}/events`);
}

/** POST /seller/inbox/{id}/offer — Confirmar e enviar orçamento */
export async function submitOffer(
  inboxId: string,
  offer: OfferCreate
): Promise<{ offer_id: string; status: string }> {
  return apiRequest<{ offer_id: string; status: string }>(
    `/seller/inbox/${inboxId}/offer`,
    {
      method: "POST",
      body: JSON.stringify(offer),
    }
  );
}

/** DELETE /quotations/{quotation_id} — Excluir cotação (endpoint admin) */
export async function deleteQuotation(
  quotationId: string
): Promise<{ success: boolean }> {
  if (!ADMIN_TOKEN) {
    throw new Error("Token admin ausente. Configure VITE_ADMIN_TOKEN para excluir cotações.");
  }

  return apiRequest<{ success: boolean }>(`/quotations/${quotationId}`, {
    method: "DELETE",
    includeAuthHeader: false,
    handleUnauthorized: false,
    headers: {
      "X-Admin-Token": ADMIN_TOKEN,
    },
  });
}
