export type AppRole = "mechanic" | "seller" | "admin";

export interface AppUser {
  user_id: number;
  role: AppRole;
  shop_id: number | null;
  vendor_id: number | null;
  mechanic_id: number | null;
  name: string;
  email: string;
}

export interface AuthLoginResponse {
  token: string;
  user: AppUser;
}

export type ThreadStatus = "open" | "awaiting_seller_response" | "offer_received" | "proposal_sent" | "closed" | string;
export type RequestStatus = "created" | "processing" | "ready_for_quote" | string;
export type MessageType = "text" | "system" | "request_summary" | "offer_notice";
export type OfferStatus = "draft" | "submitted" | "proposal_sent" | "cancelled" | "DRAFT" | "SUBMITTED_OPTIONS" | "FINALIZED_QUOTE" | "PROPOSAL_SENT" | string;
export type OfferItemSourceType = "suggested" | "manual" | string;

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  page_size: number;
  total: number;
}

export interface WorkshopInfo {
  workshop_id?: number | string;
  id?: number | string;
  name?: string | null;
  trade_name?: string | null;
  phone?: string | null;
  address?: string | null;
}

export interface WorkshopRef {
  id?: number | string;
  name?: string | null;
}

export interface VehicleContext {
  plate?: string | null;
  brand?: string | null;
  model?: string | null;
  year?: string | number | null;
  engine?: string | null;
  version?: string | null;
  notes?: string | null;
}

export interface RequestedItem {
  id: string | number;
  description: string;
  part_number: string | null;
  quantity: number;
  notes: string | null;
}

export interface RequestedItemInput {
  description: string;
  part_number?: string;
  quantity: number;
  notes?: string;
}

export interface ThreadSummary {
  id: number | string;
  mechanic_id: number | string;
  workshop_id: number | string;
  status: ThreadStatus;
  created_at: string;
  updated_at: string;
  last_message_at: string;
  request_id: number | string;
  original_description: string;
  part_number: string | null;
  requested_items_count: number;
  requested_items?: RequestedItem[];
  vehicle_brand: string | null;
  vehicle_model: string | null;
  vehicle_year: string | null;
  request_status: RequestStatus;
  workshop_name: string;
  mechanic_name: string;
  submitted_offer_count: number;
}

export interface ThreadCore {
  id: number | string;
  mechanic_id: number | string;
  workshop_id: number | string;
  status: ThreadStatus;
  created_at: string;
  updated_at: string;
  last_message_at: string;
  workshop?: WorkshopRef | null;
  vehicle?: VehicleContext | null;
}

export interface PartRequest {
  id: number | string;
  thread_id: number | string;
  original_description: string;
  requested_items_count: number;
  requested_items?: RequestedItem[];
  part_number: string | null;
  vehicle_plate: string | null;
  vehicle_brand: string | null;
  vehicle_model: string | null;
  vehicle_year: string | null;
  vehicle_engine: string | null;
  vehicle_version: string | null;
  vehicle_notes: string | null;
  status: RequestStatus;
  created_at: string;
  workshop?: WorkshopRef | null;
  vehicle?: VehicleContext | null;
}

export interface ThreadMessage {
  id: number | string;
  thread_id: number | string;
  sender_role: string;
  sender_user_ref: string | null;
  type: MessageType;
  body: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
}

export interface SuggestedPart {
  id: number | string;
  thread_id: number | string;
  request_id: number | string;
  requested_item_id?: number | string | null;
  requested_item_description?: string | null;
  title: string;
  description?: string | null;
  brand: string | null;
  part_number: string | null;
  confidence: number | null;
  note: string | null;
  metadata_json: Record<string, unknown>;
  created_at: string;
}

export interface OfferItem {
  id: number | string;
  offer_id: number | string;
  source_type: OfferItemSourceType;
  suggested_part_id: number | string | null;
  requested_item_id?: number | string | null;
  requested_item_description?: string | null;
  title: string;
  description?: string | null;
  brand: string | null;
  part_number: string | null;
  quantity: number;
  unit_price: number | null;
  compatibility_note: string | null;
  notes?: string | null;
  is_final_choice?: boolean | null;
  created_at: string;
}

export interface OfferGroup {
  requested_item_id?: number | string | null;
  requested_item_description?: string | null;
  requested_quantity?: number | null;
  options: OfferItem[];
}

export interface SellerStoreRef {
  id?: number | string;
  name?: string | null;
  phone?: string | null;
  address?: string | null;
}

