import { useEffect, useState } from "react";

import { errorMessage } from "./helpers";

// Basit veri çekme hook'u: deps değişince ya da reload() çağrılınca tekrar yükler.
export function useFetch(fetcher, deps) {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetcher()
      .then((response) => {
        if (!cancelled) {
          setState({ data: response.data, error: "", loading: false });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState({ data: null, error: errorMessage(error), loading: false });
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}
