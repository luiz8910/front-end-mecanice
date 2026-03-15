import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import {
  addOfferItem,
  createOfferDraft,
  deleteOfferItem,
  fetchSellerInboxDetail,
  submitOffer,
  updateOfferItem,
} from "@/api/seller";
import { updateInboxStatus } from "@/api/inbox";
import { sendThreadMessage } from "@/api/threads";
import MessageList from "@/components/chat/MessageList";
import ThreadMessageComposer from "@/components/chat/ThreadMessageComposer";
import OfferItemDialog, { type OfferItemFormValues } from "@/components/quotes/OfferItemDialog";
import RequestedItemsList from "@/components/quotes/RequestedItemsList";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { buildVehicleLabel, formatCurrency, getThreadStatusLabel, getThreadStatusTone, mapThreadMessagesToChat } from "@/lib/mecanice";
import {
  buildOfferSummaryText,
  calculateOfferItemsTotal,
  getOfferDisplayTotal,
  getOfferStatusLabel,
  groupOfferOptionsByRequestedItem,
  groupSuggestionsByRequestedItem,
  isOfferFinalized,
  normalizeRequestedItems,
  resolveSellerThreadId,
  resolveWorkshopName,
} from "@/lib/quoteThread";
import { cn } from "@/lib/utils";
import type { OfferItem, RequestedItem, SuggestedPart } from "@/types";
import { ArrowLeft, GitCompareArrows, Pencil, Plus, Send, Trash2 } from "lucide-react";

type ItemDialogState =
  | { kind: "manual"; requestedItem: RequestedItem; values: OfferItemFormValues }
  | { kind: "suggested"; requestedItem: RequestedItem | null; suggestion: SuggestedPart; values: OfferItemFormValues }
  | { kind: "edit"; requestedItem: RequestedItem | null; item: OfferItem; values: OfferItemFormValues; lockIdentityFields?: boolean };

function toFormValuesFromSuggestion(suggestion: SuggestedPart, requestedQuantity?: number): OfferItemFormValues {
  return {
    title: suggestion.title || suggestion.description || "",
    brand: suggestion.brand || "",
    partNumber: suggestion.part_number || "",
    quantity: Math.max(1, requestedQuantity || 1),
    unitPrice: 0,
    compatibilityNote: suggestion.note || "",
  };
}

function toFormValuesFromItem(item: OfferItem): OfferItemFormValues {
  return {
    title: item.title || item.description || "",
    brand: item.brand || "",
    partNumber: item.part_number || "",
    quantity: item.quantity,
    unitPrice: item.unit_price || 0,
    compatibilityNote: item.compatibility_note || item.notes || "",
  };
}

function getSubmitLabel(status?: string, finalized?: boolean) {
  if (finalized) {
    return "Atualizar orçamento final";
  }

  if (!status || status.toUpperCase() === "DRAFT") {
    return "Enviar resposta preliminar";
  }

  return "Atualizar resposta enviada";
}