export interface SellerUserRef {
  id?: number | string;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface OfferResponse {
  id: number | string;
  thread_id: number | string;
  seller_id: number | string;
  seller_shop_id: number | string;
  status: OfferStatus;
  notes: string | null;
  total_amount: number | null;
  final_total?: number | null;
  summary_text?: string | null;
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
  seller_name: string;
  seller_shop_name: string;
  seller_store?: SellerStoreRef | null;
  seller_user?: SellerUserRef | null;
  items: OfferItem[];
  groups?: OfferGroup[];
}

export interface ThreadDetailResponse {
  thread: ThreadCore;
  request: PartRequest;
  messages: ThreadMessage[];
  suggestions: SuggestedPart[];
  offers: OfferResponse[];
  workshop?: WorkshopRef | null;
  vehicle?: VehicleContext | null;
  requested_items?: RequestedItem[];
}

export interface OfferComparisonEntry {
  offer_id: number | string;
  seller_id: number | string;
  seller_name: string;
  seller_shop_id: number | string;
  seller_shop_name: string;
  status: OfferStatus;
  total_amount: number | null;
  final_total?: number | null;
  summary_text?: string | null;
  submitted_at: string | null;
  items: OfferItem[];
  groups?: OfferGroup[];
  notes: string | null;
}

export interface ThreadComparisonResponse {
  thread_id: number | string;
  request: PartRequest;
  offers: OfferComparisonEntry[];
}

export interface SellerInboxItem {
  inbox_item_id: string;
  request_id: string;
  thread_id?: string | number | null;
  store_id: string;
  vendor_id: string;
  status: ThreadStatus | string;
  created_at: string;
  last_updated_at: string;
  workshop_name: string | null;
  part_number: string | null;
  part_description: string | null;
  vehicle_summary: string | null;
  has_offer: boolean | null;
  requested_items?: RequestedItem[];
}

export interface SellerInboxDetail {
  inbox_item_id: string;
  request_id: string;
  thread_id?: string | number | null;
  store_id: string;
  vendor_id: string;
  status: ThreadStatus | string;
  created_at: string;
  last_updated_at: string;
  workshop?: WorkshopInfo | null;
  workshop_name?: string | null;
  part_number: string | null;
  part_description: string | null;
  vehicle_summary: string | null;
  original_message: string | null;
  notes: string | null;
  messages: ThreadMessage[];
  suggestions: SuggestedPart[];
  current_offer: OfferResponse | null;
  offers?: OfferResponse[];
  requested_items?: RequestedItem[];
  vehicle?: VehicleContext | null;
}

export interface SellerInboxFilters {
  status?: string;
  q?: string;
  page?: number;
  page_size?: number;
}

export interface CreateThreadPayload {
  original_description: string;
  part_number?: string;
  requested_items_count: number;
  requested_items?: RequestedItemInput[];
  vehicle_plate?: string;
  vehicle_brand?: string;
  vehicle_model?: string;
  vehicle_year?: string;
  vehicle_engine?: string;
  vehicle_version?: string;
  vehicle_notes?: string;
  generate_suggestions?: boolean;
}

export type CreateThreadResponse = ThreadDetailResponse;

export interface CreateThreadMessagePayload {
  type: MessageType;
  body: string;
}

export interface CreateOfferItemPayload {
  source_type: OfferItemSourceType;
  suggested_part_id?: number | string | null;
  requested_item_id?: number | string | null;
  title?: string | null;
  brand?: string | null;
  part_number?: string | null;
  quantity?: number;
  unit_price?: number | null;
  compatibility_note?: string | null;
}

export interface UpdateOfferItemPayload {
  requested_item_id?: number | string | null;
  title?: string | null;
  brand?: string | null;
  part_number?: string | null;
  quantity?: number | null;
  unit_price?: number | null;
  compatibility_note?: string | null;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  request_id?: string;
  thread_id?: number | string;
}

export interface EventMessage {
  type: "QUOTE_REQUEST_ASSIGNED" | "OFFER_STATUS_CHANGED" | "CONNECTION_TEST";
  payload?: Record<string, unknown>;
  timestamp: string;
}

export interface ServiceOrderParty {
  name: string | null;
  phone?: string | null;
  address?: string | null;
}

export interface ServiceOrderLineItem {
  id: string;
  requested_item_id?: string | null;
  requested_item_label: string;
  description: string;
  brand: string | null;
  part_number: string | null;
  quantity: number;
  unit_price: number | null;
  line_total: number | null;
  notes?: string | null;
}

export interface MechanicServiceOrderSummary {
  id: string;
  thread_id: string;
  offer_id: string | null;
  status: string;
  title: string;
  workshop_name: string | null;
  vehicle_summary: string | null;
  total_amount: number | null;
  item_count: number;
  created_at: string;
  submitted_at: string | null;
  auto_parts_name: string | null;
  seller_name: string | null;
}

export interface MechanicServiceOrderDetail {
  id: string;
  thread_id: string;
  offer_id: string | null;
  status: string;
  title: string;
  created_at: string;
  submitted_at: string | null;
  workshop_name: string | null;
  vehicle_summary: string | null;
  request_notes: string | null;
  auto_parts: ServiceOrderParty;
  seller: ServiceOrderParty;
  items: ServiceOrderLineItem[];
  total_amount: number | null;
}

// Backwards-compatible aliases for older modules that may still exist in the tree.
export type QuoteInboxItem = SellerInboxItem;
export type QuoteRequestView = SellerInboxDetail;
export type QuoteItem = OfferItem;
export type OfferView = OfferResponse;
export type InboxStatus = ThreadStatus;
export type QuoteItemCreate = CreateOfferItemPayload;
export type QuoteItemUpdate = UpdateOfferItemPayload;
export interface OfferCreate {
  notes?: string | null;
}
export type AvailabilityType = "IN_STOCK" | "ON_ORDER" | "UNAVAILABLE";
export type Vendor = AppUser;
export type LoginResponse = AuthLoginResponse;
export interface StatusChange {
  from_status: string;
  to_status: string;
  changed_at: string;
  changed_by?: string;
}
