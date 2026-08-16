"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  CalendarIcon,
  ChevronsUpDownIcon,
  SearchIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { TableHead } from "@/components/ui/table";
import {
  MAX_QUERY_LENGTH,
  type SemanticSearch,
} from "@/hooks/use-semantic-search";
import {
  ANY,
  type SortKey,
  type TableControls,
} from "@/hooks/use-table-controls";
import { statusLabels } from "@/lib/format";

const statusItems = { [ANY]: "All statuses", ...statusLabels };

type ToolbarProps<T> = {
  controls: TableControls<T>;
  dateLabel: string;
  withStatus?: boolean;
  /** When given, the AI search box replaces the plain text filter. */
  search?: SemanticSearch;
};

export function TableToolbar<T>({
  controls,
  dateLabel,
  withStatus = false,
  search,
}: ToolbarProps<T>) {
  const brandItems = {
    [ANY]: "All brands",
    ...Object.fromEntries(
      controls.brands
        .filter((v): v is string => !!v)
        .map((brand) => [brand, brand]),
    ),
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {search ? (
        <InputGroup className="w-full sm:max-w-sm">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Ask AI — describe what you need"
            maxLength={MAX_QUERY_LENGTH}
            value={search.query}
            onChange={(event) => search.setQuery(event.target.value)}
          />
          <InputGroupAddon align="inline-end">
            {search.searching ? <Spinner /> : <SparklesIcon />}
          </InputGroupAddon>
        </InputGroup>
      ) : (
        <InputGroup className="w-full sm:max-w-xs">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search by name or brand"
            value={controls.search}
            onChange={(event) => controls.setSearch(event.target.value)}
          />
        </InputGroup>
      )}

      <Select
        items={brandItems}
        value={controls.brand}
        onValueChange={(value) => controls.setBrand(String(value))}
      >
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {Object.entries(brandItems).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      {withStatus && (
        <Select
          items={statusItems}
          value={controls.status}
          onValueChange={(value) => controls.setStatus(String(value))}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {Object.entries(statusItems).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}

      <DateRangeFilter controls={controls} label={dateLabel} />

      {(controls.filtered || search?.query) && (
        <Button
          variant="ghost"
          onClick={() => {
            controls.reset();
            search?.setQuery("");
          }}
        >
          <XIcon data-icon="inline-start" />
          Clear
        </Button>
      )}
    </div>
  );
}

function DateRangeFilter<T>({
  controls,
  label,
}: {
  controls: TableControls<T>;
  label: string;
}) {
  const range =
    controls.from || controls.to
      ? `${controls.from || "…"} → ${controls.to || "…"}`
      : label;

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        <CalendarIcon data-icon="inline-start" />
        {range}
      </PopoverTrigger>
      <PopoverContent className="w-64">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="date-from">From</FieldLabel>
            <Input
              id="date-from"
              type="date"
              value={controls.from}
              onChange={(event) => controls.setFrom(event.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="date-to">To</FieldLabel>
            <Input
              id="date-to"
              type="date"
              value={controls.to}
              onChange={(event) => controls.setTo(event.target.value)}
            />
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}

export function SortableHead<T>({
  controls,
  sortKey,
  children,
}: {
  controls: TableControls<T>;
  sortKey: SortKey;
  children: React.ReactNode;
}) {
  if (!controls.sortable) {
    return <TableHead>{children}</TableHead>;
  }

  const active = controls.sortKey === sortKey;
  const Icon = !active
    ? ChevronsUpDownIcon
    : controls.descending
      ? ArrowDownIcon
      : ArrowUpIcon;

  return (
    <TableHead>
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2.5"
        onClick={() => controls.toggleSort(sortKey)}
      >
        {children}
        <Icon data-icon="inline-end" />
      </Button>
    </TableHead>
  );
}
