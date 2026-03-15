import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { fetchInbox } from "@/api/inbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { SellerInboxItem } from "@/types";
import { Search, Inbox as InboxIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getThreadStatusLabel, getThreadStatusTone } from "@/lib/mecanice";

const STATUS_TABS = [
  { label: "Todas", value: "ALL" },
  { label: "Abertas", value: "open" },
  { label: "Aguardando vendedor", value: "awaiting_seller_response" },
  { label: "Oferta recebida", value: "offer_received" },
  { label: "Fechadas", value: "closed" },
];

export default function InboxPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["seller-inbox", statusFilter, search, page],
    queryFn: () =>
      fetchInbox({
        status: statusFilter === "ALL" ? undefined : statusFilter,
        q: search || undefined,
        page,
        page_size: 20,
      }),
    refetchInterval: 10000,
  });

  const items = data?.items || [];
  const total = data?.total || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inbox do vendedor</h1>
        <p className="text-sm text-muted-foreground mt-1">Threads recebidas da oficina e prontas para resposta comercial.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por pedido, peça, oficina ou veículo..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => (
          <Button key={tab.value} variant={statusFilter === tab.value ? "default" : "outline"} onClick={() => {
            setStatusFilter(tab.value);
            setPage(1);
          }}>
            {tab.label}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <InboxIcon className="h-12 w-12 mb-4 opacity-30" />
          <p className="text-lg font-medium">Nenhuma thread encontrada</p>
          <p className="text-sm">{search ? "Tente outro termo de busca." : "Novas solicitações aparecerão aqui."}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <InboxCard key={item.inbox_item_id} item={item} onClick={() => navigate(`/quotes/${item.inbox_item_id}`)} />
          ))}
        </div>
      )}

      {total > 20 ? (
        <div className="flex justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Anterior
          </Button>
          <span className="flex items-center text-sm text-muted-foreground px-3">
            Página {page} de {Math.ceil(total / 20)}
          </span>
          <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(page + 1)}>
            Próxima
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function InboxCard({ item, onClick }: { item: SellerInboxItem; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-xl border bg-card p-4 text-left transition hover:border-primary/30 hover:shadow-sm"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{item.part_description || item.part_number || `Pedido ${item.request_id}`}</p>
            <Badge variant="outline" className={cn(getThreadStatusTone(item.status))}>
              {getThreadStatusLabel(item.status)}
            </Badge>
            {item.has_offer ? <Badge variant="secondary">Oferta em andamento</Badge> : null}
          </div>
          <p className="text-sm text-muted-foreground">{[item.part_number, item.vehicle_summary].filter(Boolean).join(" • ") || "Sem dados adicionais"}</p>
          <p className="text-xs text-muted-foreground">{item.workshop_name || "Oficina não identificada"}</p>
        </div>
        <div className="text-xs text-muted-foreground">
          Atualizada em {new Date(item.last_updated_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
        </div>
      </div>
    </button>
  );
}
