import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/mecanice";
import {
  buildOfferSummaryText,
  getOfferDisplayTotal,
  getOfferStatusLabel,
  groupOfferOptionsByRequestedItem,
  isOfferFinalized,
} from "@/lib/quoteThread";
import type { OfferResponse, RequestedItem } from "@/types";

interface OfferResponseCardProps {
  offer: OfferResponse;
  requestedItems: RequestedItem[];
  highlight?: boolean;
}

export default function OfferResponseCard({ offer, requestedItems, highlight = false }: OfferResponseCardProps) {
  const optionGroups = groupOfferOptionsByRequestedItem(offer, requestedItems);
  const finalTotal = getOfferDisplayTotal(offer);
  const finalized = isOfferFinalized(offer);

  return (
    <Card className={highlight ? "border-emerald-300 bg-emerald-50/60" : undefined}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">{offer.seller_shop_name || offer.seller_store?.name || "Autopeça"}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{offer.seller_name || offer.seller_user?.name || "Vendedor não identificado"}</p>
          </div>
          <Badge variant="outline">{getOfferStatusLabel(String(offer.status || ""))}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="font-medium">Resumo da resposta</p>
          <p className="mt-1 text-muted-foreground">{buildOfferSummaryText(offer, requestedItems)}</p>
        </div>

        <div className="space-y-3">
          {optionGroups.map((group) => (
            <div key={group.requestedItemId} className="rounded-xl border bg-background p-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{group.requestedItemLabel}</p>
                <Badge variant="secondary">Solicitado: {group.requestedQuantity}</Badge>
                <Badge variant="outline">{group.options.length} opção(ões)</Badge>
              </div>

              {group.options.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">Nenhuma opção enviada para este item ainda.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {group.options.map((option) => (
                    <div key={String(option.id)} className="rounded-lg border bg-muted/20 px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{option.title || option.description || "Opção sem descrição"}</p>
                        {option.is_final_choice ? <Badge>Escolhida</Badge> : null}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {[option.brand, option.part_number].filter(Boolean).join(" • ") || "Sem marca/código"}
                      </p>
                      <p className="mt-1 text-sm">{option.quantity}x {formatCurrency(option.unit_price)}</p>
                      {option.compatibility_note ? <p className="mt-1 text-sm text-muted-foreground">{option.compatibility_note}</p> : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {finalized && finalTotal != null ? (
          <div className="rounded-lg border bg-emerald-50 px-3 py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-emerald-900">Total do orçamento final</span>
              <span className="text-lg font-bold text-emerald-900">{formatCurrency(finalTotal)}</span>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed bg-muted/20 px-3 py-3 text-sm text-muted-foreground">
            Resposta em aberto: as opções acima ainda não representam um orçamento final consolidado.
          </div>
        )}

        {offer.notes ? (
          <div className="rounded-lg border bg-background p-3 text-sm">
            <p className="font-medium">Observações</p>
            <p className="mt-1 text-muted-foreground">{offer.notes}</p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
