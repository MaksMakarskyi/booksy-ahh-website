"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";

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
import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent } from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  confirmValue: string;
  onConfirm: () => Promise<void>;
};

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmValue,
  onConfirm,
}: Props) {
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  function close(next: boolean) {
    setTyped("");
    setCopied(false);
    onOpenChange(next);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(confirmValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.add({
        title: "Could not copy",
        description: "Select the text above and copy it manually.",
        type: "error",
      });
    }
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

        <form autoComplete="off" onSubmit={onSubmit}>
          <FieldGroup>
            <Field>
              <Item
                variant="muted"
                size="xs"
                className="flex-nowrap px-2 py-0.5"
              >
                <ItemContent className="min-w-0">
                  <code className="block overflow-x-auto text-sm whitespace-nowrap select-all">
                    {confirmValue}
                  </code>
                </ItemContent>
                <ItemActions>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={copied ? "Copied" : "Copy"}
                    onClick={copy}
                  >
                    {copied ? <CheckIcon /> : <CopyIcon />}
                  </Button>
                </ItemActions>
              </Item>
              <Input
                id="confirm-value"
                name="confirm-value"
                aria-label="Confirmation text"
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
