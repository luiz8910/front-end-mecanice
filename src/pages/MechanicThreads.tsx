import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createThread, fetchThreads } from "@/api/threads";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import RequestedItemsList from "@/components/quotes/RequestedItemsList";
import { useToast } from "@/hooks/use-toast";
import { buildVehicleLabel, getThreadStatusLabel, getThreadStatusTone } from "@/lib/mecanice";
import { cn } from "@/lib/utils";
import type { CreateThreadPayload, RequestedItemInput, ThreadStatus } from "@/types";
import { CarFront, GitCompareArrows, MessageSquare, PlusCircle, Trash2 } from "lucide-react";

const STATUS_OPTIONS: Array<{ label: string; value: "ALL" | ThreadStatus }> = [
  { label: "Todas", value: "ALL" },
  { label: "Abertas", value: "open" },
  { label: "Aguardando vendedor", value: "awaiting_seller_response" },
  { label: "Resposta recebida", value: "offer_received" },
  { label: "Fechadas", value: "closed" },
];

interface RequestedItemDraft {
  id: string;
  description: string;
  partNumber: string;
  quantity: number;
  notes: string;
}

interface ThreadFormState {
  original_description: string;
  vehicle_plate: string;
  vehicle_brand: string;
  vehicle_model: string;
  vehicle_year: string;
  vehicle_engine: string;
  vehicle_version: string;
  vehicle_notes: string;
  generate_suggestions: boolean;
}

function createRequestedItemDraft(index: number): RequestedItemDraft {
  return {
    id: `item-${Date.now()}-${index}`,
    description: "",
    partNumber: "",
    quantity: 1,
    notes: "",
  };
}

const INITIAL_FORM: ThreadFormState = {
  original_description: "",
  vehicle_plate: "",
  vehicle_brand: "",
  vehicle_model: "",
  vehicle_year: "",
  vehicle_engine: "",
  vehicle_version: "",
  vehicle_notes: "",
  generate_suggestions: true,
};

