import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { photoUrl } from '@/api/client';
import { Category } from '@/api/types';
import { CATEGORY_STYLE } from '@/lib/format';
import { colors } from '@/theme';
import { Icon } from './ui';

// seller photo if there is one, otherwise a gradient with the category icon
export function BoxImage({ category, photo, height, iconSize = 52, style }: {
  category: Category;
  photo: string | null;
  height: number;
  iconSize?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const url = photoUrl(photo);
  const cs = CATEGORY_STYLE[category];

  if (url) {
    return (
      <View style={[{ height }, style]}>
        <Image source={{ uri: url }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      </View>
    );
  }
  return (
    <LinearGradient colors={cs.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    style={[{ height, alignItems: 'center', justifyContent: 'center' }, style]}>
      <View style={styles.circle1} />
      <View style={styles.circle2} />
      <Icon name={cs.icon} size={iconSize} color={colors.white} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  circle1: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.14)', top: -50, right: -30,
  },
  circle2: {
    position: 'absolute', width: 110, height: 110, borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.10)', bottom: -40, left: -20,
  },
});
