import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextInput, TextInputProps, TextProps, TextStyle,
  View, ViewStyle,
} from 'react-native';
import { colors, fonts, gradients, radius, shadow } from '@/theme';

export { colors, shadow };

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export function Icon({ name, size = 20, color = colors.ink }: { name: IconName; size?: number; color?: string }) {
  return <MaterialCommunityIcons name={name} size={size} color={color} />;
}

type Variant = 'hero' | 'h1' | 'h2' | 'h3' | 'body' | 'bodyBold' | 'small' | 'smallBold' | 'caption';

const variants: Record<Variant, TextStyle> = {
  hero: { fontFamily: fonts.display, fontSize: 30, lineHeight: 38 },
  h1: { fontFamily: fonts.display, fontSize: 24, lineHeight: 31 },
  h2: { fontFamily: fonts.display, fontSize: 18, lineHeight: 24 },
  h3: { fontFamily: fonts.extrabold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21 },
  bodyBold: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  smallBold: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.extrabold, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase' },
};

export function Txt({ v = 'body', color = colors.text, style, ...rest }: TextProps & { v?: Variant; color?: string }) {
  return <Text {...rest} style={[variants[v], { color }, style]} />;
}

type ButtonProps = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'outline' | 'danger' | 'dark';
  disabled?: boolean;
  icon?: IconName;
};

export function Button({ title, onPress, loading, variant = 'primary', disabled, icon }: ButtonProps) {
  const content = (tint: string) =>
    loading ? (
      <ActivityIndicator color={tint} />
    ) : (
      <View style={styles.btnRow}>
        {icon ? <Icon name={icon} size={20} color={tint} /> : null}
        <Text style={[styles.btnText, { color: tint }]}>{title}</Text>
      </View>
    );

  return (
    <Pressable onPress={onPress} disabled={loading || disabled}
               style={({ pressed }) => [{ opacity: disabled ? 0.5 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
      {variant === 'primary' ? (
        <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
          {content(colors.white)}
        </LinearGradient>
      ) : variant === 'dark' ? (
        <View style={[styles.btn, { backgroundColor: colors.ink }]}>{content(colors.white)}</View>
      ) : (
        <View style={[styles.btn, styles.btnOutline, variant === 'danger' && { borderColor: colors.danger }]}>
          {content(variant === 'danger' ? colors.danger : colors.primary)}
        </View>
      )}
    </Pressable>
  );
}

export function Input(props: TextInputProps & { label?: string; icon?: IconName }) {
  const { label, icon, style, ...rest } = props;
  return (
    <View style={{ gap: 6 }}>
      {label ? <Txt v="smallBold">{label}</Txt> : null}
      <View style={styles.inputWrap}>
        {icon ? <Icon name={icon} size={20} color={colors.muted} /> : null}
        <TextInput placeholderTextColor={colors.muted} {...rest} style={[styles.input, style]} />
      </View>
    </View>
  );
}

export function ErrorText({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <View style={styles.errorBox}>
      <Icon name="alert-circle-outline" size={18} color={colors.danger} />
      <Txt v="small" color={colors.danger} style={{ flex: 1 }}>{text}</Txt>
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Badge({ text, color, bg, icon }: { text: string; color: string; bg: string; icon?: IconName }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      {icon ? <Icon name={icon} size={13} color={color} /> : null}
      <Text style={[styles.badgeText, { color }]}>{text}</Text>
    </View>
  );
}

export function Chip({ label, active, onPress, icon }: { label: string; active: boolean; onPress: () => void; icon?: IconName }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      {icon ? <Icon name={icon} size={16} color={active ? colors.white : colors.ink} /> : null}
      <Text style={[styles.chipText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({ icon, title, text }: { icon: IconName; title: string; text?: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={40} color={colors.primary} />
      </View>
      <Txt v="h2" style={{ textAlign: 'center' }}>{title}</Txt>
      {text ? <Txt color={colors.muted} style={{ textAlign: 'center' }}>{text}</Txt> : null}
    </View>
  );
}

export function Loading() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  btnOutline: { borderWidth: 1.5, borderColor: colors.primary, backgroundColor: colors.white },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { fontFamily: fonts.extrabold, fontSize: 16 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: 14, backgroundColor: colors.white,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 16, fontFamily: fonts.semibold, color: colors.text },
  errorBox: {
    flexDirection: 'row', gap: 8, alignItems: 'center',
    backgroundColor: colors.dangerSoft, padding: 12, borderRadius: radius.sm,
  },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, ...shadow },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill,
  },
  badgeText: { fontSize: 12, fontFamily: fonts.extrabold },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill,
    backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 14, fontFamily: fonts.bold, color: colors.ink },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 32, gap: 10 },
  emptyIcon: {
    width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primarySoft,
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
});
