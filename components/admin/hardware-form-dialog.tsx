"use client";

import { useState } from "react";

import { useApi } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { ApiError, errorMessage } from "@/lib/api";
import type { Hardware } from "@/lib/types";

type Props = {
  hardware: Hardware | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => Promise<void>;
};

export function HardwareFormDialog({ hardware, onOpenChange, onSaved }: Props) {
  const api = useApi();
  const [name, setName] = useState(hardware?.name ?? "");
  const [brand, setBrand] = useState(hardware?.brand ?? "");
  const [description, setDescription] = useState(hardware?.description ?? "");
  const [purchaseDate, setPurchaseDate] = useState(
    hardware?.purchase_date ?? "",
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});

    const input = {
      name: name.trim(),
      brand: brand.trim(),
      description: description.trim() || null,
      purchase_date: purchaseDate || null,
    };

    try {
      const saved = hardware
        ? await api.updateHardware(hardware.id, input)
        : await api.createHardware(input);

      toast.add({
        title: hardware ? `${saved.name} updated` : `${saved.name} added`,
        type: "success",
      });
      await onSaved();
      onOpenChange(false);
    } catch (cause) {
      if (cause instanceof ApiError && cause.fields.length > 0) {
        setErrors(
          Object.fromEntries(
            cause.fields.map((field) => [field.field, field.message]),
          ),
        );
      }
      toast.add({
        title: hardware ? "Could not save changes" : "Could not add the device",
        description: errorMessage(cause),
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{hardware ? "Edit device" : "Add device"}</DialogTitle>
          <DialogDescription>
            {hardware
              ? "Update the details of this device."
              : "Register a new device. It starts out available."}
          </DialogDescription>
        </DialogHeader>

        <form id="hardware-form" onSubmit={onSubmit}>
          <FieldGroup>
            <Field data-invalid={errors.name ? true : undefined}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={errors.name ? true : undefined}
                required
              />
              {errors.name && <FieldError>{errors.name}</FieldError>}
            </Field>

            <Field data-invalid={errors.brand ? true : undefined}>
              <FieldLabel htmlFor="brand">Brand</FieldLabel>
              <Input
                id="brand"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                aria-invalid={errors.brand ? true : undefined}
                required
              />
              {errors.brand && <FieldError>{errors.brand}</FieldError>}
            </Field>

            <Field data-invalid={errors.description ? true : undefined}>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                aria-invalid={errors.description ? true : undefined}
              />
              <FieldDescription>
                Optional notes, defects, accessories.
              </FieldDescription>
              {errors.description && (
                <FieldError>{errors.description}</FieldError>
              )}
            </Field>

            <Field data-invalid={errors.purchase_date ? true : undefined}>
              <FieldLabel htmlFor="purchase-date">Purchase date</FieldLabel>
              <Input
                id="purchase-date"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                value={purchaseDate}
                onChange={(event) => setPurchaseDate(event.target.value)}
                aria-invalid={errors.purchase_date ? true : undefined}
              />
              {errors.purchase_date && (
                <FieldError>{errors.purchase_date}</FieldError>
              )}
            </Field>
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button type="submit" form="hardware-form" disabled={saving}>
            {saving && <Spinner data-icon="inline-start" />}
            {hardware ? "Save changes" : "Add device"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
