import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import MapView, { Marker, type Region } from 'react-native-maps';
import type { Place } from '@/data/places';

const BARRETOS_REGION: Region = {
  latitude: -20.557,
  longitude: -48.567,
  latitudeDelta: 0.07,
  longitudeDelta: 0.08,
};

export type MapRegion = Region;

export type MapViewWrapperHandle = {
  animateTo: (lat: number, lng: number) => void;
};

interface MapViewWrapperProps {
  places: Place[];
  onMarkerPress: (placeId: string) => void;
  showsUserLocation?: boolean;
  initialRegion?: Region;
}

export const MapViewWrapper = forwardRef<MapViewWrapperHandle, MapViewWrapperProps>(
  function MapViewWrapper(
    { places, onMarkerPress, showsUserLocation = false, initialRegion },
    ref
  ) {
    const mapRef = useRef<MapView>(null);
    const placesWithCoords = places.filter((p) => p.lat != null && p.lng != null);

    useImperativeHandle(ref, () => ({
      animateTo: (lat: number, lng: number) => {
        mapRef.current?.animateToRegion(
          {
            latitude: lat,
            longitude: lng,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          },
          500
        );
      },
    }));

    return (
      <MapView
        ref={mapRef}
        style={{ width: '100%', height: '100%' }}
        initialRegion={initialRegion ?? BARRETOS_REGION}
        showsUserLocation={showsUserLocation}
        showsMyLocationButton={false}
      >
        {placesWithCoords.map((place) => (
          <Marker
            key={place.id}
            coordinate={{
              latitude: place.lat!,
              longitude: place.lng!,
            }}
            title={place.nome}
            description={place.categoria}
            onPress={() => onMarkerPress(place.id)}
          />
        ))}
      </MapView>
    );
  }
);
