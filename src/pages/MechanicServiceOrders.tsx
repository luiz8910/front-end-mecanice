import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { fetchMechanicServiceOrders } from "@/api/serviceOrders";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDateTime, getThreadStatusLabel, getThreadStatusTone } from "@/lib/mecanice";
import { cn } from "@/lib/utils";
import type { MechanicServiceOrderSummary } from "@/types";
import { ClipboardList } from "lucide-react";

export default function MechanicServiceOrdersPage() {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ["mechanic-service-orders"],
    queryFn: fetchMechanicServiceOrders,
    refetchInterval: 15000,
  });

  const orders = data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Ordens de Serviço</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Propostas enviadas pelas autopecas, ordenadas da mais recente para a mais antiga.
          </p>
        </div>
        <Badge variant="secondary" className="w-fit bg-amber-100 text-amber-900">
          {orders.length} ordem(ns)
        </Badge>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <ClipboardList className="h-12 w-12 text-muted-foreground/40" />
            <p className="mt-4 text-lg font-semibold">Nenhuma ordem de servico encontrada</p>
            <p className="mt-2 max-w-lg text-sm text-muted-foreground">
              Assim que uma proposta for enviada e fechada, ela aparece aqui para consulta detalhada.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <ServiceOrderCard
              key={order.id}
              order={order}
              onOpen={() => navigate(`/service-orders/${order.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ServiceOrderCard({ order, onOpen }: { order: MechanicServiceOrderSummary; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full rounded-2xl border bg-card text-left transition hover:border-amber-300 hover:shadow-md"
    >
      <div className="grid gap-4 p-5 lg:grid-cols-[1.8fr_1fr] lg:items-start">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg font-semibold">{order.title}</p>
            <Badge variant="outline" className={cn(getThreadStatusTone(order.status))}>
              {getThreadStatusLabel(order.status)}
            </Badge>
          </div>
          <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
            <p>{order.workshop_name || "Oficina nao informada"}</p>
            <p>{order.vehicle_summary || "Veiculo nao informado"}</p>
            <p>{order.auto_parts_name || "Autopeca a confirmar"}</p>
            <p>{order.seller_name || "Vendedor a confirmar"}</p>
          </div>
        </div>

        <div className="rounded-xl border bg-muted/20 p-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Resumo</p>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span>Itens</span>
              <span className="font-medium">{order.item_count}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Enviada em</span>
              <span className="font-medium">{formatDateTime(order.submitted_at || order.created_at)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Total</span>
              <span className="font-semibold text-foreground">
                {order.total_amount != null ? formatCurrency(order.total_amount) : "A confirmar"}
              </span>
            </div>
          </div>
          <div className="mt-4 rounded-md border px-3 py-2 text-center text-sm font-medium">
            Abrir ordem
          </div>
        </div>
      </div>
    </button>
  );
}
