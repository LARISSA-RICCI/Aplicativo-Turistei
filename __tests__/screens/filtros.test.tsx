import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import FiltrosScreen from '@/app/filtros';
import ResultadosScreen from '@/app/(tabs)/buscar/resultados';
import { FiltersProvider } from '@/hooks/useFilters';
import type { Place } from '@/data/places';

jest.mock('expo-router', () => ({
  useRouter: () => ({ canGoBack: () => true, back: jest.fn(), replace: jest.fn(), push: jest.fn() }),
  useLocalSearchParams: () => ({ q: '' }),
}));
jest.mock('@/providers/CatalogProvider', () => ({
  useCatalog: () => ({
    places: jest.requireActual('@/data/places').PLACES,
    categories: jest.requireActual('@/data/categories').CATEGORIES,
  }),
}));
jest.mock('@/hooks/useFavorites', () => ({
  useFavorites: () => ({ toggleFav: jest.fn(), isFavorite: () => false }),
}));
jest.mock('@/components', () => {
  const React = jest.requireActual('react');
  const { Text } = jest.requireActual('react-native');
  return {
    CategoryChip: () => null,
    PlaceCardGrid: ({ place }: { place: Place }) => React.createElement(Text, null, place.nome),
  };
});

it('aplica os filtros aos resultados e permite limpar', async () => {
  const screen = await render(
    <FiltersProvider>
      <FiltrosScreen />
      <ResultadosScreen />
    </FiltersProvider>
  );
  expect(screen.getByText('12 lugares encontrados')).toBeTruthy();
  await fireEvent.press(screen.getByText('Padarias'));
  expect(screen.getByText('12 lugares encontrados')).toBeTruthy();
  await fireEvent.press(screen.getByText('Aplicar Filtros'));
  expect(screen.getByText('2 lugares encontrados')).toBeTruthy();
  expect(screen.getByText('La Maison 22 Street')).toBeTruthy();
  await fireEvent.press(screen.getByText('Limpar filtros aplicados'));
  expect(screen.getByText('12 lugares encontrados')).toBeTruthy();
});
