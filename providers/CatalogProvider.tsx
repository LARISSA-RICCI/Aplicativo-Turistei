import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CATEGORIES, type Category } from '@/data/categories';
import { PLACES, type Place } from '@/data/places';
import { fetchCatalog, type CatalogSource } from '@/lib/catalog';

type CatalogContextValue = {
  places: Place[];
  categories: Category[];
  loading: boolean;
  source: CatalogSource;
  refresh: () => Promise<void>;
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [places, setPlaces] = useState<Place[]>(PLACES);
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [source, setSource] = useState<CatalogSource>('mock');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchCatalog();
      setPlaces(result.places);
      setCategories(result.categories);
      setSource(result.source);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ places, categories, loading, source, refresh }),
    [places, categories, loading, source, refresh]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog deve ser usado dentro de CatalogProvider');
  }
  return ctx;
}
