import Constants from 'expo-constants';
import { Platform } from 'react-native';

// used only if the address can't be detected (e.g. tunnel mode)
const FALLBACK_IP = '172.20.10.2';

// expo dev server runs on the same laptop as the backend,
// so we take its ip from hostUri ("192.168.0.5:8082")
const devHost = Constants.expoConfig?.hostUri?.split(':')[0];
const lanHost = devHost && /^\d+\.\d+\.\d+\.\d+$/.test(devHost) ? devHost : FALLBACK_IP;

export const API_URL = Platform.OS === 'web' ? 'http://localhost:8081' : `http://${lanHost}:8081`;
