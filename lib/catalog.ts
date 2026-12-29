import { CATEGORIES, type Category } from '@/data/categories';
import { PLACES, type Place } from '@/data/places';
import { mapCategoryRow, mapPlaceRow, type CategoryRow, type PlaceRow } from '@/lib/mappers';
import { supabase } from '@/lib/supabase';

export type CatalogSource = 'mock' | 'supabase';

export type CatalogResult = {
  places: Place[];
  categories: Category[];
  source: CatalogSource;
};

export async function fetchCatalog(): Promise<CatalogResult> {
  if (!supabase) {
    return { places: PLACES, categories: CATEGORIES, source: 'mock' };
  }

  const [placesRes, categoriesRes] = await Promise.all([
    supabase
      .from('places')
      .select('*, categories(nome)')
      .order('nome', { ascending: true }),
    supabase.from('categories').select('id, nome, emoji, cor').order('id', { ascending: true }),
  ]);

  if (placesRes.error || categoriesRes.error || !placesRes.data || !categoriesRes.data) {
    return { places: PLACES, categories: CATEGORIES, source: 'mock' };
  }

  const categories = (categoriesRes.data as CategoryRow[]).map(mapCategoryRow);
  const places = (placesRes.data as PlaceRow[]).map(mapPlaceRow);
  if (places.length === 0 || categories.length === 0) {
    return { places: PLACES, categories: CATEGORIES, source: 'mock' };
  }

  return { places, categories, source: 'supabase' };
}
