import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import OfferResponseCard from "@/components/quotes/OfferResponseCard";
import RequestedItemsList from "@/components/quotes/RequestedItemsList";
import { formatOfferCurrency, getBestOfferPrice } from "@/components/quotes/offerComparison";
import { buildVehicleLabel } from "@/lib/mecanice";
import { getOfferDisplayTotal, normalizeRequestedItems } from "@/lib/quoteThread";
import type { OfferResponse, ThreadComparisonResponse } from "@/types";
import { GitCompareArrows, PackageSearch } from "lucide-react";

interface OfferComparisonBoardProps {
  comparison: ThreadComparisonResponse;
}

function toOfferResponse(threadId: string | number, offer: ThreadComparisonResponse["offers"][number]): OfferResponse {
  return {
    id: offer.offer_id,
    thread_id: threadId,
    seller_id: offer.seller_id,
    seller_shop_id: offer.seller_shop_id,
    status: offer.status,
    notes: offer.notes,
    total_amount: offer.total_amount,
    final_total: offer.final_total,
    summary_text: offer.summary_text,
    created_at: offer.submitted_at || "",
    updated_at: offer.submitted_at || "",
    submitted_at: offer.submitted_at,
    seller_name: offer.seller_name,
    seller_shop_name: offer.seller_shop_name,
    items: offer.items,
    groups: offer.groups,
  };
}

export default function OfferComparisonBoard({ comparison }: OfferComparisonBoardProps) {
  const requestedItems = normalizeRequestedItems(comparison.request);
  const offerCards = comparison.offers.map((offer) => toOfferResponse(comparison.thread_id, offer));
  const finalPriceEntries = offerCards
    .map((offer) => ({ offer, displayTotal: getOfferDisplayTotal(offer) }))
    .filter((entry): entry is { offer: OfferResponse; displayTotal: number } => entry.displayTotal != null);

  const bestPrice = getBestOfferPrice(
    finalPriceEntries.map((entry) => ({
      offer_id: String(entry.offer.id),
      price: entry.displayTotal,
      currency: "BRL",
      availability: "IN_STOCK",
      created_at: entry.offer.submitted_at || entry.offer.updated_at || entry.offer.created_at,
    }))
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1.15fr_1.85fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <PackageSearch className="h-4 w-4" />
              Resumo do pedido
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Descrição original</p>
              <p className="mt-1 font-medium">{comparison.request.original_description}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Itens solicitados</p>
              <div className="mt-2">
                <RequestedItemsList items={requestedItems} />
              </div>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Veículo</p>
              <p className="mt-1">
                {buildVehicleLabel([
                  comparison.request.vehicle_brand,
                  comparison.request.vehicle_model,
                  comparison.request.vehicle_year,
                  comparison.request.vehicle_engine,
                  comparison.request.vehicle_version,
                ]) || "Não informado"}
              </p>
            </div>
            {comparison.request.vehicle_notes ? (
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Observações</p>
                <p className="mt-1">{comparison.request.vehicle_notes}</p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <GitCompareArrows className="h-4 w-4" />
              Panorama das respostas
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border bg-background p-4">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Respostas recebidas</p>
              <p className="mt-3 text-2xl font-bold">{comparison.offers.length}</p>
            </div>
            <div className="rounded-lg border bg-background p-4">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Melhor orçamento final</p>
              <p className="mt-3 text-base font-semibold">
                {bestPrice != null ? formatOfferCurrency(bestPrice) : "Ainda não há orçamento final"}
              </p>
            </div>
            <div className="rounded-lg border bg-background p-4">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Status do pedido</p>
              <div className="mt-3">
                <Badge variant="outline">{comparison.request.status}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {offerCards.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center">
            <p className="text-base font-semibold">Nenhuma resposta enviada ainda</p>
            <p className="mt-2 text-sm text-muted-foreground">Assim que os vendedores responderem item por item, a comparação aparecerá aqui.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {offerCards.map((offer) => {
            const displayTotal = getOfferDisplayTotal(offer);
            const isBestPrice = bestPrice != null && displayTotal === bestPrice;

            return (
              <OfferResponseCard
                key={String(offer.id)}
                offer={offer}
                requestedItems={requestedItems}
                highlight={isBestPrice}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
