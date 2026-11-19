import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CatalogProvider } from '@/providers/CatalogProvider';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <CatalogProvider>
        <StatusBar style="dark" backgroundColor="#F5F5F5" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="filtros"
            options={{ presentation: 'modal', title: 'Filtros' }}
          />
        </Stack>
      </CatalogProvider>
    </SafeAreaProvider>
  );
}
