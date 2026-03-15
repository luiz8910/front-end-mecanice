import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ConversationSection } from "@/types/chat";

interface ConversationSidebarProps {
  sections: ConversationSection[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  onPrimaryAction: () => void;
  primaryActionLabel: string;
}

export default function ConversationSidebar({
  sections,
  activeConversationId,
  onSelectConversation,
  onPrimaryAction,
  primaryActionLabel,
}: ConversationSidebarProps) {
  return (
    <aside className="w-full border-b bg-card p-3 md:w-[280px] md:border-b-0 md:border-r md:p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">Threads de cotação</p>
          <p className="text-xs text-muted-foreground">Histórico operacional ligado à inbox real</p>
        </div>
        <Button type="button" size="sm" className="gap-1" onClick={onPrimaryAction}>
          <Plus className="h-4 w-4" />
          {primaryActionLabel}
        </Button>
      </div>

      <div className="space-y-3">
        {sections.map((section) => (
          <section key={section.id} className="space-y-2">
            <p className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{section.title}</p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const selected = item.id === activeConversationId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectConversation(item.id)}
                    className={cn(
                      "w-full rounded-md border px-3 py-2 text-left transition-colors",
                      selected
                        ? "border-primary/40 bg-primary/5"
                        : "border-border bg-background hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium">{item.title}</p>
                      <span className={cn("h-2 w-2 rounded-full", item.status === "online" ? "bg-emerald-500" : "bg-muted-foreground")} />
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </aside>
  );
}
