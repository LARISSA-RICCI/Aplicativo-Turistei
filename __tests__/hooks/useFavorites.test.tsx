import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FavoritesProvider, useFavorites } from '@/hooks/useFavorites';

const mockData = new Map<string, string>();
let mockAuthenticated = true;
const mockInsert = jest.fn(() => Promise.resolve({ error: null }));
const mockDeleteEq = jest.fn(() => Promise.resolve({ error: null }));

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn((key: string) => Promise.resolve(mockData.get(key) ?? null)),
    setItem: jest.fn((key: string, value: string) => {
      mockData.set(key, value);
      return Promise.resolve();
    }),
  },
}));

const mockUser = { id: 'user-1' };
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: mockAuthenticated ? mockUser : null,
    isAuthenticated: mockAuthenticated,
  }),
}));

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => Promise.resolve({ data: [{ place_id: '1' }], error: null }),
      }),
      insert: (...args: unknown[]) => mockInsert(...(args as [])),
      delete: () => ({
        eq: () => ({ eq: (...args: unknown[]) => mockDeleteEq(...(args as [])) }),
      }),
    }),
  },
}));

function Consumer({ name }: { name: string }) {
  const { favoritos, toggleFav, loaded } = useFavorites();
  return (
    <TouchableOpacity onPress={() => toggleFav('2')} testID={name}>
      <Text testID={`${name}-value`}>{loaded ? favoritos.join(',') : 'loading'}</Text>
    </TouchableOpacity>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockData.clear();
  mockAuthenticated = true;
});

describe('favoritos compartilhados', () => {
  it('compartilha favoritos entre telas e sincroniza com a conta', async () => {
    const screen = await render(
      <FavoritesProvider>
        <Consumer name="primeiro" />
        <Consumer name="segundo" />
      </FavoritesProvider>
    );
    await waitFor(() => expect(screen.getByTestId('primeiro-value').props.children).toBe('1'));
    await fireEvent.press(screen.getByTestId('primeiro'));
    await waitFor(() => expect(screen.getByTestId('segundo-value').props.children).toBe('1,2'));
    expect(mockInsert).toHaveBeenCalledWith({ user_id: 'user-1', place_id: '2' });
    await waitFor(async () => expect(await AsyncStorage.getItem('@turistei_favoritos')).toBe('["1","2"]'));

    await fireEvent.press(screen.getByTestId('segundo'));
    await waitFor(() => expect(screen.getByTestId('primeiro-value').props.children).toBe('1'));
    expect(mockDeleteEq).toHaveBeenCalledWith('place_id', '2');
  });

  it('mantém favoritos locais sem login', async () => {
    mockAuthenticated = false;
    mockData.set('@turistei_favoritos', '["3"]');
    const screen = await render(
      <FavoritesProvider>
        <Consumer name="primeiro" />
        <Consumer name="segundo" />
      </FavoritesProvider>
    );
    await waitFor(() => expect(screen.getByTestId('primeiro-value').props.children).toBe('3'));
    await fireEvent.press(screen.getByTestId('primeiro'));
    await waitFor(() => expect(screen.getByTestId('segundo-value').props.children).toBe('3,2'));
    expect(mockInsert).not.toHaveBeenCalled();
  });
});
