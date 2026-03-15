import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchThreadComparison } from "@/api/threads";
import OfferComparisonBoard from "@/components/quotes/OfferComparisonBoard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";

export default function ThreadComparisonPage() {
  const { threadId } = useParams<{ threadId: string }>();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["thread-comparison", threadId],
    queryFn: () => fetchThreadComparison(threadId!),
    enabled: !!threadId,
    refetchInterval: 10000,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-52" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => navigate("/threads")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar às threads
        </Button>
        <div className="rounded-xl border border-dashed p-10 text-center">
          <p className="text-lg font-semibold">Comparação indisponível</p>
          <p className="mt-2 text-sm text-muted-foreground">Não foi possível carregar as ofertas desta thread.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Button variant="ghost" className="w-fit px-0" onClick={() => navigate(`/threads/${data.thread_id}`)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar à thread
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Comparação de ofertas</h1>
          <p className="mt-1 text-sm text-muted-foreground">Compare as ofertas submetidas para esta solicitação.</p>
        </div>
      </div>

      <OfferComparisonBoard comparison={data} />
    </div>
  );
}
