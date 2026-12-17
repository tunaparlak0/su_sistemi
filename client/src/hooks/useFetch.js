import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

// Sayfa açılışında (ve deps değiştiğinde) veri çeker; bileşen kapandıktan sonra gelen cevabı yok sayar.
// reload() listeyi yeniler, setData() veriyi elle günceller.
export default function useFetch(fetcher, deps = []) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ key: null, data: null, error: '' });

  const fetcherRef = useRef(fetcher);
  useLayoutEffect(() => {
    fetcherRef.current = fetcher;
  });

  const key = JSON.stringify([...deps, version]);

  useEffect(() => {
    let active = true;
    fetcherRef.current()
      .then((data) => active && setState({ key, data, error: '' }))
      .catch((err) => active && setState((s) => ({ key, data: s.data, error: err.message || "Veriler alınamadı." })));
    return () => {
      active = false;
    };
  }, [key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback((data) => setState((s) => ({ ...s, data })), []);

  const loading = state.key !== key;
  return { data: state.data, loading, error: loading ? '' : state.error, reload, setData };
}
