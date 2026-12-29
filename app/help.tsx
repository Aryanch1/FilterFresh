import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GhostButton, GlassCard, Screen, SectionTitle } from '@/components/ui';
import { appName, appVersion, firebaseConfigured } from '@/lib/config';
import { palette, type } from '@/lib/theme';
import { DEMO_NOTE, DISCLAIMER } from '@/lib/types';

const FAQS: { q: string; a: string }[] = [
  { q: 'How do the gauges work?', a: 'Each item has an installed date and a lifespan in days. The ring fills as the lifespan is used. Fresh means more than 14 days left, due soon means 14 days or less, and overdue means the due date has passed.' },
  { q: 'What is the next 30 days list?', a: 'Every item due within 30 days, including overdue ones, grouped by store type with a subtotal per group and an estimated total. One trip per store type.' },
  { q: 'What happens when I mark replaced?', a: 'The installed date resets to today, the replacement count goes up by one, and the change is written to History. The gauge starts fresh.' },
  { q: 'Which lifespans should I use?', a: 'Start with the defaults per type, then adjust to the manufacturer guidance for your model and home. Dusty homes and pets usually shorten HVAC filter life.' },
  { q: 'Is this professional advice?', a: 'No. FilterFresh is a reminder aid for dates you enter. Always follow the manufacturer instructions, and for smoke and carbon monoxide alarms follow local safety guidance and test alarms regularly.' },
  { q: 'Do I need an account?', a: 'No. Guest mode works fully for this visit. With an account, your profile and items sync under your own private space once accounts are configured.' },
];
export default function HelpScreen() {
  const router = useRouter();
  return (
    <Screen eyebrow="FILTERFRESH · HELP" title="Help and about" sub={appName + ' version ' + appVersion + '. Accounts ' + (firebaseConfigured ? 'are configured.' : 'are not set up yet; guest mode works fully.')}>
      {FAQS.map((f) => (
        <GlassCard key={f.q}>
          <Text style={type.subtitle}>{f.q}</Text>
          <Text style={styles.body}>{f.a}</Text>
        </GlassCard>
      ))}
      <SectionTitle>Good to know</SectionTitle>
      <GlassCard>
        <Text style={styles.body}>{DEMO_NOTE}</Text>
        <Text style={styles.body}>{DISCLAIMER}</Text>
        <GhostButton label="Back to Today" onPress={() => router.replace('/')} />
        <GhostButton label="Open Profile" onPress={() => router.replace('/settings')} />
      </GlassCard>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
});
