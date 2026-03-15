import { describe, expect, it } from "vitest";
import { mapThreadMessagesToChat } from "@/lib/mecanice";
import type { ThreadMessage } from "@/types";

const baseMessage: ThreadMessage = {
  id: "msg_1",
  thread_id: "thread_1",
  sender_role: "seller",
  sender_user_ref: "seller:1",
  type: "text",
  body: "Mensagem de teste",
  metadata_json: {},
  created_at: "2026-03-15T12:00:00Z",
};

describe("mecanice helpers", () => {
  it("marks seller messages as outgoing even when the backend uses vendor aliases", () => {
    const messages = [
      {
        ...baseMessage,
        id: "msg_vendor",
        sender_role: "vendor",
        sender_user_ref: "vendor:7",
      },
      {
        ...baseMessage,
        id: "msg_mechanic",
        sender_role: "mechanic",
        sender_user_ref: "mechanic:3",
      },
    ];

    const chatMessages = mapThreadMessagesToChat(messages, "seller");

    expect(chatMessages[0]?.direction).toBe("outgoing");
    expect(chatMessages[1]?.direction).toBe("incoming");
  });

  it("keeps mechanic messages outgoing for the mechanic view", () => {
    const messages = [
      {
        ...baseMessage,
        id: "msg_workshop",
        sender_role: "workshop",
        sender_user_ref: "workshop:9",
      },
      {
        ...baseMessage,
        id: "msg_seller",
        sender_role: "seller",
        sender_user_ref: "seller:1",
      },
    ];

    const chatMessages = mapThreadMessagesToChat(messages, "mechanic");

    expect(chatMessages[0]?.direction).toBe("outgoing");
    expect(chatMessages[1]?.direction).toBe("incoming");
  });
});
