import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Check, DollarSign } from "lucide-react";

export interface PartPricing {
  price: number;
  availability: "IN_STOCK" | "ON_ORDER" | "UNAVAILABLE";
  lead_time?: string;
  notes?: string;
}

interface SelectablePartCardProps {
  partNumber: string;
  description?: string;
  confidence?: number;
  selected: boolean;
  pricing?: PartPricing;
  isManual?: boolean;
  onSelect: () => void;
  onUnselect: () => void;
  onOpenPricing: () => void;
}

const availabilityLabels: Record<string, string> = {
  IN_STOCK: "Em estoque",
  ON_ORDER: "Sob encomenda",
  UNAVAILABLE: "Indisponível",
};

export default function SelectablePartCard({
  partNumber,
  description,
  confidence,
  selected,
  pricing,
  isManual,
  onSelect,
  onUnselect,
  onOpenPricing,
}: SelectablePartCardProps) {
  const handleCardClick = () => {
    if (selected) {
      onOpenPricing();
      return;
    }

    onSelect();
    onOpenPricing();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardClick();
        }
      }}
      className={cn(
        "flex items-center justify-between rounded-md border p-3 cursor-pointer transition-all",
        selected
          ? "border-green-500 bg-green-50 dark:bg-green-950/30 dark:border-green-700 ring-1 ring-green-500/30"
          : "hover:border-muted-foreground/30 hover:bg-muted/50"
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            selected
              ? "border-green-600 bg-green-600 text-white"
              : "border-muted-foreground/40"
          )}
        >
          {selected && <Check className="h-3 w-3" />}
        </div>
        <div className="min-w-0">
          <p className="font-mono text-sm font-medium truncate flex items-center gap-1.5">
            {partNumber}
            {isManual && (
              <Badge variant="secondary" className="text-[9px] px-1 py-0">MANUAL</Badge>
            )}
          </p>
          {description && (
            <p className="text-xs text-muted-foreground truncate">{description}</p>
          )}
          {selected && pricing && (
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge variant="secondary" className="text-[10px] bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                <DollarSign className="h-3 w-3 mr-0.5" />
                R$ {pricing.price.toFixed(2)}
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                {availabilityLabels[pricing.availability]}
              </Badge>
              {pricing.lead_time && (
                <Badge variant="outline" className="text-[10px]">
                  {pricing.lead_time}
                </Badge>
              )}
            </div>
          )}
          {selected && !pricing && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenPricing();
              }}
              className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-medium hover:underline cursor-pointer"
            >
              Clique para definir preço
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {confidence != null && (
          <Badge variant="outline" className="text-[10px]">
            {Math.round(confidence * 100)}%
          </Badge>
        )}
        {selected && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUnselect();
            }}
            className="text-xs text-muted-foreground hover:text-destructive transition-colors px-1"
            title="Remover seleção"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
