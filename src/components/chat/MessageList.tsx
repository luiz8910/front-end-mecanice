import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/types/chat";
import MessageBubble from "@/components/chat/MessageBubble";
import { Loader2 } from "lucide-react";

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
}

export default function MessageList({ messages, isLoading, error }: MessageListProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const safeMessages = Array.isArray(messages) ? messages : [];

  useEffect(() => {
    if (!listRef.current) {
      return;
    }
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [safeMessages]);

  if (isLoading) {
    return (
      <section className="flex h-[52vh] items-center justify-center bg-muted/30 md:h-[62vh]" aria-live="polite">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Carregando mensagens...
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="flex h-[52vh] items-center justify-center bg-muted/20 px-4 md:h-[62vh]" aria-live="polite">
        <p className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      </section>
    );
  }

  if (safeMessages.length === 0) {
    return (
      <section className="flex h-[52vh] items-center justify-center bg-muted/20 md:h-[62vh]" aria-live="polite">
        <p className="text-sm text-muted-foreground">Nenhuma mensagem ainda. Envie a primeira mensagem para iniciar.</p>
      </section>
    );
  }

  return (
    <section
      ref={listRef}
      className="h-[52vh] space-y-3 overflow-y-auto bg-[#efeae2] p-4 md:h-[62vh]"
      aria-live="polite"
      aria-label="Lista de mensagens"
    >
      {safeMessages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
    </section>
  );
}
