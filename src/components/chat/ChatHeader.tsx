import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

interface ChatHeaderProps {
  title: string;
  subtitle: string;
  statusLabel: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function ChatHeader({
  title,
  subtitle,
  statusLabel,
  actionLabel,
  onAction,
}: ChatHeaderProps) {
  return (
    <header className="border-b bg-card px-4 py-3 md:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold">{title}</p>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary" className="gap-1 px-2 py-0.5 font-normal">
              {statusLabel}
            </Badge>
            <span className="truncate">{subtitle}</span>
          </div>
        </div>

        {actionLabel && onAction ? (
          <Button type="button" size="sm" className="gap-2" onClick={onAction}>
            <ArrowUpRight className="h-4 w-4" />
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </header>
  );
}
