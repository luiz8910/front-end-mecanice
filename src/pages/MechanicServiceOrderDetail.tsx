import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { fetchMechanicServiceOrderDetail } from "@/api/serviceOrders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDateTime, getThreadStatusLabel, getThreadStatusTone } from "@/lib/mecanice";
import { cn } from "@/lib/utils";
import { ArrowLeft, Phone, MapPin, UserRound, Wrench } from "lucide-react";

export default function MechanicServiceOrderDetailPage() {
  const { serviceOrderId } = useParams<{ serviceOrderId: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery({
    queryKey: ["mechanic-service-order", serviceOrderId],
    queryFn: () => fetchMechanicServiceOrderDetail(serviceOrderId!),
    enabled: !!serviceOrderId,
    refetchInterval: 15000,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-56 w-full rounded-3xl" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center">
          <p className="text-lg font-semibold">Ordem de servico indisponivel</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Nao foi possivel carregar os detalhes da proposta."}
          </p>
          <Button className="mt-4" variant="outline" onClick={() => navigate("/service-orders")}>
            Voltar para Ordens de Servico
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/service-orders")}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Voltar para Ordens de Servico
      </Button>

      <section className="overflow-hidden rounded-[28px] border bg-card shadow-sm">
        <div className="border-b bg-[linear-gradient(135deg,rgba(120,53,15,0.08),rgba(245,158,11,0.12))] px-6 py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-900">
                  <Wrench className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Ordem de servico</p>
                  <h1 className="text-2xl font-bold">{data.auto_parts.name || "Autopeca"}</h1>
                </div>
              </div>

              <div className="grid gap-3 text-sm md:grid-cols-2">
                <InfoBlock label="Vendedor" value={data.seller.name || "Nao informado"} icon={<UserRound className="h-4 w-4" />} />
                <InfoBlock label="Data da cotacao" value={formatDateTime(data.submitted_at || data.created_at)} />
                <InfoBlock label="Telefone" value={data.seller.phone || data.auto_parts.phone || "Nao informado"} icon={<Phone className="h-4 w-4" />} />
                <InfoBlock label="Endereco" value={data.auto_parts.address || "Nao informado"} icon={<MapPin className="h-4 w-4" />} />
              </div>
            </div>

            <div className="rounded-2xl border bg-background/90 p-4 lg:min-w-72">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge variant="outline" className={cn(getThreadStatusTone(data.status))}>
                  {getThreadStatusLabel(data.status)}
                </Badge>
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span>Oficina</span>
                  <span className="font-medium">{data.workshop_name || "Nao informada"}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Veiculo</span>
                  <span className="max-w-[14rem] text-right font-medium">{data.vehicle_summary || "Nao informado"}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Total</span>
                  <span className="text-lg font-bold text-foreground">
                    {data.total_amount != null ? formatCurrency(data.total_amount) : "A confirmar"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 px-6 py-6 xl:grid-cols-[2fr_0.9fr]">
          <div className="space-y-4">
            <div className="rounded-2xl border">
              <div className="border-b px-4 py-3">
                <p className="text-sm font-semibold">Itens da proposta</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Estrutura visual pensada para leitura rapida, como uma ordem de servico padrao.
                </p>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item solicitado</TableHead>
                    <TableHead>Descricao</TableHead>
                    <TableHead>Codigo</TableHead>
                    <TableHead className="text-right">Qtd.</TableHead>
                    <TableHead className="text-right">Unitario</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.requested_item_label}</TableCell>
                      <TableCell>
                        <div>
                          <p>{item.description}</p>
                          {item.brand ? <p className="text-xs text-muted-foreground">{item.brand}</p> : null}
                          {item.notes ? <p className="mt-1 text-xs text-muted-foreground">{item.notes}</p> : null}
                        </div>
                      </TableCell>
                      <TableCell>{item.part_number || "-"}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.unit_price)}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(item.line_total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border bg-muted/15 p-5">
              <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Resumo comercial</p>
              <div className="mt-4 space-y-3 text-sm">
                <SummaryRow label="Autopeca" value={data.auto_parts.name || "Nao informada"} />
                <SummaryRow label="Vendedor" value={data.seller.name || "Nao informado"} />
                <SummaryRow label="Solicitada em" value={formatDateTime(data.created_at)} />
                <SummaryRow label="Enviada em" value={formatDateTime(data.submitted_at || data.created_at)} />
              </div>
            </div>

            <div className="rounded-2xl border bg-background p-5">
              <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Fechamento</p>
              <div className="mt-4 rounded-2xl bg-amber-50 px-4 py-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-amber-950">Valor total</span>
                  <span className="text-2xl font-bold text-amber-950">
                    {data.total_amount != null ? formatCurrency(data.total_amount) : "A confirmar"}
                  </span>
                </div>
              </div>
              {data.request_notes ? (
                <div className="mt-4 rounded-xl border bg-muted/20 p-4 text-sm">
                  <p className="font-medium">Observacoes da solicitacao</p>
                  <p className="mt-2 text-muted-foreground">{data.request_notes}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function InfoBlock({ label, value, icon }: { label: string; value: string; icon?: ReactNode }) {
  return (
    <div className="rounded-2xl border bg-background/90 px-4 py-3">
      <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
      <div className="mt-2 flex items-start gap-2">
        {icon ? <span className="mt-0.5 text-muted-foreground">{icon}</span> : null}
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="max-w-[13rem] text-right font-medium">{value}</span>
    </div>
  );
}
