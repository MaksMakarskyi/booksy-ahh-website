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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { ApiError, errorMessage } from "@/lib/api";
import { EMAIL_DOMAIN } from "@/lib/auth";
import { roleLabels } from "@/lib/format";
import type { Role } from "@/lib/types";

type Props = {
  onOpenChange: (open: boolean) => void;
  onSaved: () => Promise<void>;
};

export function UserFormDialog({ onOpenChange, onSaved }: Props) {
  const api = useApi();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("employee");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    if (!email.trim().toLowerCase().endsWith(EMAIL_DOMAIN)) {
      setErrors({ email: `Must be a ${EMAIL_DOMAIN} address.` });
      return;
    }

    setSaving(true);
    try {
      const saved = await api.createProfile({
        email: email.trim(),
        full_name: fullName.trim(),
        password,
        role,
      });

      toast.add({
        title: `${saved.full_name} can now sign in`,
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
        title: "Could not create the account",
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
          <DialogTitle>Add account</DialogTitle>
          <DialogDescription>
            Accounts can only be created here. Share the password with the
            person directly.
          </DialogDescription>
        </DialogHeader>

        <form id="user-form" onSubmit={onSubmit}>
          <FieldGroup>
            <Field data-invalid={errors.full_name ? true : undefined}>
              <FieldLabel htmlFor="full-name">Full name</FieldLabel>
              <Input
                id="full-name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                aria-invalid={errors.full_name ? true : undefined}
                required
              />
              {errors.full_name && <FieldError>{errors.full_name}</FieldError>}
            </Field>

            <Field data-invalid={errors.email ? true : undefined}>
              <FieldLabel htmlFor="new-email">Email</FieldLabel>
              <Input
                id="new-email"
                type="email"
                placeholder={`name${EMAIL_DOMAIN}`}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={errors.email ? true : undefined}
                required
              />
              {errors.email && <FieldError>{errors.email}</FieldError>}
            </Field>

            <Field data-invalid={errors.password ? true : undefined}>
              <FieldLabel htmlFor="new-password">Password</FieldLabel>
              <Input
                id="new-password"
                type="text"
                autoComplete="off"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={errors.password ? true : undefined}
                required
              />
              <FieldDescription>
                At least 8 characters, with an upper case letter, a digit and a
                symbol.
              </FieldDescription>
              {errors.password && <FieldError>{errors.password}</FieldError>}
            </Field>

            <Field data-invalid={errors.role ? true : undefined}>
              <FieldLabel htmlFor="role">Role</FieldLabel>
              <Select
                items={roleLabels}
                value={role}
                onValueChange={(value) => setRole(value as Role)}
              >
                <SelectTrigger id="role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {Object.entries(roleLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription>
                Admins can manage hardware and accounts.
              </FieldDescription>
              {errors.role && <FieldError>{errors.role}</FieldError>}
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
          <Button type="submit" form="user-form" disabled={saving}>
            {saving && <Spinner data-icon="inline-start" />}
            Add account
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
