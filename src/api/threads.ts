import type {
  CreateThreadMessagePayload,
  CreateThreadPayload,
  CreateThreadResponse,
  SuggestedPart,
  ThreadComparisonResponse,
  ThreadDetailResponse,
  ThreadMessage,
  ThreadSummary,
} from "@/types";
import { apiRequest } from "./client";

export interface ThreadListFilters {
  status?: string;
  limit?: number;
  offset?: number;
}

export async function fetchThreads(filters: ThreadListFilters = {}): Promise<ThreadSummary[]> {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.limit != null) params.set("limit", String(filters.limit));
  if (filters.offset != null) params.set("offset", String(filters.offset));

  const query = params.toString();
  return apiRequest<ThreadSummary[]>(`/threads${query ? `?${query}` : ""}`);
}

export async function createThread(payload: CreateThreadPayload): Promise<CreateThreadResponse> {
  return apiRequest<CreateThreadResponse>("/threads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchThreadDetail(threadId: number | string): Promise<ThreadDetailResponse> {
  return apiRequest<ThreadDetailResponse>(`/threads/${threadId}`);
}

export async function fetchThreadMessages(threadId: number | string): Promise<ThreadMessage[]> {
  return apiRequest<ThreadMessage[]>(`/threads/${threadId}/messages`);
}

export async function sendThreadMessage(threadId: number | string, payload: CreateThreadMessagePayload): Promise<ThreadMessage> {
  return apiRequest<ThreadMessage>(`/threads/${threadId}/messages`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchThreadSuggestions(threadId: number | string): Promise<SuggestedPart[]> {
  return apiRequest<SuggestedPart[]>(`/threads/${threadId}/suggestions`);
}

export async function fetchThreadOffers(threadId: number | string) {
  return apiRequest(`/threads/${threadId}/offers`);
}

export async function fetchThreadComparison(threadId: number | string): Promise<ThreadComparisonResponse> {
  return apiRequest<ThreadComparisonResponse>(`/threads/${threadId}/comparison`);
}
