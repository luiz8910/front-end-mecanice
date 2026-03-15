import { useState } from "react";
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
import { Separator } from "@/components/ui/separator";
import type { PartPricing } from "./SelectablePartCard";
import type { AvailabilityType } from "@/types";

export interface ManualPartData {
  partNumber: string;
  description?: string;
  brand?: string;
  compatibilityNote?: string;
  pricing: PartPricing;
}

interface ManualPartDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: ManualPartData) => void;
}

export default function ManualPartDialog({ open, onOpenChange, onSave }: ManualPartDialogProps) {
  const [partNumber, setPartNumber] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [compatibilityNote, setCompatibilityNote] = useState("");
  const [price, setPrice] = useState("");
  const [availability, setAvailability] = useState<AvailabilityType>("IN_STOCK");
  const [leadTime, setLeadTime] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const reset = () => {
    setPartNumber("");
    setDescription("");
    setBrand("");
    setCompatibilityNote("");
    setPrice("");
    setAvailability("IN_STOCK");
    setLeadTime("");
    setNotes("");
    setErrors({});
  };

  const handleOpenChange = (v: boolean) => {
    if (!v) reset();
    onOpenChange(v);
  };

  const handleSave = () => {
    const newErrors: Record<string, string> = {};
    if (!partNumber.trim()) newErrors.partNumber = "Part number é obrigatório.";
    const parsed = parseFloat(price.replace(",", "."));
    if (!price || isNaN(parsed) || parsed <= 0) newErrors.price = "Informe um preço válido maior que zero.";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onSave({
      partNumber: partNumber.trim(),
      description: description.trim() || undefined,
      brand: brand.trim() || undefined,
      compatibilityNote: compatibilityNote.trim() || undefined,
      pricing: {
        price: parsed,
        availability,
        lead_time: leadTime.trim() || undefined,
        notes: notes.trim() || undefined,
      },
    });
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base">Adicionar peça manual</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Cadastre uma peça e defina o preço em um único passo.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Section 1: Part data */}
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Dados da peça</p>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="mp-part-number">Part number *</Label>
              <Input
                id="mp-part-number"
                placeholder="Ex: 7090530"
                value={partNumber}
                onChange={(e) => { setPartNumber(e.target.value); setErrors((p) => ({ ...p, partNumber: "" })); }}
                autoFocus
              />
              {errors.partNumber && <p className="text-xs text-destructive">{errors.partNumber}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mp-desc">Descrição</Label>
              <Input id="mp-desc" placeholder="Ex: Pastilha de freio dianteira" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="mp-brand">Marca</Label>
                <Input id="mp-brand" placeholder="Ex: Fras-le" value={brand} onChange={(e) => setBrand(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mp-compat">Compatibilidade</Label>
                <Input id="mp-compat" placeholder="Ex: Gol G5/G6" value={compatibilityNote} onChange={(e) => setCompatibilityNote(e.target.value)} />
              </div>
            </div>
          </div>

          <Separator />

          {/* Section 2: Pricing */}
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Definir preço</p>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="mp-price">Preço (R$) *</Label>
              <Input
                id="mp-price"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={price}
                onChange={(e) => { setPrice(e.target.value); setErrors((p) => ({ ...p, price: "" })); }}
              />
              {errors.price && <p className="text-xs text-destructive">{errors.price}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Disponibilidade</Label>
              <Select value={availability} onValueChange={(v) => setAvailability(v as AvailabilityType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="IN_STOCK">Em estoque</SelectItem>
                  <SelectItem value="ON_ORDER">Sob encomenda</SelectItem>
                  <SelectItem value="UNAVAILABLE">Indisponível</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Prazo de entrega</Label>
              <Input placeholder="Ex: 2h, 1 dia, 3 dias" value={leadTime} onChange={(e) => setLeadTime(e.target.value)} maxLength={50} />
            </div>
            <div className="space-y-1.5">
              <Label>Observações</Label>
              <Textarea placeholder="Condições, notas sobre a peça…" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} rows={2} />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
