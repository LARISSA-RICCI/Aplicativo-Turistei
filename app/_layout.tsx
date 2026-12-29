import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FavoritesProvider } from '@/hooks/useFavorites';
import { FiltersProvider } from '@/hooks/useFilters';
import { CatalogProvider } from '@/providers/CatalogProvider';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <CatalogProvider>
        <FavoritesProvider>
          <FiltersProvider>
            <StatusBar style="dark" backgroundColor="#F5F5F5" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen
                name="filtros"
                options={{ presentation: 'modal', title: 'Filtros' }}
              />
            </Stack>
          </FiltersProvider>
        </FavoritesProvider>
      </CatalogProvider>
    </SafeAreaProvider>
  );
}
