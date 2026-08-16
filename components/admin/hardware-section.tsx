"use client";

import { useState } from "react";
import {
  PackageSearchIcon,
  PencilIcon,
  PlusIcon,
  RotateCcwIcon,
  Trash2Icon,
  WrenchIcon,
} from "lucide-react";

import { HardwareFormDialog } from "@/components/admin/hardware-form-dialog";
import { useApi } from "@/components/auth-provider";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { DeviceDetailsDialog } from "@/components/device-details-dialog";
import { StatusBadge } from "@/components/status-badge";
import { SortableHead, TableToolbar } from "@/components/table-controls";
import { TableEmptyRow, TableLoadingRow } from "@/components/table-states";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useResource } from "@/hooks/use-resource";
import {
  resolveSearchResults,
  useSemanticSearch,
} from "@/hooks/use-semantic-search";
import { useTableControls } from "@/hooks/use-table-controls";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { hardwareFields } from "@/lib/table-fields";
import type { Hardware } from "@/lib/types";

export function HardwareSection() {
  const api = useApi();
  const hardware = useResource(api.listHardware);
  const search = useSemanticSearch();
  const controls = useTableControls(
    resolveSearchResults(search.results, hardware.data),
    hardwareFields,
    { sortable: !search.active },
  );

  const [editing, setEditing] = useState<Hardware | "new" | null>(null);
  const [deleting, setDeleting] = useState<Hardware | null>(null);
  const [pending, setPending] = useState<number | null>(null);
  const [details, setDetails] = useState<Hardware | null>(null);

  async function toggleRepair(item: Hardware) {
    setPending(item.id);
    try {
      if (item.status === "repair") {
        await api.markAvailable(item.id);
        toast.add({
          title: `${item.name} is back on the shelf`,
          type: "success",
        });
      } else {
        await api.sendToRepair(item.id);
        toast.add({ title: `${item.name} sent to repair`, type: "success" });
      }
      await hardware.reload();
    } catch (cause) {
      toast.add({
        title: "Could not change the status",
        description: errorMessage(cause),
        type: "error",
      });
    } finally {
      setPending(null);
    }
  }

  async function remove(item: Hardware) {
    try {
      await api.deleteHardware(item.id);
      toast.add({ title: `${item.name} deleted`, type: "success" });
      await hardware.reload();
    } catch (cause) {
      toast.add({
        title: "Could not delete this device",
        description: errorMessage(cause),
        type: "error",
      });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hardware</CardTitle>
        <CardDescription>
          Add, edit and service every device Booksy owns.
        </CardDescription>
        <CardAction>
          <Button onClick={() => setEditing("new")}>
            <PlusIcon data-icon="inline-start" />
            Add device
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {hardware.error && (
          <Alert variant="destructive">
            <AlertTitle>Could not load the hardware list</AlertTitle>
            <AlertDescription>{hardware.error}</AlertDescription>
          </Alert>
        )}

        {search.error && (
          <Alert variant="destructive">
            <AlertTitle>Search failed</AlertTitle>
            <AlertDescription>{search.error}</AlertDescription>
          </Alert>
        )}

        <TableToolbar
          controls={controls}
          dateLabel="Purchase date"
          search={search}
          withStatus
        />

        <Table>
          <TableHeader>
            <TableRow>
              <SortableHead controls={controls} sortKey="name">
                Device
              </SortableHead>
              <SortableHead controls={controls} sortKey="brand">
                Brand
              </SortableHead>
              <SortableHead controls={controls} sortKey="date">
                Purchase date
              </SortableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {hardware.loading && <TableLoadingRow colSpan={5} />}

            {!hardware.loading && controls.rows.length === 0 && (
              <TableEmptyRow
                colSpan={5}
                icon={PackageSearchIcon}
                title="No devices found"
                description="Add a device, or clear the filters to see the rest."
              />
            )}

            {controls.rows.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  <Button
                    variant="link"
                    className="h-auto p-0"
                    onClick={() => setDetails(item)}
                  >
                    {item.name}
                  </Button>
                </TableCell>
                <TableCell>{item.brand}</TableCell>
                <TableCell>{formatDate(item.purchase_date)}</TableCell>
                <TableCell>
                  <StatusBadge status={item.status} />
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Edit"
                            onClick={() => setEditing(item)}
                          />
                        }
                      >
                        <PencilIcon />
                      </TooltipTrigger>
                      <TooltipContent>Edit</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={
                              item.status === "repair"
                                ? "Return to stock"
                                : "Send to repair"
                            }
                            disabled={
                              item.status === "in_use" || pending !== null
                            }
                            onClick={() => toggleRepair(item)}
                          />
                        }
                      >
                        {item.status === "repair" ? (
                          <RotateCcwIcon />
                        ) : (
                          <WrenchIcon />
                        )}
                      </TooltipTrigger>
                      <TooltipContent>
                        {item.status === "repair"
                          ? "Return to stock"
                          : "Send to repair"}
                      </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Delete"
                            className="text-destructive"
                            onClick={() => setDeleting(item)}
                          />
                        }
                      >
                        <Trash2Icon />
                      </TooltipTrigger>
                      <TooltipContent>Delete</TooltipContent>
                    </Tooltip>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      {details && (
        <DeviceDetailsDialog
          device={details}
          onOpenChange={() => setDetails(null)}
        />
      )}

      {editing && (
        <HardwareFormDialog
          hardware={editing === "new" ? null : editing}
          onOpenChange={() => setEditing(null)}
          onSaved={hardware.reload}
        />
      )}

      {deleting && (
        <ConfirmDeleteDialog
          open
          onOpenChange={() => setDeleting(null)}
          title={`Delete "${deleting.name}"?`}
          description={
            <>
              This also deletes the full rental history of this device. It
              cannot be undone. Type the device name to confirm.
            </>
          }
          confirmValue={deleting.name}
          onConfirm={() => remove(deleting)}
        />
      )}
    </Card>
  );
}
