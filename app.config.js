const LOCATION_MESSAGE =
  'O Turistei usa sua localização para mostrar lugares perto de você e sua posição no mapa.';

module.exports = ({ config }) => {
  const mapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

  return {
    ...config,
    ios: {
      ...config.ios,
      infoPlist: {
        ...(config.ios?.infoPlist ?? {}),
        NSLocationWhenInUseUsageDescription: LOCATION_MESSAGE,
      },
      config: {
        ...(config.ios?.config ?? {}),
        googleMapsApiKey: mapsApiKey,
      },
    },
    android: {
      ...config.android,
      permissions: [
        ...new Set([
          ...(config.android?.permissions ?? []),
          'ACCESS_COARSE_LOCATION',
          'ACCESS_FINE_LOCATION',
        ]),
      ],
      config: {
        ...(config.android?.config ?? {}),
        googleMaps: {
          apiKey: mapsApiKey,
        },
      },
    },
    plugins: [
      ...(config.plugins ?? []),
      [
        'expo-location',
        {
          locationWhenInUsePermission: LOCATION_MESSAGE,
        },
      ],
    ],
  };
};
