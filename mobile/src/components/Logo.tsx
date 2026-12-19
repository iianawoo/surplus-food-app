import { Text, View } from 'react-native';
import { useT } from '@/i18n';
import { colors, fonts } from '@/theme';
import { BrandMark } from './BrandMark';

export function Logo({ size = 120, light }: { size?: number; light?: boolean }) {
  const { t } = useT();
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <BrandMark width={size} />
      <Text style={{
        fontFamily: fonts.brand, fontSize: size * 0.34, letterSpacing: 2,
        color: light ? colors.white : colors.brandBrown,
      }}>
        {t.appName.toUpperCase()}
      </Text>
    </View>
  );
}
