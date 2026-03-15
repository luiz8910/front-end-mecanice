export type MessageDirection = "incoming" | "outgoing";

export interface ChatMessage {
  id: string;
  body: string;
  direction: MessageDirection;
  sentAt: string;
}

export interface QuoteContextData {
  requestId: string;
  statusLabel: string;
  vendorLabel: string;
  workshopLabel: string;
  partLabel: string;
  vehicleLabel?: string;
  latestSummary?: string;
}

export interface ConversationItem {
  id: string;
  title: string;
  subtitle: string;
  status: "online" | "offline";
  channelLabel: string;
}

export interface ConversationSection {
  id: string;
  title: string;
  items: ConversationItem[];
}
