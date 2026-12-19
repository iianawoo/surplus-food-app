import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { offersApi } from '@/api/endpoints';
import { Category } from '@/api/types';
import { BoxImage } from '@/components/BoxImage';
import { Button, Card, Chip, ErrorText, Icon, Input, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { CATEGORY_KEYS, CATEGORY_STYLE, discountPercent } from '@/lib/format';
import { colors, radius } from '@/theme';

const DURATIONS = [1, 2, 3];

function startHours() {
  const now = new Date();
  const first = now.getMinutes() > 0 ? now.getHours() + 1 : now.getHours();
  const hours: number[] = [now.getHours()];
  for (let h = Math.max(first, 8); h <= 23; h++) if (!hours.includes(h)) hours.push(h);
  return hours;
}

export default function NewBoxScreen() {
  const { storeId } = useLocalSearchParams<{ storeId: string }>();
  const { t } = useT();
  const hours = useMemo(startHours, []);

  const [category, setCategory] = useState<Category>('BAKERY');
  const [photo, setPhoto] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [value, setValue] = useState('600');
  const [price, setPrice] = useState('250');
  const [quantity, setQuantity] = useState(5);
  const [startHour, setStartHour] = useState(hours[0]);
  const [duration, setDuration] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const off = discountPercent(Number(price) || 0, Number(value) || 0);

  async function pickPhoto() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.4,
      base64: true,
    });
    if (!res.canceled && res.assets[0]?.base64) {
      setPhoto(`data:image/jpeg;base64,${res.assets[0].base64}`);
    }
  }

  async function publish() {
    const v = Number(value);
    const p = Number(price);
    if (!v || !p) return setError(t.enterValuePrice);
    if (p >= v) return setError(t.priceLower);

    const start = new Date();
    start.setHours(startHour, 0, 0, 0);
    const end = new Date(start.getTime() + duration * 3600 * 1000);

    setLoading(true);
    setError(null);
    try {
      await offersApi.create({
        storeId: Number(storeId), category, description: description.trim(),
        minValue: v, price: p, quantity,
        pickupStart: start.toISOString(), pickupEnd: end.toISOString(), photo,
      });
      router.back();
    } catch (e) {
      setError(errorMessage(e, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled">
      <Txt v="hero">{t.newBox}</Txt>

      <Pressable onPress={pickPhoto} style={styles.photo}>
        {photo ? (
          <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} />
        ) : (
          <BoxImage category={category} photo={null} height={180} iconSize={64} style={StyleSheet.absoluteFill} />
        )}
        <View style={styles.photoBtn}>
          <Icon name="camera" size={18} color={colors.ink} />
          <Txt v="smallBold">{photo ? t.changePhoto : t.addPhoto}</Txt>
        </View>
      </Pressable>

      <Txt v="h2">{t.whatFood}</Txt>
      <View style={styles.wrap}>
        {CATEGORY_KEYS.map((c) => (
          <Chip key={c} label={t.categories[c]} icon={CATEGORY_STYLE[c].icon}
                active={category === c} onPress={() => setCategory(c)} />
        ))}
      </View>

      <Input label={t.insideOptional} placeholder={t.insideHint} value={description}
             onChangeText={setDescription} multiline style={{ minHeight: 64 }} />

      <Card style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Input label={t.valueSom} keyboardType="numeric" value={value} onChangeText={setValue} />
          </View>
          <View style={{ flex: 1 }}>
            <Input label={t.priceSom} keyboardType="numeric" value={price} onChangeText={setPrice} />
          </View>
        </View>
        <View style={[styles.tip, { backgroundColor: off >= 50 ? colors.greenSoft : colors.yellowSoft }]}>
          <Icon name={off >= 50 ? 'check-circle' : 'lightbulb-on-outline'} size={18}
                color={off >= 50 ? colors.green : '#8A6400'} />
          <Txt v="smallBold" color={off >= 50 ? '#0E7C3E' : '#8A6400'} style={{ flex: 1 }}>
            {t.discount} {off}%{off < 50 ? ` · ${t.discountTip}` : ''}
          </Txt>
        </View>

        <View style={styles.row}>
          <Txt v="bodyBold">{t.howMany}</Txt>
          <View style={styles.stepper}>
            <Pressable style={styles.stepBtn} onPress={() => setQuantity(Math.max(1, quantity - 1))}>
              <Icon name="minus" size={20} color={colors.primary} />
            </Pressable>
            <Txt v="h2" style={{ minWidth: 30, textAlign: 'center' }}>{quantity}</Txt>
            <Pressable style={styles.stepBtn} onPress={() => setQuantity(Math.min(50, quantity + 1))}>
              <Icon name="plus" size={20} color={colors.primary} />
            </Pressable>
          </View>
        </View>
      </Card>

      <Txt v="h2">{t.pickupFrom}</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {hours.map((h) => (
          <Chip key={h} label={`${h}:00`} active={startHour === h} onPress={() => setStartHour(h)} />
        ))}
      </ScrollView>

      <Txt v="h2">{t.forHowLong}</Txt>
      <View style={styles.wrap}>
        {DURATIONS.map((d) => (
          <Chip key={d} label={`${d} ${t.h}`} active={duration === d} onPress={() => setDuration(d)} />
        ))}
      </View>

      <View style={styles.summary}>
        <Icon name="clock-outline" size={18} color={colors.primary} />
        <Txt v="bodyBold">{startHour}:00 – {(startHour + duration) % 24}:00</Txt>
      </View>

      <ErrorText text={error} />
      <Button title={`${t.publish} · ${quantity}`} icon="rocket-launch-outline" onPress={publish} loading={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16, paddingBottom: 48 },
  photo: { height: 180, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.primarySoft },
  photoBtn: {
    position: 'absolute', bottom: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.white, paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill,
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tip: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 12, borderRadius: radius.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  summary: {
    flexDirection: 'row', gap: 8, alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill,
  },
});
