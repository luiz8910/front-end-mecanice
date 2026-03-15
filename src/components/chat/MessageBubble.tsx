import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { ChatMessage } from "@/types/chat";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: ChatMessage;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isOutgoing = message.direction === "outgoing";

  return (
    <article
      className={cn("max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm md:max-w-[70%]", {
        "ml-auto rounded-br-sm bg-green-100 text-green-950": isOutgoing,
        "mr-auto rounded-bl-sm bg-card text-card-foreground": !isOutgoing,
      })}
      aria-label={isOutgoing ? "Mensagem enviada" : "Mensagem recebida"}
    >
      <p className="whitespace-pre-line">{message.body}</p>
      <time className="mt-1 block text-right text-[11px] text-muted-foreground">
        {format(new Date(message.sentAt), "HH:mm", { locale: ptBR })}
      </time>
    </article>
  );
}
