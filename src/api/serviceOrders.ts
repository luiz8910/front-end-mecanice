import { apiRequest } from "@/api/client";
import { fetchThreadDetail, fetchThreads } from "@/api/threads";
import { mapThreadDetailToServiceOrderDetail, mapThreadToServiceOrderSummary } from "@/lib/serviceOrders";
import type { MechanicServiceOrderDetail, MechanicServiceOrderSummary } from "@/types";

const SERVICE_ORDERS_BASE_PATH = "/mechanic/service-orders";

function isMissingEndpointError(error: unknown) {
  return error instanceof Error && error.message === "Erro 404";
}

export async function fetchMechanicServiceOrders(): Promise<MechanicServiceOrderSummary[]> {
  try {
    const response = await apiRequest<MechanicServiceOrderSummary[]>(SERVICE_ORDERS_BASE_PATH);
    return [...response].sort((left, right) =>
      new Date(right.submitted_at || right.created_at).getTime() - new Date(left.submitted_at || left.created_at).getTime(),
    );
  } catch (error) {
    if (!isMissingEndpointError(error)) {
      throw error;
    }
  }

  const threads = await fetchThreads({ limit: 100, offset: 0 });

  return threads
    .filter((thread) => thread.submitted_offer_count > 0 || thread.status === "closed" || thread.status === "offer_received" || thread.status === "proposal_sent")
    .sort((left, right) => new Date(right.last_message_at || right.updated_at || right.created_at).getTime() - new Date(left.last_message_at || left.updated_at || left.created_at).getTime())
    .map(mapThreadToServiceOrderSummary);
}

export async function fetchMechanicServiceOrderDetail(serviceOrderId: string): Promise<MechanicServiceOrderDetail> {
  try {
    return await apiRequest<MechanicServiceOrderDetail>(`${SERVICE_ORDERS_BASE_PATH}/${serviceOrderId}`);
  } catch (error) {
    if (!isMissingEndpointError(error)) {
      throw error;
    }
  }

  const detail = await fetchThreadDetail(serviceOrderId);
  return mapThreadDetailToServiceOrderDetail(detail);
}

export { SERVICE_ORDERS_BASE_PATH };
