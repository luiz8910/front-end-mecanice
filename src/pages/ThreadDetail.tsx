import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { fetchThreadDetail, sendThreadMessage } from "@/api/threads";
import MessageList from "@/components/chat/MessageList";
import ThreadMessageComposer from "@/components/chat/ThreadMessageComposer";
import OfferResponseCard from "@/components/quotes/OfferResponseCard";
import RequestedItemsList from "@/components/quotes/RequestedItemsList";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { buildVehicleLabel, getThreadStatusLabel, getThreadStatusTone, mapThreadMessagesToChat } from "@/lib/mecanice";
import { groupSuggestionsByRequestedItem, normalizeRequestedItems } from "@/lib/quoteThread";
import { cn } from "@/lib/utils";
import { ArrowLeft, GitCompareArrows, MessageSquare, Sparkles } from "lucide-react";

export default function ThreadDetailPage() {
  const { threadId } = useParams<{ threadId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { role } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["thread-detail", threadId],
    queryFn: () => fetchThreadDetail(threadId!),
    enabled: !!threadId,
    refetchInterval: 5000,
  });

  const requestedItems = useMemo(() => normalizeRequestedItems(data?.request), [data?.request]);
  const suggestionGroups = useMemo(() => groupSuggestionsByRequestedItem(data?.suggestions || [], requestedItems), [data?.suggestions, requestedItems]);

  const messageMutation = useMutation({
    mutationFn: (body: string) => sendThreadMessage(threadId!, { type: "text", body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["thread-detail", threadId] });
    },
    onError: (err) => {
      toast({
        title: "Erro ao enviar mensagem",
        description: err instanceof Error ? err.message : "Não foi possível enviar a mensagem.",
        variant: "destructive",
      });
    },
  });

  const chatMessages = useMemo(() => {
    if (!data || !role) {
      return [];
    }

    return mapThreadMessagesToChat(data.messages, role, {
      offers: data.offers,
      requestedItems,
    });
  }, [data, role, requestedItems]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center">
          <p className="text-lg font-semibold">Thread não encontrada</p>
          <Button className="mt-4" variant="outline" onClick={() => navigate("/threads")}>
            Voltar às threads
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/threads")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar às threads
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{data.request.original_description}</h1>
            <Badge variant="outline" className={cn(getThreadStatusTone(data.thread.status))}>
              {getThreadStatusLabel(data.thread.status)}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {buildVehicleLabel([
              data.request.vehicle_brand,
              data.request.vehicle_model,
              data.request.vehicle_year,
              data.request.vehicle_engine,
            ]) || "Veículo não informado"}
          </p>
        </div>
        <Button onClick={() => navigate(`/threads/${data.thread.id}/comparison`)}>
          <GitCompareArrows className="mr-2 h-4 w-4" />
          Comparar respostas
        </Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_1.95fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Resumo da solicitação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Itens solicitados</p>
                <div className="mt-2">
                  <RequestedItemsList items={requestedItems} />
                </div>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Veículo</p>
                <p className="mt-1">{buildVehicleLabel([
                  data.request.vehicle_brand,
                  data.request.vehicle_model,
                  data.request.vehicle_year,
                  data.request.vehicle_engine,
                  data.request.vehicle_version,
                ]) || "Não informado"}</p>
              </div>
              {data.request.vehicle_notes ? (
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Observações</p>
                  <p className="mt-1">{data.request.vehicle_notes}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4" />
                Sugestões
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {suggestionGroups.every((group) => group.suggestions.length === 0) ? (
                <p className="text-sm text-muted-foreground">Nenhuma sugestão retornada ainda.</p>
              ) : suggestionGroups.map((group) => (
                <div key={group.requestedItemId} className="rounded-xl border bg-background p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{group.requestedItemLabel}</p>
                    <Badge variant="secondary">Solicitado: {group.requestedQuantity}</Badge>
                  </div>
                  {group.suggestions.length === 0 ? (
                    <p className="mt-2 text-sm text-muted-foreground">Nenhuma sugestão para este item.</p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {group.suggestions.map((suggestion) => (
                        <div key={String(suggestion.id)} className="rounded-lg border bg-muted/20 px-3 py-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-medium">{suggestion.title || suggestion.description || "Sugestão sem descrição"}</p>
                            {suggestion.confidence != null ? <Badge variant="secondary">{Math.round(suggestion.confidence * 100)}%</Badge> : null}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {[suggestion.brand, suggestion.part_number].filter(Boolean).join(" • ") || "Sem marca/código"}
                          </p>
                          {suggestion.note ? <p className="mt-1 text-sm text-muted-foreground">{suggestion.note}</p> : null}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Respostas recebidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.offers.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhuma resposta enviada ainda.</p>
              ) : data.offers.map((offer) => (
                <OfferResponseCard key={String(offer.id)} offer={offer} requestedItems={requestedItems} />
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageSquare className="h-4 w-4" />
                Conversa da thread
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <MessageList messages={chatMessages} isLoading={false} error={null} />
              <ThreadMessageComposer
                isSending={messageMutation.isPending}
                onSend={async (body) => {
                  await messageMutation.mutateAsync(body);
                }}
                placeholder="Ex.: Pode mandar duas opções de vela e uma de alternador."
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
