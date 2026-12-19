import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { Button, Card, colors } from './ui';

const STEPS = {
  BUYER: [
    'Find a surprise box from a place nearby',
    'Reserve it in the app',
    'Come in the pickup time and show your QR code',
  ],
  SELLER: [
    'Publish a box with the food left at the end of the day',
    'Buyers reserve it in the app',
    'Scan the buyer QR code when they come',
  ],
};

export function ProfileView() {
  const { user, logout } = useAuth();
  const seller = user?.role === 'SELLER';

  async function onLogout() {
    await logout();
    router.replace('/login');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.muted}>{seller ? 'Seller account' : 'Buyer account'}</Text>

      <Card style={{ marginTop: 28, gap: 10 }}>
        <Text style={styles.cardTitle}>How it works</Text>
        {(seller ? STEPS.SELLER : STEPS.BUYER).map((s, i) => (
          <Text key={i} style={styles.muted}>{i + 1}. {s}</Text>
        ))}
      </Card>

      <View style={{ marginTop: 'auto', marginBottom: 24 }}>
        <Button title="Log out" variant="danger" onPress={onLogout} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 24, backgroundColor: colors.background },
  avatar: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginTop: 16,
  },
  avatarText: { color: colors.white, fontSize: 30, fontWeight: '800' },
  name: { fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 14 },
  muted: { fontSize: 15, color: colors.muted, marginTop: 2 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
});
