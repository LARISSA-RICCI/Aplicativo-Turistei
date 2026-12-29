import type { ImageSourcePropType } from 'react-native';
import type { Category } from '@/data/categories';
import type { Place } from '@/data/places';
import { PLACE_IMAGES } from '@/data/placeImages';
import { formatDistanceKm, haversineKm } from '@/lib/geo';

export type CategoryRow = {
  id: string;
  nome: string;
  emoji: string;
  cor: string;
};

export type PlaceRow = {
  id: string;
  nome: string;
  categoria_id: string;
  avaliacao: number | string;
  votos: number;
  endereco: string;
  preco: string;
  emoji: string;
  aberto: boolean;
  descricao: string | null;
  comodidades: string[] | null;
  distancia: string | null;
  imagem_url: string | null;
  lat: number | null;
  lng: number | null;
  categories?: { nome: string } | { nome: string }[] | null;
};

export function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    nome: row.nome,
    emoji: row.emoji,
    cor: row.cor,
  };
}

export function mapPlaceRow(row: PlaceRow): Place {
  const categoriaRel = Array.isArray(row.categories)
    ? row.categories[0]
    : row.categories;
  return {
    id: row.id,
    nome: row.nome,
    categoria: categoriaRel?.nome ?? '',
    avaliacao: Number(row.avaliacao),
    votos: row.votos,
    endereco: row.endereco,
    preco: row.preco,
    emoji: row.emoji,
    aberto: row.aberto,
    descricao: row.descricao ?? undefined,
    comodidades: row.comodidades ?? undefined,
    distancia: row.distancia ?? undefined,
    imagem: PLACE_IMAGES[row.id],
    imagemUrl: row.imagem_url ?? undefined,
    lat: row.lat ?? undefined,
    lng: row.lng ?? undefined,
  };
}

/** Prefere a foto local do app; se não houver, usa a URL remota. */
export function placeImageSource(
  place: Pick<Place, 'imagem' | 'imagemUrl'>
): ImageSourcePropType | undefined {
  if (place.imagem) return place.imagem;
  if (place.imagemUrl) return { uri: place.imagemUrl };
  return undefined;
}

export function withDistance(
  places: Place[],
  coords: { lat: number; lng: number } | null
): Place[] {
  if (!coords) return places;
  return places.map((place) => {
    if (place.lat == null || place.lng == null) {
      return place.distancia == null ? place : { ...place, distancia: undefined };
    }
    const km = haversineKm(coords.lat, coords.lng, place.lat, place.lng);
    return { ...place, distancia: formatDistanceKm(km) };
  });
}
