import React from 'react';
import { Alert, Text, TouchableOpacity } from 'react-native';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import PerfilScreen from '@/app/(tabs)/perfil';
import LugarDetalheScreen from '@/app/lugar/[id]';
import { FavoritesProvider, useFavorites } from '@/hooks/useFavorites';

const mockData = new Map<string, string>();
const mockEvents: string[] = [];
let mockAuthenticated = true;
let mockInvoke = jest.fn();
const mockReplace = jest.fn();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn((key: string) => Promise.resolve(mockData.get(key) ?? null)),
    setItem: jest.fn((key: string, value: string) => {
      mockData.set(key, value);
      return Promise.resolve();
    }),
    removeItem: jest.fn((key: string) => {
      mockData.delete(key);
      mockEvents.push('clear');
      return Promise.resolve();
    }),
    multiRemove: jest.fn(() => Promise.resolve()),
  },
}));

const mockUser = { id: 'user-a', email: 'a@example.com', user_metadata: {} };
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: mockAuthenticated ? mockUser : null,
    isAuthenticated: mockAuthenticated,
    isConfigured: true,
    loading: false,
    signOut: jest.fn(),
  }),
}));

const mockSignOut = jest.fn(async () => {
  mockEvents.push('signout');
  return { error: null as Error | null };
});
const mockGetSession = jest.fn();

jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: (...args: unknown[]) => mockGetSession(...args),
      signOut: (...args: unknown[]) => mockSignOut(...(args as [])),
    },
    functions: {
      invoke: (...args: unknown[]) => mockInvoke(...args),
    },
    from: () => ({
      select: () => ({
        eq: () => Promise.resolve({ data: [{ place_id: '1' }], error: null }),
      }),
      insert: () => Promise.resolve({ error: null }),
      delete: () => ({ eq: () => ({ eq: () => Promise.resolve({ error: null }) }) }),
    }),
  },
}));

jest.mock('expo-router', () => ({
  router: {
    replace: (...args: unknown[]) => mockReplace(...args),
    push: jest.fn(),
  },
  useRouter: () => ({ canGoBack: () => true, back: jest.fn(), replace: jest.fn() }),
  useLocalSearchParams: () => ({ id: '1' }),
}));

let mockPlaceId = '1';
jest.mock('@/providers/CatalogProvider', () => ({
  useCatalog: () => ({
    places: jest
      .requireActual('@/data/places')
      .PLACES.filter((p: { id: string }) => p.id === mockPlaceId)
      .map((p: object) => ({ ...p, id: '1' })),
  }),
}));
jest.mock('@/components/PlaceImage', () => ({ PlaceImage: () => null }));

const mockOpenURL = jest.fn(() => Promise.resolve());
jest.mock('expo-linking', () => ({
  openURL: (...args: unknown[]) => mockOpenURL(...(args as [])),
}));

function FavoriteProbe() {
  const { favoritos, loaded } = useFavorites();
  return <Text testID="favoritos">{loaded ? `salvos:${favoritos.join(',')}` : 'loading'}</Text>;
}

