import type { PaginatedResponse, SellerInboxFilters, SellerInboxItem } from "@/types";
import { apiRequest } from "./client";

export async function fetchInbox(
  filters: SellerInboxFilters
): Promise<PaginatedResponse<SellerInboxItem>> {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.q) params.set("q", filters.q);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.page_size) params.set("page_size", String(Math.min(filters.page_size, 100)));

  return apiRequest<PaginatedResponse<SellerInboxItem>>(
    `/seller/inbox?${params.toString()}`
  );
}

export async function updateInboxStatus(
  inboxItemId: string,
  status: string
): Promise<{ success: boolean }> {
  return apiRequest<{ success: boolean }>(`/seller/inbox/${inboxItemId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
