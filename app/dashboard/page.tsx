"use client";

import { useState } from "react";
import { PackageSearchIcon } from "lucide-react";

import { useApi } from "@/components/auth-provider";
import { DeviceDetailsDialog } from "@/components/device-details-dialog";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { SortableHead, TableToolbar } from "@/components/table-controls";
import { TableEmptyRow, TableLoadingRow } from "@/components/table-states";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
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
import {
  resolveSearchResults,
  useSemanticSearch,
} from "@/hooks/use-semantic-search";
import { useTableControls } from "@/hooks/use-table-controls";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { hardwareFields } from "@/lib/table-fields";
import type { Hardware } from "@/lib/types";

export default function HardwareListPage() {
  const api = useApi();
  const hardware = useResource(api.listHardware);
  const search = useSemanticSearch();
  const controls = useTableControls(
    resolveSearchResults(search.results, hardware.data),
    hardwareFields,
    { sortable: !search.active },
  );
  const [renting, setRenting] = useState<number | null>(null);
  const [details, setDetails] = useState<Hardware | null>(null);

  async function rent(item: Hardware) {
    setRenting(item.id);
    try {
      await api.rentHardware(item.id);
      toast.add({
        title: `${item.name} is yours`,
        description: "You can return it from the My rentals tab.",
        type: "success",
      });
      await hardware.reload();
    } catch (cause) {
      toast.add({
        title: "Could not rent this device",
        description: errorMessage(cause),
        type: "error",
      });
    } finally {
      setRenting(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Hardware list"
        description="Everything Booksy owns, and what is free to take right now."
      />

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

      <Card>
        <CardContent className="flex flex-col gap-4">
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
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hardware.loading && <TableLoadingRow colSpan={5} />}

              {!hardware.loading && controls.rows.length === 0 && (
                <TableEmptyRow
                  colSpan={5}
                  icon={PackageSearchIcon}
                  title="No devices found"
                  description="Try a different search term or clear the filters."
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
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      disabled={item.status !== "available" || renting !== null}
                      onClick={() => rent(item)}
                    >
                      {renting === item.id && (
                        <Spinner data-icon="inline-start" />
                      )}
                      Rent
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {details && (
        <DeviceDetailsDialog
          device={details}
          onOpenChange={() => setDetails(null)}
        />
      )}
    </>
  );
}
