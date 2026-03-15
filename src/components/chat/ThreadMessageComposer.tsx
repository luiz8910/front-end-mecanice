import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";

interface ThreadMessageComposerProps {
  disabled?: boolean;
  isSending?: boolean;
  onSend: (body: string) => Promise<void>;
  placeholder?: string;
}

export default function ThreadMessageComposer({
  disabled,
  isSending,
  onSend,
  placeholder = "Escreva uma mensagem para esta thread...",
}: ThreadMessageComposerProps) {
  const [value, setValue] = useState("");

  const handleSubmit = async () => {
    const trimmed = value.trim();
    if (!trimmed || disabled || isSending) {
      return;
    }

    await onSend(trimmed);
    setValue("");
  };

  return (
    <div className="space-y-2 rounded-xl border bg-card p-3">
      <Textarea
        placeholder={placeholder}
        value={value}
        disabled={disabled || isSending}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={async (event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            await handleSubmit();
          }
        }}
        rows={3}
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Enter envia. Shift + Enter quebra linha.</p>
        <Button type="button" onClick={handleSubmit} disabled={disabled || isSending || !value.trim()}>
          <Send className="mr-2 h-4 w-4" />
          {isSending ? "Enviando..." : "Enviar mensagem"}
        </Button>
      </div>
    </div>
  );
}
