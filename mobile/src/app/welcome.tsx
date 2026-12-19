import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { storage } from '@/auth/storage';
import { Logo } from '@/components/Logo';
import { Button, Icon, IconName, Txt } from '@/components/ui';
import { LANGS, useT } from '@/i18n';
import { colors, gradients, radius } from '@/theme';

const ICONS: IconName[] = ['leaf', 'ticket-confirmation-outline', 'qrcode-scan'];

export default function WelcomeScreen() {
  const { t, lang, setLang } = useT();
  const [step, setStep] = useState(0);
  const slide = t.onboarding[step];
  const last = step === t.onboarding.length - 1;

  async function finish() {
    await storage.set('onboarded', '1');
    router.replace('/login');
  }

  return (
    <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <View style={styles.langs}>
            {LANGS.map((l) => (
              <Pressable key={l.key} onPress={() => setLang(l.key)}
                         style={[styles.lang, lang === l.key && { backgroundColor: colors.white }]}>
                <Txt v="smallBold" color={lang === l.key ? colors.primary : colors.white}>{l.key.toUpperCase()}</Txt>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={finish}><Txt v="bodyBold" color={colors.white}>{t.skip}</Txt></Pressable>
        </View>

        <View style={styles.center}>
          {step === 0 ? <Logo size={190} light /> : (
            <View style={styles.bigIcon}>
              <Icon name={ICONS[step]} size={72} color={colors.primary} />
            </View>
          )}
          <Txt v="hero" color={colors.white} style={styles.title}>{slide.title}</Txt>
          <Txt color="rgba(255,255,255,0.9)" style={styles.text}>{slide.text}</Txt>
        </View>

        <View style={{ gap: 20 }}>
          <View style={styles.dots}>
            {t.onboarding.map((_, i) => (
              <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
            ))}
          </View>
          <Button title={last ? t.start : t.next} variant="dark" icon={last ? 'arrow-right' : undefined}
                  onPress={() => (last ? finish() : setStep(step + 1))} />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 24 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  langs: { flexDirection: 'row', gap: 6, backgroundColor: 'rgba(255,255,255,0.2)', padding: 4, borderRadius: radius.pill },
  lang: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  bigIcon: {
    width: 150, height: 150, borderRadius: 75, backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center',
  },
  title: { textAlign: 'center', marginTop: 12 },
  text: { textAlign: 'center', fontSize: 17, lineHeight: 25, paddingHorizontal: 8 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.45)' },
  dotActive: { width: 28, backgroundColor: colors.white },
});