export default function MechanicThreadsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [status, setStatus] = useState<"ALL" | ThreadStatus>("ALL");
  const [showComposer, setShowComposer] = useState(false);
  const [form, setForm] = useState<ThreadFormState>(INITIAL_FORM);
  const [requestedItems, setRequestedItems] = useState<RequestedItemDraft[]>([createRequestedItemDraft(1)]);

  const { data, isLoading } = useQuery({
    queryKey: ["threads", status],
    queryFn: () => fetchThreads({ status: status === "ALL" ? undefined : status, limit: 20, offset: 0 }),
    refetchInterval: 10000,
  });

  const validRequestedItems = useMemo(() => requestedItems
    .map<RequestedItemInput | null>((item) => {
      const description = item.description.trim();
      if (!description) {
        return null;
      }

      return {
        description,
        part_number: item.partNumber.trim() || undefined,
        quantity: Math.max(1, Number(item.quantity) || 1),
        notes: item.notes.trim() || undefined,
      };
    })
    .filter((item): item is RequestedItemInput => item !== null), [requestedItems]);

  const createMutation = useMutation({
    mutationFn: () => {
      const fallbackDescription = validRequestedItems.map((item) => item.description).join("; ");
      const payload: CreateThreadPayload = {
        original_description: form.original_description.trim() || fallbackDescription,
        part_number: validRequestedItems[0]?.part_number,
        requested_items_count: validRequestedItems.length,
        requested_items: validRequestedItems,
        vehicle_plate: form.vehicle_plate.trim(),
        vehicle_brand: form.vehicle_brand.trim(),
        vehicle_model: form.vehicle_model.trim(),
        vehicle_year: form.vehicle_year.trim(),
        vehicle_engine: form.vehicle_engine.trim(),
        vehicle_version: form.vehicle_version.trim(),
        vehicle_notes: form.vehicle_notes.trim(),
        generate_suggestions: form.generate_suggestions,
      };

      return createThread(payload);
    },
    onSuccess: (response) => {
      toast({ title: "Thread criada", description: "A solicitação foi registrada com sucesso." });
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      setForm(INITIAL_FORM);
      setRequestedItems([createRequestedItemDraft(1)]);
      setShowComposer(false);
      navigate(`/threads/${response.thread.id}`);
    },
    onError: (err) => {
      toast({
        title: "Erro ao criar thread",
        description: err instanceof Error ? err.message : "Não foi possível criar a thread.",
        variant: "destructive",
      });
    },
  });

  const threads = data ?? [];
  const canSubmit = validRequestedItems.length > 0;

  const previewItems = validRequestedItems.map((item, index) => ({
    id: String(index + 1),
    description: item.description,
    part_number: item.part_number ?? null,
    quantity: item.quantity,
    notes: item.notes ?? null,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Threads do mecânico</h1>
          <p className="mt-1 text-sm text-muted-foreground">Abra uma única cotação com múltiplos itens e acompanhe as respostas das autopeças.</p>
        </div>
        <Button onClick={() => setShowComposer((value) => !value)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          {showComposer ? "Fechar formulário" : "Nova thread"}
        </Button>
      </div>

      {showComposer ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nova solicitação</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid gap-2">
              <Label htmlFor="original_description">Mensagem inicial da thread</Label>
              <Textarea
                id="original_description"
                value={form.original_description}
                onChange={(event) => setForm((prev) => ({ ...prev, original_description: event.target.value }))}
                rows={3}
                placeholder="Opcional. Ex.: Cliente precisa das peças para hoje e aceita marcas equivalentes."
              />
            </div>

            <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">Itens solicitados</h2>
                  <p className="text-xs text-muted-foreground">Adicione todos os itens desta cotação na mesma thread.</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRequestedItems((prev) => [...prev, createRequestedItemDraft(prev.length + 1)])}
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar item
                </Button>
              </div>

              <div className="space-y-4">
                {requestedItems.map((item, index) => (
                  <div key={item.id} className="rounded-xl border bg-background p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="font-medium">Item {index + 1}</p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={requestedItems.length === 1}
                        onClick={() => setRequestedItems((prev) => prev.filter((current) => current.id !== item.id))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-[2fr_1fr_120px]">
                      <div className="grid gap-2">
                        <Label htmlFor={`item-description-${item.id}`}>Descrição</Label>
                        <Input
                          id={`item-description-${item.id}`}
                          value={item.description}
                          placeholder="Ex.: Vela de ignição"
                          onChange={(event) => setRequestedItems((prev) => prev.map((current) => current.id === item.id ? { ...current, description: event.target.value } : current))}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor={`item-part-number-${item.id}`}>Part number</Label>
                        <Input
                          id={`item-part-number-${item.id}`}
                          value={item.partNumber}
                          placeholder="Opcional"
                          onChange={(event) => setRequestedItems((prev) => prev.map((current) => current.id === item.id ? { ...current, partNumber: event.target.value } : current))}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor={`item-quantity-${item.id}`}>Quantidade</Label>
                        <Input
                          id={`item-quantity-${item.id}`}
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(event) => setRequestedItems((prev) => prev.map((current) => current.id === item.id ? { ...current, quantity: Number(event.target.value) || 1 } : current))}
                        />
                      </div>
                    </div>

                    <div className="mt-4 grid gap-2">
                      <Label htmlFor={`item-notes-${item.id}`}>Observações do item</Label>
                      <Textarea
                        id={`item-notes-${item.id}`}
                        value={item.notes}
                        rows={2}
                        placeholder="Opcional. Ex.: Aceita similar ou precisa com pronta entrega."
                        onChange={(event) => setRequestedItems((prev) => prev.map((current) => current.id === item.id ? { ...current, notes: event.target.value } : current))}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="vehicle_plate">Placa</Label>
                <Input id="vehicle_plate" value={form.vehicle_plate} onChange={(event) => setForm((prev) => ({ ...prev, vehicle_plate: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="vehicle_brand">Marca</Label>
                <Input id="vehicle_brand" value={form.vehicle_brand} onChange={(event) => setForm((prev) => ({ ...prev, vehicle_brand: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="vehicle_model">Modelo</Label>
                <Input id="vehicle_model" value={form.vehicle_model} onChange={(event) => setForm((prev) => ({ ...prev, vehicle_model: event.target.value }))} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="vehicle_year">Ano</Label>
                <Input id="vehicle_year" value={form.vehicle_year} onChange={(event) => setForm((prev) => ({ ...prev, vehicle_year: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="vehicle_engine">Motor</Label>
                <Input id="vehicle_engine" value={form.vehicle_engine} onChange={(event) => setForm((prev) => ({ ...prev, vehicle_engine: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="vehicle_version">Versão</Label>
                <Input id="vehicle_version" value={form.vehicle_version} onChange={(event) => setForm((prev) => ({ ...prev, vehicle_version: event.target.value }))} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-[1.8fr_1fr]">
              <div className="grid gap-2">
                <Label htmlFor="vehicle_notes">Observações do veículo</Label>
                <Textarea id="vehicle_notes" value={form.vehicle_notes} onChange={(event) => setForm((prev) => ({ ...prev, vehicle_notes: event.target.value }))} rows={3} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="generate_suggestions">Sugestões automáticas</Label>
                <select
                  id="generate_suggestions"
                  value={form.generate_suggestions ? "yes" : "no"}
                  onChange={(event) => setForm((prev) => ({ ...prev, generate_suggestions: event.target.value === "yes" }))}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="yes">Gerar sugestões</option>
                  <option value="no">Criar sem sugestões</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border bg-background p-4">
              <div>
                <h2 className="text-sm font-semibold">Prévia dos itens da thread</h2>
                <p className="text-xs text-muted-foreground">A thread vai compartilhar o mesmo veículo para todos os itens abaixo.</p>
              </div>
              <RequestedItemsList items={previewItems} emptyLabel="Adicione pelo menos um item válido para criar a thread." />
            </div>

            <div className="flex justify-end">
              <Button onClick={() => createMutation.mutate()} disabled={!canSubmit || createMutation.isPending}>
                {createMutation.isPending ? "Criando..." : "Criar thread"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map((option) => (
          <Button key={option.value} variant={status === option.value ? "default" : "outline"} onClick={() => setStatus(option.value)}>
            {option.label}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-28 rounded-xl" />)}
        </div>
      ) : threads.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <p className="text-lg font-semibold">Nenhuma thread encontrada</p>
            <p className="mt-2 text-sm text-muted-foreground">Crie uma nova solicitação para iniciar o fluxo de cotação.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {threads.map((thread) => (
            <button
              key={thread.id}
              type="button"
              onClick={() => navigate(`/threads/${thread.id}`)}
              className="w-full rounded-xl border bg-card p-4 text-left transition hover:border-primary/30 hover:shadow-sm"
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{thread.original_description}</p>
                    <Badge variant="outline" className={cn(getThreadStatusTone(thread.status))}>
                      {getThreadStatusLabel(thread.status)}
                    </Badge>
                    <Badge variant="secondary">{thread.requested_items_count} item(ns)</Badge>
                    <Badge variant="secondary">{thread.submitted_offer_count} resposta(s)</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{thread.part_number || "Sem part number principal"}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><CarFront className="h-3.5 w-3.5" />{buildVehicleLabel([thread.vehicle_brand, thread.vehicle_model, thread.vehicle_year]) || "Veículo não informado"}</span>
                    <span className="inline-flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" />{thread.workshop_name}</span>
                    <span className="inline-flex items-center gap-1"><GitCompareArrows className="h-3.5 w-3.5" />{thread.request_status}</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Atualizada em {new Date(thread.updated_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
