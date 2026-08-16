"use client";

import { useCallback, useEffect, useState } from "react";

import { errorMessage } from "@/lib/api";

/** `load` must be referentially stable — pass a method of the memoized API client. */
export function useResource<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setData(await load());
      setError(null);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [load]);

  const reload = useCallback(async () => {
    setLoading(true);
    await fetchData();
  }, [fetchData]);

  // The API is a client-side external system: the first load belongs in an effect.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData]);

  return { data, error, loading, reload };
}
