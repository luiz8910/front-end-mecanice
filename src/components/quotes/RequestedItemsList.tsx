import { Badge } from "@/components/ui/badge";
import type { RequestedItem } from "@/types";

interface RequestedItemsListProps {
  items: RequestedItem[];
  emptyLabel?: string;
}

export default function RequestedItemsList({ items, emptyLabel = "Nenhum item solicitado informado." }: RequestedItemsListProps) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={String(item.id)} className="rounded-lg border bg-background px-3 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{item.description}</p>
            <Badge variant="secondary">Qtd. {item.quantity}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {item.part_number ? `Código ${item.part_number}` : "Sem part number"}
          </p>
          {item.notes ? <p className="mt-2 text-sm text-muted-foreground">{item.notes}</p> : null}
        </div>
      ))}
    </div>
  );
}