export default function QuoteDetailPage() {
  const { inboxItemId } = useParams<{ inboxItemId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { role } = useAuth();
  const [dialogState, setDialogState] = useState<ItemDialogState | null>(null);
  const [budgetConfirmOpen, setBudgetConfirmOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["seller-inbox-detail", inboxItemId],
    queryFn: () => fetchSellerInboxDetail(inboxItemId!),
    enabled: !!inboxItemId,
    refetchInterval: 5000,
  });

  const requestedItems = useMemo(() => normalizeRequestedItems(data), [data]);
  const suggestionGroups = useMemo(() => groupSuggestionsByRequestedItem(data?.suggestions || [], requestedItems), [data?.suggestions, requestedItems]);
  const currentOfferGroups = useMemo(() => {
    if (!data?.current_offer) {
      return requestedItems.map((item) => ({
        requestedItemId: String(item.id),
        requestedItemLabel: item.description,
        requestedQuantity: item.quantity,
        options: [],
      }));
    }

    return groupOfferOptionsByRequestedItem(data.current_offer, requestedItems);
  }, [data?.current_offer, requestedItems]);

  const threadId = useMemo(() => resolveSellerThreadId(data || {}), [data]);
  const workshopName = useMemo(() => resolveWorkshopName(data || {}), [data]);
  const currentOfferFinalized = isOfferFinalized(data?.current_offer);
  const currentOfferDisplayTotal = getOfferDisplayTotal(data?.current_offer);
  const draftBudgetTotal = useMemo(() => calculateOfferItemsTotal(data?.current_offer), [data?.current_offer]);
  const hasResponseItems = currentOfferGroups.some((group) => group.options.length > 0);
  const isQuoteClosed = String(data?.status || "").toLowerCase() === "closed";

  const chatMessages = useMemo(() => {
    if (!data || !role) {
      return [];
    }

    return mapThreadMessagesToChat(data.messages, role, {
      offers: data.current_offer ? [data.current_offer] : data.offers || [],
      requestedItems,
    });
  }, [data, role, requestedItems]);

  const ensureDraft = async () => {
    if (!data) {
      throw new Error("Thread ainda não carregada.");
    }

    if (data.current_offer) {
      return data.current_offer;
    }

    if (!threadId) {
      throw new Error("Não foi possível identificar o thread_id desta inbox.");
    }

    return createOfferDraft(threadId);
  };

  const refreshDetail = () => queryClient.invalidateQueries({ queryKey: ["seller-inbox-detail", inboxItemId] });

  const messageMutation = useMutation({
    mutationFn: (body: string) => sendThreadMessage(threadId!, { type: "text", body }),
    onSuccess: refreshDetail,
    onError: (err) => {
      toast({
        title: "Erro ao enviar mensagem",
        description: err instanceof Error ? err.message : "Não foi possível enviar a mensagem.",
        variant: "destructive",
      });
    },
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const offer = await ensureDraft();
      if (!offer.items.length && !(offer.groups || []).length) {
        throw new Error("Adicione ao menos uma opção antes de enviar a resposta.");
      }
      return submitOffer(offer.id);
    },
    onSuccess: () => {
      toast({ title: "Resposta enviada", description: "A resposta foi atualizada com sucesso." });
      refreshDetail();
      queryClient.invalidateQueries({ queryKey: ["seller-inbox"] });
    },
    onError: (err) => {
      toast({
        title: "Erro ao enviar resposta",
        description: err instanceof Error ? err.message : "Não foi possível enviar a resposta.",
        variant: "destructive",
      });
    },
  });

  const sendBudgetMutation = useMutation({
    mutationFn: async () => {
      const offer = await ensureDraft();
      if (!offer.items.length && !(offer.groups || []).length) {
        throw new Error("Adicione ao menos um item antes de enviar o orçamento.");
      }

      const offerTotal = calculateOfferItemsTotal(offer);
      if (offerTotal == null) {
        throw new Error("Defina um preço para todos os itens antes de enviar o orçamento final.");
      }

      const submittedOffer = await submitOffer(offer.id);

      try {
        await updateInboxStatus(inboxItemId!, "closed");
      } catch (statusError) {
        throw new Error(
          `A proposta foi enviada, mas a cotação não foi fechada no back-end: ${statusError instanceof Error ? statusError.message : "erro desconhecido"}`,
        );
      }

      return submittedOffer;
    },
    onSuccess: () => {
      setBudgetConfirmOpen(false);
      toast({
        title: "Orçamento enviado",
        description: "A proposta foi enviada com o valor total e a cotação foi fechada.",
      });
      refreshDetail();
      queryClient.invalidateQueries({ queryKey: ["seller-inbox"] });
      queryClient.invalidateQueries({ queryKey: ["mechanic-service-orders"] });
    },
    onError: (err) => {
      const message = err instanceof Error ? err.message : "Não foi possível enviar o orçamento.";
      if (message.includes("A proposta foi enviada")) {
        refreshDetail();
        queryClient.invalidateQueries({ queryKey: ["seller-inbox"] });
      }

      toast({
        title: "Erro ao enviar orçamento",
        description: message,
        variant: "destructive",
      });
    },
  });

  const markAwaitingMutation = useMutation({
    mutationFn: () => updateInboxStatus(inboxItemId!, "awaiting_seller_response"),
    onSuccess: () => {
      toast({ title: "Status atualizado", description: "A thread foi marcada como aguardando resposta do vendedor." });
      refreshDetail();
      queryClient.invalidateQueries({ queryKey: ["seller-inbox"] });
    },
    onError: (err) => {
      toast({
        title: "Erro ao atualizar status",
        description: err instanceof Error ? err.message : "Não foi possível atualizar o status.",
        variant: "destructive",
      });
    },
  });

  const handleSaveItem = async (values: OfferItemFormValues) => {
    if (!data) {
      return;
    }

    if (dialogState?.kind === "edit") {
      const offer = data.current_offer;
      if (!offer) {
        throw new Error("Nenhuma resposta carregada para edição.");
      }

      await updateOfferItem(offer.id, dialogState.item.id, {
        requested_item_id: dialogState.requestedItem?.id ?? dialogState.item.requested_item_id ?? null,
        title: values.title,
        brand: values.brand || null,
        part_number: values.partNumber || null,
        quantity: values.quantity,
        unit_price: values.unitPrice,
        compatibility_note: values.compatibilityNote || null,
      });
    } else {
      const offer = await ensureDraft();

      if (dialogState?.kind === "suggested") {
        await addOfferItem(offer.id, {
          source_type: "suggested",
          suggested_part_id: dialogState.suggestion.id,
          requested_item_id: dialogState.requestedItem?.id ?? dialogState.suggestion.requested_item_id ?? null,
          title: values.title,
          brand: values.brand || null,
          part_number: values.partNumber || null,
          quantity: values.quantity,
          unit_price: values.unitPrice,
          compatibility_note: values.compatibilityNote || null,
        });
      } else if (dialogState?.kind === "manual") {
        await addOfferItem(offer.id, {
          source_type: "manual",
          requested_item_id: dialogState.requestedItem.id,
          title: values.title,
          brand: values.brand || null,
          part_number: values.partNumber || null,
          quantity: values.quantity,
          unit_price: values.unitPrice,
          compatibility_note: values.compatibilityNote || null,
        });
      }
    }

    await refreshDetail();
    queryClient.invalidateQueries({ queryKey: ["seller-inbox"] });
  };

  const handleDeleteItem = async (item: OfferItem) => {
    if (!data?.current_offer) {
      return;
    }

    try {
      await deleteOfferItem(data.current_offer.id, item.id);
      toast({ title: "Opção removida", description: "A opção foi removida da resposta." });
      refreshDetail();
      queryClient.invalidateQueries({ queryKey: ["seller-inbox"] });
    } catch (err) {
      toast({
        title: "Erro ao remover opção",
        description: err instanceof Error ? err.message : "Não foi possível remover a opção.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center">
          <p className="text-lg font-semibold">Inbox item não encontrado</p>
          <Button className="mt-4" variant="outline" onClick={() => navigate("/inbox")}>
            Voltar à inbox
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/inbox")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar à inbox
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{data.part_description || data.part_number || `Pedido ${data.request_id}`}</h1>
            <Badge variant="outline" className={cn(getThreadStatusTone(data.status))}>
              {getThreadStatusLabel(data.status)}
            </Badge>
            {data.current_offer ? <Badge variant="secondary">{getOfferStatusLabel(String(data.current_offer.status || "draft"))}</Badge> : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {buildVehicleLabel([
              data.vehicle_summary,
              data.vehicle?.brand,
              data.vehicle?.model,
              data.vehicle?.year,
            ]) || "Veículo não informado"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {threadId ? (
            <Button variant="outline" onClick={() => navigate(`/threads/${threadId}/comparison`)}>
              <GitCompareArrows className="mr-2 h-4 w-4" />
              Comparação
            </Button>
          ) : null}
          {data.status === "open" ? (
            <Button variant="outline" onClick={() => markAwaitingMutation.mutate()} disabled={markAwaitingMutation.isPending}>
              Marcar em análise
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_1.95fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Resumo da solicitação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Oficina</p>
                <p className="mt-1">{workshopName || "Não informada"}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Itens solicitados</p>
                <div className="mt-2">
                  <RequestedItemsList items={requestedItems} />
                </div>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Mensagem original</p>
                <p className="mt-1">{data.original_message || "Sem mensagem original"}</p>
              </div>
              {data.notes ? (
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Observações</p>
                  <p className="mt-1">{data.notes}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Sugestões e opções por item</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {suggestionGroups.map((group) => {
                const requestedItem = requestedItems.find((item) => String(item.id) === group.requestedItemId) || null;

                return (
                  <div key={group.requestedItemId} className="rounded-xl border bg-background p-3">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium">{group.requestedItemLabel}</p>
                          <Badge variant="secondary">Solicitado: {group.requestedQuantity}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">O vendedor pode enviar uma ou mais opções para este item.</p>
                      </div>
                      {requestedItem ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDialogState({
                            kind: "manual",
                            requestedItem,
                            values: {
                              title: "",
                              brand: "",
                              partNumber: "",
                              quantity: requestedItem.quantity,
                              unitPrice: 0,
                              compatibilityNote: "",
                            },
                          })}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Opção manual
                        </Button>
                      ) : null}
                    </div>

                    {group.suggestions.length === 0 ? (
                      <p className="mt-3 text-sm text-muted-foreground">Nenhuma sugestão para este item.</p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {group.suggestions.map((suggestion) => (
                          <div key={String(suggestion.id)} className="rounded-lg border bg-muted/20 px-3 py-2">
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-medium">{suggestion.title || suggestion.description || "Sugestão sem descrição"}</p>
                                  {suggestion.confidence != null ? <Badge variant="secondary">{Math.round(suggestion.confidence * 100)}%</Badge> : null}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {[suggestion.brand, suggestion.part_number].filter(Boolean).join(" • ") || "Sem marca/código"}
                                </p>
                                {suggestion.note ? <p className="mt-1 text-sm text-muted-foreground">{suggestion.note}</p> : null}
                              </div>
                              <Button
                                size="sm"
                                onClick={() => setDialogState({
                                  kind: "suggested",
                                  requestedItem,
                                  suggestion,
                                  values: toFormValuesFromSuggestion(suggestion, group.requestedQuantity),
                                })}
                              >
                                Usar como opção
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Resposta atual</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.current_offer ? (
                <div className="rounded-xl border bg-background p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{getOfferStatusLabel(String(data.current_offer.status || "draft"))}</p>
                    <Badge variant="outline">{currentOfferGroups.reduce((count, group) => count + group.options.length, 0)} opção(ões)</Badge>
                  </div>
                  <p className="mt-2 text-muted-foreground">{buildOfferSummaryText(data.current_offer, requestedItems)}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Ainda não há resposta montada para esta thread.</p>
              )}

              {currentOfferGroups.map((group) => {
                const requestedItem = requestedItems.find((item) => String(item.id) === group.requestedItemId) || null;

                return (
                  <div key={group.requestedItemId} className="rounded-xl border bg-background p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{group.requestedItemLabel}</p>
                      <Badge variant="secondary">Solicitado: {group.requestedQuantity}</Badge>
                      <Badge variant="outline">{group.options.length} opção(ões)</Badge>
                    </div>

                    {group.options.length === 0 ? (
                      <p className="mt-3 text-sm text-muted-foreground">Nenhuma opção cadastrada para este item ainda.</p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {group.options.map((item) => (
                          <div key={String(item.id)} className="rounded-lg border bg-muted/20 p-3">
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-medium">{item.title || item.description || "Opção sem descrição"}</p>
                                  <Badge variant="outline">{item.source_type}</Badge>
                                  {item.is_final_choice ? <Badge>Escolhida</Badge> : null}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {[item.brand, item.part_number].filter(Boolean).join(" • ") || "Sem marca/código"}
                                </p>
                                <p className="mt-1 text-sm">{item.quantity}x {formatCurrency(item.unit_price)}</p>
                                {item.compatibility_note ? <p className="mt-1 text-sm text-muted-foreground">{item.compatibility_note}</p> : null}
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="icon"
                                  variant="outline"
                                  onClick={() => setDialogState({
                                    kind: "edit",
                                    requestedItem,
                                    item,
                                    values: toFormValuesFromItem(item),
                                    lockIdentityFields: item.source_type === "suggested",
                                  })}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button size="icon" variant="outline" onClick={() => handleDeleteItem(item)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {currentOfferFinalized && currentOfferDisplayTotal != null ? (
                <div className="rounded-xl border bg-emerald-50 px-3 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-emerald-900">Total do orçamento final</span>
                    <span className="text-lg font-bold text-emerald-900">{formatCurrency(currentOfferDisplayTotal)}</span>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed bg-muted/20 px-3 py-3 text-sm text-muted-foreground">
                  {draftBudgetTotal != null
                    ? `Valor atual dos itens cadastrados: ${formatCurrency(draftBudgetTotal)}`
                    : "Preencha o preço de todas as opções para liberar o envio do orçamento final."}
                </div>
              )}

              {isQuoteClosed ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-950">
                  Esta cotação já foi fechada. Para alterar o fluxo no futuro, será necessário reabrir pelo back-end.
                </div>
              ) : null}

              <div className="grid gap-3 md:grid-cols-2">
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={submitMutation.isPending || sendBudgetMutation.isPending || !hasResponseItems || isQuoteClosed}
                  onClick={() => submitMutation.mutate()}
                >
                  <Send className="mr-2 h-4 w-4" />
                  {submitMutation.isPending ? "Atualizando resposta..." : getSubmitLabel(String(data.current_offer?.status || "draft"), currentOfferFinalized)}
                </Button>

                <Button
                  className="w-full"
                  disabled={submitMutation.isPending || sendBudgetMutation.isPending || draftBudgetTotal == null || !hasResponseItems || isQuoteClosed}
                  onClick={() => setBudgetConfirmOpen(true)}
                >
                  <Send className="mr-2 h-4 w-4" />
                  {sendBudgetMutation.isPending
                    ? "Enviando orçamento..."
                    : `Enviar Orçamento${draftBudgetTotal != null ? ` • ${formatCurrency(draftBudgetTotal)}` : ""}`}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Conversa da thread</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <MessageList messages={chatMessages} isLoading={false} error={null} />
              <ThreadMessageComposer
                disabled={!threadId}
                isSending={messageMutation.isPending}
                onSend={async (body) => {
                  await messageMutation.mutateAsync(body);
                }}
                placeholder="Ex.: Enviei 2 opções para vela e 1 para alternador."
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {dialogState ? (
        <OfferItemDialog
          open={!!dialogState}
          onOpenChange={(open) => {
            if (!open) {
              setDialogState(null);
            }
          }}
          title={
            dialogState.kind === "edit"
              ? "Editar opção da resposta"
              : dialogState.kind === "suggested"
                ? "Adicionar sugestão como opção"
                : "Adicionar opção manual"
          }
          description={
            dialogState.kind === "edit"
              ? "Atualize quantidade, preço e observações desta opção."
              : dialogState.kind === "suggested"
                ? "Defina quantidade, preço e observações para incluir esta sugestão na resposta."
                : "Cadastre uma nova opção manual para o item solicitado."
          }
          initialValues={dialogState.values}
          lockIdentityFields={dialogState.kind === "suggested" || dialogState.lockIdentityFields}
          onSave={handleSaveItem}
        />
      ) : null}

      <AlertDialog open={budgetConfirmOpen} onOpenChange={setBudgetConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Enviar Orçamento</AlertDialogTitle>
            <AlertDialogDescription>
              O orçamento final será enviado com o valor total dos itens e esta cotação será fechada para o vendedor.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="rounded-xl border bg-muted/20 p-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span>Itens na proposta</span>
              <span className="font-medium">{data.current_offer?.items.length || 0}</span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span>Total do orçamento</span>
              <span className="text-base font-semibold">
                {draftBudgetTotal != null ? formatCurrency(draftBudgetTotal) : "Nao disponivel"}
              </span>
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={sendBudgetMutation.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={sendBudgetMutation.isPending || draftBudgetTotal == null}
              onClick={(event) => {
                event.preventDefault();
                void sendBudgetMutation.mutateAsync();
              }}
            >
              {sendBudgetMutation.isPending ? "Enviando..." : "Confirmar envio"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
