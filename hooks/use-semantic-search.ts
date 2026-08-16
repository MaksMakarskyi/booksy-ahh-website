"use client";

import { useEffect, useState } from "react";

import { useApi } from "@/components/auth-provider";
import { errorMessage } from "@/lib/api";
import type { Hardware } from "@/lib/types";

const DEBOUNCE_MS = 1000;

export const MAX_QUERY_LENGTH = 512;

/**
 * Natural-language search over the catalogue, one second after typing stops.
 * `results` stays null while no query is active, which means "show everything".
 */
export function useSemanticSearch() {
  const api = useApi();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Hardware[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const term = query.trim();

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (term === "") {
      setResults(null);
      setError(null);
      setSearching(false);
      return;
    }

    setSearching(true);
    let active = true;

    const timer = setTimeout(async () => {
      try {
        const found = await api.searchHardware(term);
        if (active) {
          setResults(found);
          setError(null);
        }
      } catch (cause) {
        if (active) {
          setResults([]);
          setError(errorMessage(cause));
        }
      } finally {
        if (active) {
          setSearching(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [api, term]);
  /* eslint-enable react-hooks/set-state-in-effect */

  return {
    query,
    setQuery,
    results,
    searching,
    error,
    active: results !== null,
  };
}

export type SemanticSearch = ReturnType<typeof useSemanticSearch>;

/**
 * Search decides which devices are shown and in what order; the loaded list
 * decides what they look like, so rows stay current after a rent or a repair.
 */
export function resolveSearchResults(
  results: Hardware[] | null,
  list: Hardware[] | null,
) {
  if (!results) {
    return list ?? [];
  }
  if (!list) {
    return results;
  }

  const byId = new Map(list.map((item) => [item.id, item]));
  return results
    .map((match) => byId.get(match.id))
    .filter((item) => item !== undefined);
}
