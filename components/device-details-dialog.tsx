"use client";

import { FileTextIcon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

type Device = {
  name: string;
  brand: string;
  description: string | null;
};

export function DeviceDetailsDialog({
  device,
  onOpenChange,
}: {
  device: Device;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{device.name}</DialogTitle>
          <DialogDescription>{device.brand}</DialogDescription>
        </DialogHeader>

        {device.description ? (
          <p className="text-sm break-words whitespace-pre-wrap">
            {device.description}
          </p>
        ) : (
          <Empty className="py-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileTextIcon />
              </EmptyMedia>
              <EmptyTitle>No description</EmptyTitle>
              <EmptyDescription>
                An admin can add one from the admin panel.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
