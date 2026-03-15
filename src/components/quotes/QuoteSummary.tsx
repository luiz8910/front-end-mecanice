import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Receipt, Pencil } from "lucide-react";
import type { PartPricing } from "./SelectablePartCard";

interface SummaryItem {
  partKey: string;
  partNumber: string;
  description?: string;
  pricing: PartPricing;
}

interface QuoteSummaryProps {
  items: SummaryItem[];
  onEditItem: (partKey: string) => void;
}

const availabilityLabels: Record<string, string> = {
  IN_STOCK: "Em estoque",
  ON_ORDER: "Sob encomenda",
  UNAVAILABLE: "Indisponível",
};

export default function QuoteSummary({ items, onEditItem }: QuoteSummaryProps) {
  const total = items.reduce((sum, item) => sum + item.pricing.price, 0);

  return (
    <Card className="border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Receipt className="h-4 w-4" /> Orçamento ({items.length} {items.length === 1 ? "item" : "itens"})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.partKey}
              role="button"
              tabIndex={0}
              onClick={() => onEditItem(item.partKey)}
              onKeyDown={(e) => e.key === "Enter" && onEditItem(item.partKey)}
              className="flex items-center justify-between rounded-md border border-green-200 dark:border-green-800 bg-background p-3 cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <div className="min-w-0">
                <p className="font-mono text-sm font-medium">{item.partNumber}</p>
                {item.description && (
                  <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                )}
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge variant="outline" className="text-[10px]">
                    {availabilityLabels[item.pricing.availability]}
                  </Badge>
                  {item.pricing.lead_time && (
                    <Badge variant="outline" className="text-[10px]">
                      {item.pricing.lead_time}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-semibold text-sm text-green-700 dark:text-green-400">
                  R$ {item.pricing.price.toFixed(2)}
                </span>
                <Pencil className="h-3 w-3 text-muted-foreground" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center mt-4 pt-3 border-t border-green-200 dark:border-green-800">
          <span className="text-sm font-semibold">Total</span>
          <span className="text-lg font-bold text-green-700 dark:text-green-400">
            R$ {total.toFixed(2)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
