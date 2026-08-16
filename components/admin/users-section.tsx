"use client";

import { useState } from "react";
import { PlusIcon, SearchIcon, Trash2Icon, UsersIcon } from "lucide-react";

import { UserFormDialog } from "@/components/admin/user-form-dialog";
import { useApi, useAuth } from "@/components/auth-provider";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { TableEmptyRow, TableLoadingRow } from "@/components/table-states";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { useResource } from "@/hooks/use-resource";
import { errorMessage } from "@/lib/api";
import { formatDate, roleLabels } from "@/lib/format";
import type { Profile } from "@/lib/types";

export function UsersSection() {
  const api = useApi();
  const { user } = useAuth();
  const profiles = useResource(api.listProfiles);

  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Profile | null>(null);

  const term = search.trim().toLowerCase();
  const rows = (profiles.data ?? [])
    .filter(
      (profile) =>
        profile.full_name.toLowerCase().includes(term) ||
        profile.email.toLowerCase().includes(term),
    )
    .sort((left, right) => left.full_name.localeCompare(right.full_name));

  async function remove(profile: Profile) {
    try {
      await api.deleteProfile(profile.id);
      toast.add({ title: `${profile.full_name} removed`, type: "success" });
      await profiles.reload();
    } catch (cause) {
      toast.add({
        title: "Could not remove this account",
        description: errorMessage(cause),
        type: "error",
      });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Accounts</CardTitle>
        <CardDescription>
          Only admins create accounts. Admin accounts cannot be deleted here.
        </CardDescription>
        <CardAction>
          <Button onClick={() => setAdding(true)}>
            <PlusIcon data-icon="inline-start" />
            Add account
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {profiles.error && (
          <Alert variant="destructive">
            <AlertTitle>Could not load the accounts</AlertTitle>
            <AlertDescription>{profiles.error}</AlertDescription>
          </Alert>
        )}

        <InputGroup className="w-full sm:max-w-xs">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            name="account-search"
            autoComplete="off"
            placeholder="Search by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profiles.loading && <TableLoadingRow colSpan={5} />}

            {!profiles.loading && rows.length === 0 && (
              <TableEmptyRow
                colSpan={5}
                icon={UsersIcon}
                title="No accounts found"
                description="Add an account, or try a different search term."
              />
            )}

            {rows.map((profile) => (
              <TableRow key={profile.id}>
                <TableCell className="font-medium">
                  {profile.full_name}
                </TableCell>
                <TableCell>{profile.email}</TableCell>
                <TableCell>
                  <Badge
                    variant={profile.role === "admin" ? "default" : "secondary"}
                  >
                    {roleLabels[profile.role]}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(profile.created_at)}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete account"
                    className="text-destructive"
                    disabled={
                      profile.role === "admin" || profile.id === user?.id
                    }
                    onClick={() => setDeleting(profile)}
                  >
                    <Trash2Icon />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      {adding && (
        <UserFormDialog
          onOpenChange={() => setAdding(false)}
          onSaved={profiles.reload}
        />
      )}

      {deleting && (
        <ConfirmDeleteDialog
          open
          onOpenChange={() => setDeleting(null)}
          title={`Remove ${deleting.full_name}?`}
          description={
            <>
              This account loses access to Hardware Hub immediately. Accounts
              holding equipment cannot be removed until they return it. Type the
              email address to confirm.
            </>
          }
          confirmLabel="Email address"
          confirmValue={deleting.email}
          onConfirm={() => remove(deleting)}
        />
      )}
    </Card>
  );
}
