"use client";

import { useState } from "react";
import { ClockIcon } from "lucide-react";

import { useApi } from "@/components/auth-provider";
import { DeviceDetailsDialog } from "@/components/device-details-dialog";
import { PageHeader } from "@/components/page-header";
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
import { useTableControls } from "@/hooks/use-table-controls";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { rentalFields } from "@/lib/table-fields";
import type { Rental } from "@/lib/types";

export default function RentalsPage() {
  const api = useApi();
  const rentals = useResource(api.listRentals);
  const active = (rentals.data ?? []).filter(
    (rental) => rental.returned_at === null,
  );
  const controls = useTableControls(active, rentalFields);
  const [returning, setReturning] = useState<number | null>(null);
  const [details, setDetails] = useState<Rental | null>(null);

  async function returnRental(rental: Rental) {
    setReturning(rental.id);
    try {
      await api.returnRental(rental.id);
      toast.add({
        title: `${rental.name} returned`,
        description: "It is back on the shelf for everyone else.",
        type: "success",
      });
      await rentals.reload();
    } catch (cause) {
      toast.add({
        title: "Could not return this device",
        description: errorMessage(cause),
        type: "error",
      });
    } finally {
      setReturning(null);
    }
  }

  return (
    <>
      <PageHeader
        title="My rentals"
        description="Equipment currently signed out to you."
      />

      {rentals.error && (
        <Alert variant="destructive">
          <AlertTitle>Could not load your rentals</AlertTitle>
          <AlertDescription>{rentals.error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          <TableToolbar controls={controls} dateLabel="Rented on" />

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
                  Rented on
                </SortableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rentals.loading && <TableLoadingRow colSpan={4} />}

              {!rentals.loading && controls.rows.length === 0 && (
                <TableEmptyRow
                  colSpan={4}
                  icon={ClockIcon}
                  title="Nothing rented"
                  description="Devices you rent from the hardware list show up here."
                />
              )}

              {controls.rows.map((rental) => (
                <TableRow key={rental.id}>
                  <TableCell className="font-medium">
                    <Button
                      variant="link"
                      className="h-auto p-0"
                      onClick={() => setDetails(rental)}
                    >
                      {rental.name}
                    </Button>
                  </TableCell>
                  <TableCell>{rental.brand}</TableCell>
                  <TableCell>{formatDate(rental.rented_at)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={returning !== null}
                      onClick={() => returnRental(rental)}
                    >
                      {returning === rental.id && (
                        <Spinner data-icon="inline-start" />
                      )}
                      Return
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
