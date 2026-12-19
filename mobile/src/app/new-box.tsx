import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { offersApi } from '@/api/endpoints';
import { Category } from '@/api/types';
import { Button, Card, Chip, colors, ErrorText, Input } from '@/components/ui';
import { CATEGORIES, discountPercent } from '@/lib/format';

const DURATIONS = [1, 2, 3];

function startHours() {
  const now = new Date();
  const first = now.getMinutes() > 0 ? now.getHours() + 1 : now.getHours();
  const hours: number[] = [];
  for (let h = Math.max(first, 8); h <= 23; h++) hours.push(h);
  return hours.length ? hours : [now.getHours()];
}

export default function NewBoxScreen() {
  const { storeId } = useLocalSearchParams<{ storeId: string }>();
  const hours = useMemo(startHours, []);

  const [category, setCategory] = useState<Category>('BAKERY');
  const [description, setDescription] = useState('');
  const [value, setValue] = useState('600');
  const [price, setPrice] = useState('250');
  const [quantity, setQuantity] = useState(5);
  const [startHour, setStartHour] = useState(hours[Math.min(1, hours.length - 1)]);
  const [duration, setDuration] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const off = discountPercent(Number(price) || 0, Number(value) || 0);

  async function publish() {
    const v = Number(value);
    const p = Number(price);
    if (!v || !p) return setError('Enter value and price');
    if (p >= v) return setError('Price must be lower than the box value');

    const start = new Date();
    start.setHours(startHour, 0, 0, 0);
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000);

    setLoading(true);
    setError(null);
    try {
      await offersApi.create({
        storeId: Number(storeId),
        category,
        description: description.trim(),
        minValue: v,
        price: p,
        quantity,
        pickupStart: start.toISOString(),
        pickupEnd: end.toISOString(),
      });
      router.back();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled">
      <Text style={styles.section}>What kind of food?</Text>
      <View style={styles.wrap}>
        {CATEGORIES.map((c) => (
          <Chip key={c.key} label={`${c.emoji} ${c.label}`} active={category === c.key}
                onPress={() => setCategory(c.key)} />
        ))}
      </View>

      <Input label="Usually inside (optional)" placeholder="e.g. lepeshki, samsa, buns"
             value={description} onChangeText={setDescription} multiline style={{ minHeight: 70 }} />

      <Card style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Input label="Box value, сом" keyboardType="numeric" value={value} onChangeText={setValue} />
          </View>
          <View style={{ flex: 1 }}>
            <Input label="Price, сом" keyboardType="numeric" value={price} onChangeText={setPrice} />
          </View>
        </View>
        <Text style={[styles.hint, off >= 50 ? { color: colors.primary } : { color: colors.accent }]}>
          Discount {off}%{off < 50 ? ' · boxes with 50%+ discount sell better' : ' 👍'}
        </Text>

        <View style={styles.row}>
          <Text style={styles.label}>How many boxes?</Text>
          <View style={styles.stepper}>
            <Pressable style={styles.stepBtn} onPress={() => setQuantity(Math.max(1, quantity - 1))}>
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text style={styles.qty}>{quantity}</Text>
            <Pressable style={styles.stepBtn} onPress={() => setQuantity(Math.min(50, quantity + 1))}>
              <Text style={styles.stepText}>＋</Text>
            </Pressable>
          </View>
        </View>
      </Card>

      <Text style={styles.section}>Pickup today from</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {hours.map((h) => (
          <Chip key={h} label={`${h}:00`} active={startHour === h} onPress={() => setStartHour(h)} />
        ))}
      </ScrollView>

      <Text style={styles.section}>For how long</Text>
      <View style={styles.wrap}>
        {DURATIONS.map((d) => (
          <Chip key={d} label={`${d} h`} active={duration === d} onPress={() => setDuration(d)} />
        ))}
      </View>

      <Text style={styles.hint}>
        Pickup: {startHour}:00 – {(startHour + duration) % 24}:00
      </Text>

      <ErrorText text={error} />
      <Button title={`Publish ${quantity} box${quantity > 1 ? 'es' : ''}`} onPress={publish} loading={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16, paddingBottom: 48 },
  section: { fontSize: 17, fontWeight: '700', color: colors.text },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  hint: { fontSize: 14, color: colors.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepBtn: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  stepText: { fontSize: 20, fontWeight: '700', color: colors.primary },
  qty: { fontSize: 20, fontWeight: '800', color: colors.text, minWidth: 28, textAlign: 'center' },
});
