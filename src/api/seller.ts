import type {
  CreateOfferItemPayload,
  OfferItem,
  OfferResponse,
  SellerInboxDetail,
  UpdateOfferItemPayload,
} from "@/types";
import { apiRequest } from "./client";

export async function fetchSellerInboxDetail(inboxItemId: string | number): Promise<SellerInboxDetail> {
  return apiRequest<SellerInboxDetail>(`/seller/inbox/${inboxItemId}`);
}

export async function createOfferDraft(threadId: number | string): Promise<OfferResponse> {
  return apiRequest<OfferResponse>(`/threads/${threadId}/offers`, {
    method: "POST",
  });
}

export async function addOfferItem(offerId: number | string, payload: CreateOfferItemPayload): Promise<OfferItem> {
  return apiRequest<OfferItem>(`/offers/${offerId}/items`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateOfferItem(offerId: number | string, itemId: number | string, payload: UpdateOfferItemPayload): Promise<OfferItem> {
  return apiRequest<OfferItem>(`/offers/${offerId}/items/${itemId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteOfferItem(offerId: number | string, itemId: number | string): Promise<void> {
  await apiRequest<void>(`/offers/${offerId}/items/${itemId}`, {
    method: "DELETE",
  });
}

export async function submitOffer(offerId: number | string): Promise<OfferResponse> {
  return apiRequest<OfferResponse>(`/offers/${offerId}/submit`, {
    method: "POST",
  });
}