async function showProfile() {
  const screen = await render(
    <FavoritesProvider>
      <PerfilScreen />
      <FavoriteProbe />
    </FavoritesProvider>
  );
  if (mockAuthenticated) {
    await waitFor(() => expect(screen.getByTestId('favoritos').props.children).toBe('salvos:1'));
  }
  return screen;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockData.clear();
  mockEvents.length = 0;
  mockAuthenticated = true;
  mockPlaceId = '1';
  mockInvoke = jest.fn(async () => {
    mockEvents.push('delete');
    return { data: { deleted: true }, error: null };
  });
  mockGetSession.mockResolvedValue({
    data: { session: { access_token: 'token-a', user: { id: 'user-a' } } },
    error: null,
  });
  mockSignOut.mockImplementation(async () => {
    mockEvents.push('signout');
    return { error: null };
  });
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

describe('exclusão de conta no perfil', () => {
  it('não mostra a opção para quem não está logado', async () => {
    mockAuthenticated = false;
    const screen = await showProfile();
    expect(screen.queryByLabelText('Excluir conta')).toBeNull();
  });

  it('permite cancelar a confirmação sem excluir nada', async () => {
    const screen = await showProfile();
    await fireEvent.press(screen.getByLabelText('Excluir conta'));
    expect(screen.getByText('Excluir sua conta?')).toBeTruthy();
    expect(mockInvoke).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Cancelar'));
    expect(screen.queryByText('Excluir sua conta?')).toBeNull();
    expect(mockInvoke).not.toHaveBeenCalled();
    expect(mockData.get('@turistei_favoritos')).toBe('["1"]');
  });

  it('mantém a conta e os favoritos quando o servidor falha', async () => {
    mockInvoke.mockResolvedValueOnce({ data: null, error: new Error('offline') });
    const screen = await showProfile();
    await fireEvent.press(screen.getByLabelText('Excluir conta'));
    await fireEvent.press(screen.getByLabelText('Excluir definitivamente'));
    await waitFor(() =>
      expect(screen.getByText(/Não foi possível confirmar a exclusão/)).toBeTruthy()
    );
    expect(mockSignOut).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
    expect(mockData.get('@turistei_favoritos')).toBe('["1"]');
    expect(screen.getByTestId('favoritos').props.children).toBe('salvos:1');
  });

  it('exclui a conta, limpa os favoritos locais e encerra a sessão', async () => {
    const screen = await showProfile();
    await fireEvent.press(screen.getByLabelText('Excluir conta'));
    await fireEvent.press(screen.getByLabelText('Excluir definitivamente'));
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/(auth)/login'));
    expect(mockInvoke).toHaveBeenCalledWith('delete-account', {
      method: 'POST',
      headers: { Authorization: 'Bearer token-a' },
      body: { confirm: true },
    });
    expect(mockEvents).toEqual(['delete', 'clear', 'signout']);
    expect(mockSignOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(mockData.has('@turistei_favoritos')).toBe(false);
    expect(screen.getByTestId('favoritos').props.children).toBe('salvos:');
    expect(Alert.alert).toHaveBeenCalledWith('Conta excluída', expect.any(String));
  });

  it('não exclui se a sessão mudou para outra conta', async () => {
    mockGetSession.mockResolvedValueOnce({
      data: { session: { access_token: 'token-b', user: { id: 'user-b' } } },
      error: null,
    });
    const screen = await showProfile();
    await fireEvent.press(screen.getByLabelText('Excluir conta'));
    await fireEvent.press(screen.getByLabelText('Excluir definitivamente'));
    await waitFor(() => expect(screen.getByText(/Sua sessão expirou ou foi alterada/)).toBeTruthy());
    expect(mockInvoke).not.toHaveBeenCalled();
  });

  it('não restaura favoritos se uma atualização de favoritos terminar depois', async () => {
    function Toggle() {
      const { toggleFav } = useFavorites();
      return <TouchableOpacity testID="toggle" onPress={() => toggleFav('2')} />;
    }
    const screen = await render(
      <FavoritesProvider>
        <PerfilScreen />
        <FavoriteProbe />
        <Toggle />
      </FavoritesProvider>
    );
    await waitFor(() => expect(screen.getByTestId('favoritos').props.children).toBe('salvos:1'));
    await fireEvent.press(screen.getByTestId('toggle'));
    await waitFor(() => expect(mockData.get('@turistei_favoritos')).toBe('["1","2"]'));
    await fireEvent.press(screen.getByLabelText('Excluir conta'));
    await fireEvent.press(screen.getByLabelText('Excluir definitivamente'));
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/(auth)/login'));
    await fireEvent.press(screen.getByTestId('toggle'));
    await act(async () => {});
    expect(mockData.has('@turistei_favoritos')).toBe(false);
  });
});

describe('Como chegar', () => {
  it('abre o Google Maps nas coordenadas reais do lugar', async () => {
    mockAuthenticated = false;
    const screen = await render(
      <FavoritesProvider>
        <LugarDetalheScreen />
      </FavoritesProvider>
    );
    expect(screen.getByText('Av. Centenário da Abolição, 555 - América, Barretos - SP')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Como chegar'));
    expect(mockOpenURL).toHaveBeenCalledWith(
      'https://www.google.com/maps/dir/?api=1&destination=-20.5663247,-48.5854307'
    );
  });

  it('desativa a rota quando a localização não foi confirmada', async () => {
    mockAuthenticated = false;
    mockPlaceId = '11';
    const screen = await render(
      <FavoritesProvider>
        <LugarDetalheScreen />
      </FavoritesProvider>
    );
    expect(screen.getByText(/Localização ainda não confirmada/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Como chegar'));
    expect(mockOpenURL).not.toHaveBeenCalled();
  });
});
