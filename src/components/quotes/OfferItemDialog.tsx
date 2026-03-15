import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface OfferItemFormValues {
  title: string;
  brand: string;
  partNumber: string;
  quantity: number;
  unitPrice: number;
  compatibilityNote: string;
}

interface OfferItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  initialValues: OfferItemFormValues;
  onSave: (values: OfferItemFormValues) => Promise<void> | void;
  lockIdentityFields?: boolean;
}

export default function OfferItemDialog({
  open,
  onOpenChange,
  title,
  description,
  initialValues,
  onSave,
  lockIdentityFields,
}: OfferItemDialogProps) {
  const [form, setForm] = useState<OfferItemFormValues>(initialValues);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initialValues);
      setError("");
      setIsSaving(false);
    }
  }, [open, initialValues]);

  const handleSave = async () => {
    if (!form.title.trim()) {
      setError("Informe o título do item.");
      return;
    }

    if (!Number.isFinite(form.quantity) || form.quantity <= 0) {
      setError("A quantidade deve ser maior que zero.");
      return;
    }

    if (!Number.isFinite(form.unitPrice) || form.unitPrice <= 0) {
      setError("O preço unitário deve ser maior que zero.");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      await onSave({
        ...form,
        title: form.title.trim(),
        brand: form.brand.trim(),
        partNumber: form.partNumber.trim(),
        compatibilityNote: form.compatibilityNote.trim(),
      });
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar o item.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="offer-item-title">Título</Label>
            <Input
              id="offer-item-title"
              value={form.title}
              disabled={lockIdentityFields || isSaving}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="offer-item-brand">Marca</Label>
              <Input
                id="offer-item-brand"
                value={form.brand}
                disabled={lockIdentityFields || isSaving}
                onChange={(event) => setForm((prev) => ({ ...prev, brand: event.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="offer-item-part-number">Part number</Label>
              <Input
                id="offer-item-part-number"
                value={form.partNumber}
                disabled={lockIdentityFields || isSaving}
                onChange={(event) => setForm((prev) => ({ ...prev, partNumber: event.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="offer-item-quantity">Quantidade</Label>
              <Input
                id="offer-item-quantity"
                type="number"
                min={1}
                value={form.quantity}
                disabled={isSaving}
                onChange={(event) => setForm((prev) => ({ ...prev, quantity: Number(event.target.value) }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="offer-item-price">Preço unitário (R$)</Label>
              <Input
                id="offer-item-price"
                type="number"
                min={0}
                step="0.01"
                value={form.unitPrice}
                disabled={isSaving}
                onChange={(event) => setForm((prev) => ({ ...prev, unitPrice: Number(event.target.value) }))}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="offer-item-note">Nota de compatibilidade</Label>
            <Textarea
              id="offer-item-note"
              value={form.compatibilityNote}
              disabled={isSaving}
              onChange={(event) => setForm((prev) => ({ ...prev, compatibilityNote: event.target.value }))}
              rows={3}
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Salvando..." : "Salvar item"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
