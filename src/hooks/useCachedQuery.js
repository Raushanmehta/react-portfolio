import { useEffect, useRef, useState } from "react";
import { getCachedData, subscribeCache } from "@/api/cache";

const identity = (res) => res?.data ?? null;

/**
 * Reusable cached query hook with:
 * - Instant synchronous initial value from L1/L2 cache (zero loader flash)
 * - Automatic background stale-while-revalidate updates
 * - Safe cleanup on unmount or endpoint change
 */
export function useCachedQuery({
  endpoint,
  fetcher,
  select = identity,
  enabled = true,
  fallback = null,
}) {
  const selectRef = useRef(select);
  const fetcherRef = useRef(fetcher);
  selectRef.current = select;
  fetcherRef.current = fetcher;

  const readCached = (ep) => {
    if (!ep) return null;
    const cached = getCachedData(ep);
    return cached ? selectRef.current(cached) : null;
  };

  const [state, setState] = useState(() => {
    const initial = enabled ? readCached(endpoint) : null;
    return {
      data: initial ?? fallback,
      loading: enabled && initial === null,
      error: null,
    };
  });

  useEffect(() => {
    if (!enabled || !endpoint) {
      setState({ data: fallback, loading: false, error: null });
      return undefined;
    }

    let isMounted = true;
    const cached = readCached(endpoint);

    setState({
      data: cached ?? fallback,
      loading: cached === null,
      error: null,
    });

    const unsubscribe = subscribeCache(endpoint, (res) => {
      if (!isMounted) return;
      setState({
        data: selectRef.current(res) ?? fallback,
        loading: false,
        error: null,
      });
    });

    fetcherRef
      .current()
      .then((res) => {
        if (!isMounted) return;
        setState({
          data: selectRef.current(res) ?? fallback,
          loading: false,
          error: null,
        });
      })
      .catch((error) => {
        if (!isMounted) return;
        setState((prev) => ({
          data: prev.data,
          loading: false,
          error: cached === null ? error : null,
        }));
      });

    return () => {
      isMounted = false;
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, enabled]);

  return state;
}
