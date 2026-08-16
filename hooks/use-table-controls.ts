"use client";

import { useState } from "react";

export const ANY = "any";

export type SortKey = "name" | "brand" | "date";

export type RowFields = {
  name: string;
  brand: string;
  date: string | null;
  status?: string;
};

export function useTableControls<T>(
  rows: T[],
  fieldsOf: (row: T) => RowFields,
  /** Off while AI results are on screen: their relevance order is the point. */
  { sortable = true }: { sortable?: boolean } = {},
) {
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState(ANY);
  const [status, setStatus] = useState(ANY);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [descending, setDescending] = useState(false);

  const brands = [...new Set(rows.map((row) => fieldsOf(row).brand))].sort();
  const term = search.trim().toLowerCase();
  const activeSortKey = sortable ? sortKey : null;

  const visible = rows.filter((row) => {
    const fields = fieldsOf(row);
    const day = fields.date?.slice(0, 10) ?? "";

    return (
      (term === "" ||
        fields.name.toLowerCase().includes(term) ||
        fields.brand.toLowerCase().includes(term)) &&
      (brand === ANY || fields.brand === brand) &&
      (status === ANY || fields.status === status) &&
      (from === "" || (day !== "" && day >= from)) &&
      (to === "" || (day !== "" && day <= to))
    );
  });

  if (activeSortKey) {
    visible.sort((left, right) => {
      const a = fieldsOf(left);
      const b = fieldsOf(right);
      const order =
        activeSortKey === "date"
          ? (a.date ?? "").localeCompare(b.date ?? "")
          : a[activeSortKey].localeCompare(b[activeSortKey]);

      return descending ? -order : order;
    });
  }

  function toggleSort(key: SortKey) {
    setDescending(key === sortKey ? !descending : false);
    setSortKey(key);
  }

  function reset() {
    setSearch("");
    setBrand(ANY);
    setStatus(ANY);
    setFrom("");
    setTo("");
  }

  return {
    rows: visible,
    brands,
    filtered:
      term !== "" ||
      brand !== ANY ||
      status !== ANY ||
      from !== "" ||
      to !== "",
    search,
    setSearch,
    brand,
    setBrand,
    status,
    setStatus,
    from,
    setFrom,
    to,
    setTo,
    sortable,
    sortKey: activeSortKey,
    descending,
    toggleSort,
    reset,
  };
}

export type TableControls<T> = ReturnType<typeof useTableControls<T>>;
