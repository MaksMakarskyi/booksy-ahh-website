"use client";

import { useState } from "react";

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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  confirmValue: string;
  onConfirm: () => Promise<void>;
};

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  confirmValue,
  onConfirm,
}: Props) {
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);

  function close(next: boolean) {
    setTyped("");
    onOpenChange(next);
  }

  const matches = typed === confirmValue;

  async function confirm() {
    setDeleting(true);
    try {
      await onConfirm();
      close(false);
    } finally {
      setDeleting(false);
    }
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (matches && !deleting) {
      confirm();
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={close}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        {/* The form owns the field, so browser autofill cannot spill into
            inputs elsewhere on the page. */}
        <form autoComplete="off" onSubmit={onSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="confirm-value">{confirmLabel}</FieldLabel>
              <Input
                id="confirm-value"
                name="confirm-value"
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                placeholder={confirmValue}
                autoComplete="off"
              />
            </Field>
          </FieldGroup>
        </form>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={!matches || deleting}
            onClick={confirm}
          >
            {deleting && <Spinner data-icon="inline-start" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
