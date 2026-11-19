import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/hooks/useAuth';
import { idsToAddRemotely, mergeFavoriteIds } from '@/lib/favorites';
import { supabase } from '@/lib/supabase';

const FAVORITES_KEY = '@turistei_favoritos';

async function readLocalFavorites(): Promise<string[]> {
  try {
    const stored = await AsyncStorage.getItem(FAVORITES_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalFavorites(ids: string[]) {
  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(ids)).catch(() => {});
}

export function useFavorites() {
  const { user, isAuthenticated } = useAuth();
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const local = await readLocalFavorites();

      if (isAuthenticated && supabase && user) {
        const { data, error } = await supabase
          .from('favorites')
          .select('place_id')
          .eq('user_id', user.id);

        if (!cancelled && !error && data) {
          const remote = data.map((row) => row.place_id as string);
          const missing = idsToAddRemotely(remote, local);
          if (missing.length > 0) {
            await supabase.from('favorites').insert(
              missing.map((place_id) => ({ user_id: user.id, place_id }))
            );
          }
          const merged = mergeFavoriteIds(remote, local);
          setFavoritos(merged);
          await writeLocalFavorites(merged);
          setLoaded(true);
          return;
        }
      }

      if (!cancelled) {
        setFavoritos(local);
        setLoaded(true);
      }
    }

    setLoaded(false);
    load();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user]);

  const toggleFav = useCallback(
    (id: string) => {
      setFavoritos((prev) => {
        const adding = !prev.includes(id);
        const next = adding ? [...prev, id] : prev.filter((item) => item !== id);
        writeLocalFavorites(next);
        if (isAuthenticated && supabase && user) {
          const query = adding
            ? supabase.from('favorites').insert({ user_id: user.id, place_id: id })
            : supabase
                .from('favorites')
                .delete()
                .eq('user_id', user.id)
                .eq('place_id', id);
          query.then(({ error }) => {
            if (error) {
              // Reverte visualmente se o servidor recusar.
              setFavoritos((current) => {
                const reverted = adding
                  ? current.filter((item) => item !== id)
                  : current.includes(id)
                    ? current
                    : [...current, id];
                writeLocalFavorites(reverted);
                return reverted;
              });
            }
          });
        }
        return next;
      });
    },
    [isAuthenticated, user]
  );

  const isFavorite = useCallback(
    (id: string) => favoritos.includes(id),
    [favoritos]
  );

  return { favoritos, toggleFav, isFavorite, loaded };
}
