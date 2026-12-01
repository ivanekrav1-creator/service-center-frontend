import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../api/client';

interface State<T> {
  data?: T;
  error?: string;
  loading: boolean;
}

/** Минимальный хук загрузки данных: перезапрашивает при смене deps и по reload() */
export function useQuery<T>(fetcher: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<State<T>>({ loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: undefined }));
    fetcher().then(
      (data) => !cancelled && setState({ data, loading: false }),
      (e) => !cancelled && setState({ loading: false, error: errorMessage(e) }),
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
