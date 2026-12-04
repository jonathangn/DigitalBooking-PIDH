import { useCallback, useEffect, useState } from 'react';
import { ApiError, http, normalizeError } from '../api/client';
import type { Product } from '../types/domain';

export interface UseProductResult {
  product: Partial<Product>;
  loading: boolean;
  error: ApiError | null;
  retry: () => Promise<void>;
}

/**
 * Loads one product by id and refetches when the id changes
 * (e.g. navigating from one product page to another).
 * Images come back sorted by id.
 */
export default function useProduct(id: string | number | undefined): UseProductResult {
  const [product, setProduct] = useState<Partial<Product>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await http.get<Product>(`productos/${id}`);
      const imagenes = [...(data?.imagenes || [])].sort((a, b) => a.id - b.id);
      setProduct({ ...data, imagenes });
    } catch (err) {
      setError(normalizeError(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch, state set after await
    load();
  }, [load]);

  return { product, loading, error, retry: load };
}
