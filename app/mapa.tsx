import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import {
  MapViewWrapper,
  type MapViewWrapperHandle,
} from '@/components/MapViewWrapper';
import { PlaceImage } from '@/components/PlaceImage';
import { useUserLocation } from '@/hooks/useUserLocation';
import { placeImageSource, withDistance } from '@/lib/mappers';
import { useCatalog } from '@/providers/CatalogProvider';
import { useFilters } from '@/hooks/useFilters';
import { filterPlaces } from '@/lib/placeFilters';
import { colors } from '@/constants/theme';

export default function MapaScreen() {
  const router = useRouter();
  const { places } = useCatalog();
  const { filters } = useFilters();
  const mapRef = useRef<MapViewWrapperHandle>(null);
  const { coords, hasPermission, loading: locating, error, requestAndLocate } =
    useUserLocation();
  const [searchQuery, setSearchQuery] = useState('Barretos');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/buscar/resultados');
    }
  };

  const locatedPlaces = useMemo(
    () => filterPlaces(withDistance(places, coords), '', filters),
    [places, coords, filters]
  );

  const placesWithCoords = useMemo(
    () => locatedPlaces.filter((p) => p.lat != null && p.lng != null),
    [locatedPlaces]
  );
  const selectedPlace =
    placesWithCoords.find((p) => p.id === selectedPlaceId) ?? placesWithCoords[0];

  const handleMyLocation = async () => {
    const next = await requestAndLocate();
    if (next) {
      mapRef.current?.animateTo(next.lat, next.lng);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-row items-center p-4 gap-3">
        <TouchableOpacity
          className="min-w-[44px] min-h-[44px] items-center justify-center -ml-1"
          onPress={handleBack}
          accessibilityLabel="Voltar"
          accessibilityRole="button"
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View className="flex-1 flex-row items-center bg-primaryLight rounded-xl px-4 h-[46px] gap-2.5">
          <MaterialIcons name="search" size={20} color={colors.textMuted} />
          <TextInput
            className="flex-1 text-base text-text py-2"
            placeholder="Barretos"
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity
          className="min-w-[44px] min-h-[44px] items-center justify-center"
          onPress={handleMyLocation}
          disabled={locating}
          accessibilityLabel="Minha localização"
          accessibilityHint="Solicita a permissão e centraliza o mapa na sua posição"
          accessibilityRole="button"
        >
          <MaterialIcons
            name="my-location"
            size={24}
            color={locating ? colors.textMuted : colors.primary}
          />
        </TouchableOpacity>
        <TouchableOpacity
          className="min-w-[44px] min-h-[44px] items-center justify-center"
          onPress={() => router.push('/filtros')}
          accessibilityLabel="Filtros"
          accessibilityRole="button"
        >
          <MaterialIcons name="filter-list" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {error ? (
        <Text className="px-5 pb-2 text-xs text-error">{error}</Text>
      ) : null}

      <View className="flex-1 mx-4 rounded-2xl overflow-hidden">
        <MapViewWrapper
          ref={mapRef}
          places={locatedPlaces}
          onMarkerPress={setSelectedPlaceId}
          showsUserLocation={hasPermission}
        />
      </View>

      {selectedPlace && (
        <View className="flex-row bg-surface m-4 rounded-2xl overflow-hidden shadow-lg">
          <View
            className="w-[100px] h-[100px] items-center justify-center overflow-hidden"
            style={{
              backgroundColor: placeImageSource(selectedPlace)
                ? '#1A1A1A'
                : `${colors.primary}33`,
            }}
          >
            <PlaceImage
              source={placeImageSource(selectedPlace)}
              emoji={selectedPlace.emoji}
              accessibilityLabel={`Foto de ${selectedPlace.nome}`}
            />
          </View>
          <View className="flex-1 p-4 justify-center">
            <Text className="text-lg font-bold text-text">
              {selectedPlace.nome}
            </Text>
            <Text className="text-sm text-textSecondary mt-1">
              ⭐ {selectedPlace.avaliacao} •{' '}
              {selectedPlace.distancia ?? selectedPlace.endereco}
            </Text>
            <TouchableOpacity
              className="mt-3 self-start bg-primary px-4 py-2.5 rounded-lg min-h-[44px] justify-center"
              onPress={() =>
                router.push({
                  pathname: '/lugar/[id]',
                  params: { id: selectedPlace.id },
                })
              }
            >
              <Text className="text-sm font-bold text-white">Ver mais</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
