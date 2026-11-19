const EARTH_RADIUS_KM = 6371;

function toRad(degrees: number) {
  return (degrees * Math.PI) / 180;
}

/** Distância em linha reta entre dois pontos (km). */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function formatDistanceKm(km: number): string {
  if (km < 0.1) return '100 m';
  if (km < 1) {
    const metros = Math.round(km * 10) * 100;
    return `${metros} m`;
  }
  return `${km.toFixed(1).replace('.', ',')} km`;
}
