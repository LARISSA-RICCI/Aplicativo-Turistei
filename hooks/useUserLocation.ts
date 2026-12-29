import { useCallback, useState } from 'react';
import * as Location from 'expo-location';

export type UserCoords = { lat: number; lng: number };

export function useUserLocation() {
  const [coords, setCoords] = useState<UserCoords | null>(null);
  const [permission, setPermission] = useState<Location.PermissionStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestAndLocate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await Location.getForegroundPermissionsAsync();
      let status = current.status;
      if (status !== Location.PermissionStatus.GRANTED) {
        const requested = await Location.requestForegroundPermissionsAsync();
        status = requested.status;
      }
      setPermission(status);
      if (status !== Location.PermissionStatus.GRANTED) {
        setError('Permissão de localização negada. Você pode ativar nas configurações do celular.');
        return null;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const next = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
      setCoords(next);
      return next;
    } catch {
      setError('Não foi possível obter sua localização agora.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    coords,
    permission,
    hasPermission: permission === Location.PermissionStatus.GRANTED,
    loading,
    error,
    requestAndLocate,
  };
}
