import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchQuoteDetail } from "@/api/quotes";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import OfferComparisonBoard from "@/components/quotes/OfferComparisonBoard";
import { ArrowLeft, GitCompareArrows } from "lucide-react";

export default function QuoteComparisonPage() {
  const navigate = useNavigate();
  const { inboxItemId } = useParams<{ inboxItemId: string }>();

  const { data: quote, isLoading } = useQuery({
    queryKey: ["quote-comparison", inboxItemId],
    queryFn: () => fetchQuoteDetail(inboxItemId!),
    enabled: !!inboxItemId,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => navigate("/inbox")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar ao inbox
        </Button>
        <div className="rounded-xl border border-dashed p-10 text-center">
          <p className="text-lg font-semibold">Cotação não encontrada</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Não foi possível carregar a comparação desta thread.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Button variant="ghost" className="w-fit px-0" onClick={() => navigate(`/quotes/${quote.inbox_item_id}`)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar à cotação
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <GitCompareArrows className="h-6 w-6" />
                Comparar ofertas
              </h1>
              <Badge variant="outline">{quote.request_id}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Visão consolidada para revisar preço, prazo e contexto das ofertas recebidas nesta thread.
            </p>
          </div>
        </div>

        <Button onClick={() => navigate(`/quotes/${quote.inbox_item_id}`)}>
          Abrir workspace do vendedor
        </Button>
      </div>

      <OfferComparisonBoard quote={quote} />
    </div>
  );
}
