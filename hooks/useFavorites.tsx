import React, { useRef, createContext, useContext, useEffect, useMemo, useCallback, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/hooks/useAuth';
import { idsToAddRemotely, mergeFavoriteIds } from '@/lib/favorites';
import { supabase } from '@/lib/supabase';

const FAVORITES_KEY = '@turistei_favoritos';

async function readLocalFavorites(): Promise<string[]> {
  try {
    await writeQueue;
    const stored = await AsyncStorage.getItem(FAVORITES_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let writeQueue: Promise<void> = Promise.resolve();

// Serializa gravações para preservar a ordem das alterações.
function writeLocalFavorites(ids: string[]): Promise<void> {
  const payload = JSON.stringify(ids);
  writeQueue = writeQueue
    .catch(() => {})
    .then(() => AsyncStorage.setItem(FAVORITES_KEY, payload))
    .catch(() => {});
  return writeQueue;
}

function removeLocalFavorites(): Promise<void> {
  const removal = writeQueue
    .catch(() => {})
    .then(() => AsyncStorage.removeItem(FAVORITES_KEY));
  writeQueue = removal.catch(() => {});
  return removal;
}

function useFavoritesState() {
  const { user, isAuthenticated } = useAuth();
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const generation = useRef(0);
  const deleting = useRef(false);
  const deletedUser = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const current = generation.current;
    if (user && deletedUser.current && user.id !== deletedUser.current) {
      deletedUser.current = null;
    } else if (!user) {
      deletedUser.current = null;
    }
    const stale = () => cancelled || current !== generation.current;

    async function load() {
      const local = await readLocalFavorites();
      if (stale()) return;

      if (isAuthenticated && supabase && user) {
        const { data, error } = await supabase
          .from('favorites')
          .select('place_id')
          .eq('user_id', user.id);

        if (!stale() && !error && data) {
          const remote = data.map((row) => row.place_id as string);
          const missing = idsToAddRemotely(remote, local);
          if (missing.length > 0) {
            await supabase.from('favorites').insert(
              missing.map((place_id) => ({ user_id: user.id, place_id }))
            );
          }
          if (stale()) return;
          const merged = mergeFavoriteIds(remote, local);
          setFavoritos(merged);
          await writeLocalFavorites(merged);
          if (!stale()) setLoaded(true);
          return;
        }
      }

      if (!stale()) {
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
      if (deleting.current || (user && deletedUser.current === user.id)) return;
      const current = generation.current;
      setFavoritos((prev) => {
        if (deleting.current || current !== generation.current) return prev;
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
            if (error && !deleting.current && current === generation.current) {
              // Reverte visualmente se o servidor recusar.
              setFavoritos((previous) => {
                if (current !== generation.current) return previous;
                const reverted = adding
                  ? previous.filter((item) => item !== id)
                  : previous.includes(id)
                    ? previous
                    : [...previous, id];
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

  const setAccountDeletionPending = useCallback((pending: boolean) => {
    deleting.current = pending;
  }, []);

  const clearDeletedAccountFavorites = useCallback(async () => {
    generation.current += 1;
    deletedUser.current = user?.id ?? null;
    deleting.current = false;
    setFavoritos([]);
    setLoaded(true);
    await removeLocalFavorites();
  }, [user]);

  return {
    favoritos,
    toggleFav,
    isFavorite,
    loaded,
    setAccountDeletionPending,
    clearDeletedAccountFavorites,
  };
}

const FavoritesContext = createContext<ReturnType<typeof useFavoritesState> | undefined>(undefined);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const {
    favoritos,
    toggleFav,
    isFavorite,
    loaded,
    setAccountDeletionPending,
    clearDeletedAccountFavorites,
  } = useFavoritesState();
  const value = useMemo(
    () => ({
      favoritos,
      toggleFav,
      isFavorite,
      loaded,
      setAccountDeletionPending,
      clearDeletedAccountFavorites,
    }),
    [
      favoritos,
      toggleFav,
      isFavorite,
      loaded,
      setAccountDeletionPending,
      clearDeletedAccountFavorites,
    ]
  );
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites precisa de FavoritesProvider');
  return context;
}
