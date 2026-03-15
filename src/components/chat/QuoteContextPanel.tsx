import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { QuoteContextData } from "@/types/chat";

interface QuoteContextPanelProps {
  contextData: QuoteContextData | null;
}

function ContextRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-sm text-foreground">{value}</p>
    </div>
  );
}

export default function QuoteContextPanel({ contextData }: QuoteContextPanelProps) {
  if (!contextData) {
    return (
      <Card>
        <CardHeader className="pb-1">
          <CardTitle className="text-sm">Resumo da cotação</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-xs text-muted-foreground">
            Selecione uma cotação na lateral para ver o resumo operacional.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-1">
        <CardTitle className="text-sm">Resumo da cotação</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="secondary" className="font-medium">{contextData.statusLabel}</Badge>
          <Badge variant="outline">{contextData.requestId}</Badge>
          {contextData.latestSummary && <span className="text-muted-foreground">{contextData.latestSummary}</span>}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <ContextRow label="Vendedor" value={contextData.vendorLabel} />
          <ContextRow label="Oficina" value={contextData.workshopLabel} />
          <ContextRow label="Peça" value={contextData.partLabel} />
          <ContextRow label="Veículo" value={contextData.vehicleLabel || "Não informado"} />
        </div>
      </CardContent>
    </Card>
  );
}
