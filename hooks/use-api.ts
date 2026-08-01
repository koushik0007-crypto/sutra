"use client";

import { useState, useEffect, useCallback } from "react";

interface UseApiOptions {
  enabled?: boolean;
  deps?: any[];
}

export function useApi<T>(
  fetcher: () => Promise<T>,
  options: UseApiOptions = {}
) {
  const { enabled = true, deps = [] } = options;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err: any) {
      setError(err.message || "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    if (enabled) refetch();
  }, [enabled, refetch, ...deps]);

  return { data, loading, error, refetch };
}
