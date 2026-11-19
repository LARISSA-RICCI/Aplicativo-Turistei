import React, { forwardRef, useImperativeHandle } from 'react';
import { View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import type { Place } from '@/data/places';

export type MapRegion = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

export type MapViewWrapperHandle = {
  animateTo: (lat: number, lng: number) => void;
};

interface MapViewWrapperProps {
  places: Place[];
  onMarkerPress: (placeId: string) => void;
  showsUserLocation?: boolean;
  initialRegion?: MapRegion;
}

export const MapViewWrapper = forwardRef<MapViewWrapperHandle, MapViewWrapperProps>(
  function MapViewWrapper(_props, ref) {
    useImperativeHandle(ref, () => ({
      animateTo: () => {},
    }));

    return (
      <View className="flex-1 items-center justify-center">
        <MaterialIcons name="map" size={80} color={colors.primaryMuted} />
        <Text className="text-lg font-bold text-text mt-3">Mapa</Text>
        <Text className="text-[13px] text-textSecondary mt-1">
          O mapa está disponível em iOS e Android
        </Text>
      </View>
    );
  }
);
