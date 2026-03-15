import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchInbox } from "@/api/inbox";
import { fetchQuoteDetail } from "@/api/quotes";
import { buildConversationItem, buildQuoteContextData, buildThreadMessages } from "@/components/chat/threadData";
import type {
  ChatMessage,
  ConversationItem,
  ConversationSection,
  QuoteContextData,
} from "@/types/chat";

const POLLING_INTERVAL_MS = 15000;

export function useChat(vendorName: string) {
  const [conversationSections, setConversationSections] = useState<ConversationSection[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [contextData, setContextData] = useState<QuoteContextData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInbox = useCallback(async () => {
    const inbox = await fetchInbox({
      page: 1,
      page_size: 50,
    });
    const items = inbox.items.map(buildConversationItem);

    setConversationSections([
      {
        id: "quotation-threads",
        title: "Threads em andamento",
        items,
      },
    ]);

    setActiveConversationId((current) => {
      if (current && items.some((item) => item.id === current)) {
        return current;
      }

      return items[0]?.id ?? "";
    });
  }, []);

  const loadConversationState = useCallback(async (conversationId: string) => {
    if (!conversationId) {
      setMessages([]);
      setContextData(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const quote = await fetchQuoteDetail(conversationId);
      setMessages(buildThreadMessages(quote));
      setContextData(buildQuoteContextData(quote, vendorName));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível carregar a cotação.");
    } finally {
      setIsLoading(false);
    }
  }, [vendorName]);

  useEffect(() => {
    loadInbox().catch((err) => {
      setIsLoading(false);
      setError(err instanceof Error ? err.message : "Não foi possível carregar as cotações.");
    });
  }, [loadInbox]);

  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      setContextData(null);
      setIsLoading(false);
      return;
    }

    loadConversationState(activeConversationId).catch((err) => {
      setError(err instanceof Error ? err.message : "Erro ao atualizar a thread.");
    });
  }, [activeConversationId, loadConversationState]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      loadInbox().catch(() => {
        // keep the existing UI state on background refresh failure
      });

      if (activeConversationId) {
        loadConversationState(activeConversationId).catch(() => {
          // keep the current thread rendered if a background refresh fails
        });
      }
    }, POLLING_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [activeConversationId, loadConversationState, loadInbox]);

  const activeConversation = useMemo<ConversationItem | null>(() => {
    const all = conversationSections.flatMap((section) => section.items);
    return all.find((item) => item.id === activeConversationId) ?? null;
  }, [conversationSections, activeConversationId]);

  return {
    conversationSections,
    activeConversation,
    activeConversationId,
    messages,
    contextData,
    isLoading,
    error,
    setActiveConversationId,
  };
}
