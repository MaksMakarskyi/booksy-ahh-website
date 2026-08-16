import type { Hardware, Rental } from "@/lib/types";

export const hardwareFields = (item: Hardware) => ({
  name: item.name,
  brand: item.brand,
  date: item.purchase_date,
  status: item.status,
});

export const rentalFields = (rental: Rental) => ({
  name: rental.name,
  brand: rental.brand,
  date: rental.rented_at,
});
