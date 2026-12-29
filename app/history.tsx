import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BlueprintCard, GhostButton, GlassCard, Rise, Screen, SectionTitle } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { dateLabel, timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const router = useRouter();
  const { history, clearHistory, items } = useApp();
  const [notice, setNotice] = useState<string | null>(null);
  const replaced = items.filter((i) => i.replacements > 0);
  return (
    <Screen eyebrow="FILTERFRESH · HISTORY" title="Replacement log" sub="Past coach plans, added items and replacements, kept for one tap reuse. Selections start fresh every visit; history stays.">
      {notice ? <GlassCard><Text style={styles.notice}>{notice}</Text></GlassCard> : null}
      <SectionTitle>Replaced before</SectionTitle>
      {replaced.length === 0 ? (
        <GlassCard><Text style={styles.body}>Nothing marked replaced yet. When you swap a filter or battery, mark it replaced and it lands here with its count.</Text></GlassCard>
      ) : replaced.map((i, idx) => (
        <Rise key={i.id} index={idx}>
          <BlueprintCard>
            <Text style={type.subtitle}>{i.name}</Text>
            <Text style={styles.body}>{i.location} · replaced {i.replacements}x{i.lastReplacedAt ? ' · last on ' + dateLabel(i.lastReplacedAt) : ''} · installed {i.installedISO}</Text>
          </BlueprintCard>
        </Rise>
      ))}
      <SectionTitle>Activity</SectionTitle>
      {history.length === 0 ? (
        <GlassCard>
          <Text style={styles.body}>No history yet. Coach plans, added items and replacements will appear here.</Text>
          <GhostButton label="Open the coach" onPress={() => router.replace('/coach')} />
        </GlassCard>
      ) : history.map((h, idx) => (
        <Rise key={h.id} index={idx}>
          <BlueprintCard>
            <View style={styles.rowBetween}>
              <Text style={[type.subtitle, { flex: 1 }]}>{h.title}</Text>
              <Text style={styles.caption}>{dateLabel(h.at)} · {timeLabel(h.at)}</Text>
            </View>
            {h.detail ? <Text style={styles.body}>{h.detail}</Text> : null}
            <GhostButton label="Reuse in coach" onPress={() => router.replace('/coach')} />
          </BlueprintCard>
        </Rise>
      ))}
      {history.length > 0 ? (
        <GhostButton label="Clear history" onPress={() => { clearHistory(); setNotice('History cleared.'); }} />
      ) : null}
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  caption: { ...type.caption, color: palette.inkSoft },
  notice: { ...type.bodyStrong, color: palette.teal },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
});
