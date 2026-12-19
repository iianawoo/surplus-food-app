import * as Location from 'expo-location';

// city centre, used when permission is denied
export const BISHKEK = { latitude: 42.8746, longitude: 74.6122 };

export async function currentPosition(): Promise<{ latitude: number; longitude: number; real: boolean }> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return { ...BISHKEK, real: false };
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { latitude: pos.coords.latitude, longitude: pos.coords.longitude, real: true };
  } catch {
    return { ...BISHKEK, real: false };
  }
}
