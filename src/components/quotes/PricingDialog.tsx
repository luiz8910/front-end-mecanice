import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PartPricing } from "./SelectablePartCard";
import type { AvailabilityType } from "@/types";

interface PricingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  partNumber: string;
  description?: string;
  initialValues?: PartPricing;
  onSave: (pricing: PartPricing) => void;
}

export default function PricingDialog({
  open,
  onOpenChange,
  partNumber,
  description,
  initialValues,
  onSave,
}: PricingDialogProps) {
  const [price, setPrice] = useState("");
  const [availability, setAvailability] = useState<AvailabilityType>("IN_STOCK");
  const [leadTime, setLeadTime] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setPrice(initialValues?.price ? initialValues.price.toFixed(2) : "");
      setAvailability(initialValues?.availability || "IN_STOCK");
      setLeadTime(initialValues?.lead_time || "");
      setNotes(initialValues?.notes || "");
      setError("");
    }
  }, [open, initialValues]);

  const handleSave = () => {
    const parsed = parseFloat(price.replace(",", "."));
    if (!price || isNaN(parsed) || parsed <= 0) {
      setError("Informe um preço válido maior que zero.");
      return;
    }
    onSave({
      price: parsed,
      availability,
      lead_time: leadTime || undefined,
      notes: notes || undefined,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Definir preço</DialogTitle>
          <DialogDescription className="text-sm">
            <span className="font-mono font-medium text-foreground">{partNumber}</span>
            {description && <span className="text-muted-foreground"> — {description}</span>}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="modal-price">Preço (R$) *</Label>
            <Input
              id="modal-price"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                setError("");
              }}
              autoFocus
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>

          <div className="space-y-2">
            <Label>Disponibilidade</Label>
            <Select value={availability} onValueChange={(v) => setAvailability(v as AvailabilityType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="IN_STOCK">Em estoque</SelectItem>
                <SelectItem value="ON_ORDER">Sob encomenda</SelectItem>
                <SelectItem value="UNAVAILABLE">Indisponível</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Prazo de entrega</Label>
            <Input
              placeholder="Ex: 2h, 1 dia, 3 dias"
              value={leadTime}
              onChange={(e) => setLeadTime(e.target.value)}
              maxLength={50}
            />
          </div>

          <div className="space-y-2">
            <Label>Observações</Label>
            <Textarea
              placeholder="Condições, notas sobre a peça…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
