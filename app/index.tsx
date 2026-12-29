import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BlueprintCard, GaugeRing, GhostButton, GlassCard, LifespanMeter, PrimaryButton, Rise, Screen, SectionTitle, UrgencyPill } from '@/components/ui';
import { daysLeft, daysLeftLabel, dueISO, dueOrder, lifespanUsed, moneyLabel, shoppingList, summarize, urgencyFor } from '@/lib/filters';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DEMO_NOTE, DISCLAIMER, storeLabel, typeLabel } from '@/lib/types';

export default function TodayScreen() {
  const router = useRouter();
  const { items, demoActive, clearDemo, markReplaced, recordHistory } = useApp();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const summary = useMemo(() => summarize(items), [items]);
  const ordered = useMemo(() => dueOrder(items), [items]);
  const groups = useMemo(() => shoppingList(items), [items]);
  const nearest = summary.nearest;
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 700); };
  const replace = (id: string, name: string) => {
    markReplaced(id);
    recordHistory('Replaced ' + name, 'replaced', 'Clock reset to today');
    setNotice(name + ' marked replaced. Its gauge is fresh again, shown right here.');
  };
  return (
    <Screen eyebrow="FILTERFRESH · TODAY" title="Fresh gauges" sub="Every filter, battery and bulb in the house, on one schematic."
      refreshing={refreshing} onRefresh={refresh}>
      {notice ? <GlassCard><Text style={styles.notice}>{notice}</Text></GlassCard> : null}
      <Rise index={0}>
        <GlassCard>
          <View style={[styles.heroRow, r.twoPane ? null : styles.heroCol]}>
            {nearest ? (
              <>
                <GaugeRing size={150} used={lifespanUsed(nearest)} urgency={urgencyFor(nearest)}
                  label={String(Math.abs(daysLeft(nearest) ?? 0))} sub={(daysLeft(nearest) ?? 0) < 0 ? 'days overdue' : 'days left'} />
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={styles.heroLabel}>NEXT DUE</Text>
                  <Text style={type.title}>{nearest.name}</Text>
                  <Text style={styles.body}>{typeLabel(nearest.type)} · {nearest.location} · due {dueISO(nearest) ?? 'soon'}{nearest.sizeNote ? ' · ' + nearest.sizeNote : ''}</Text>
                  <UrgencyPill urgency={urgencyFor(nearest)} detail={daysLeftLabel(nearest)} />
                </View>
              </>
            ) : (
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.heroLabel}>ALL CLEAR</Text>
                <Text style={type.title}>No items yet</Text>
                <Text style={styles.body}>Add your first filter, battery or bulb and its gauge appears here.</Text>
              </View>
            )}
          </View>
          <View style={styles.statRow}>
            <View style={styles.stat}><Text style={styles.statNum}>{summary.fresh}</Text><Text style={styles.statLabel}>FRESH</Text></View>
            <View style={styles.stat}><Text style={[styles.statNum, { color: palette.amber }]}>{summary.dueSoon}</Text><Text style={styles.statLabel}>DUE SOON</Text></View>
            <View style={styles.stat}><Text style={[styles.statNum, { color: palette.error }]}>{summary.overdue}</Text><Text style={styles.statLabel}>OVERDUE</Text></View>
            <View style={styles.stat}><Text style={styles.statNum}>{moneyLabel(summary.next30Money)}</Text><Text style={styles.statLabel}>NEXT 30 DAYS</Text></View>
          </View>
          <PrimaryButton label="Add an item" onPress={() => router.replace('/items')} />
          <GhostButton label="Ask the coach" onPress={() => router.replace('/coach')} />
        </GlassCard>
      </Rise>

      <SectionTitle>Shopping list, next 30 days</SectionTitle>
      {groups.length === 0 ? (
        <GlassCard><Text style={styles.body}>Nothing due in the next 30 days. The list builds itself as gauges run down.</Text></GlassCard>
      ) : groups.map((g, gi) => (
        <Rise key={g.storeType} index={gi + 1}>
          <BlueprintCard>
            <View style={styles.rowBetween}>
              <Text style={type.subtitle}>{g.store}</Text>
              <Text style={styles.money}>{moneyLabel(g.subtotal)}</Text>
            </View>
            {g.items.map((i) => (
              <View key={i.id} style={styles.shopRow}>
                <Text style={[styles.body, { flex: 1 }]}>{i.name}{i.sizeNote ? ' (' + i.sizeNote + ')' : ''} · {i.location}</Text>
                <Text style={styles.caption}>{daysLeftLabel(i)} · {moneyLabel(i.cost)}</Text>
              </View>
            ))}
          </BlueprintCard>
        </Rise>
      ))}

      <SectionTitle>All gauges, soonest first</SectionTitle>
      {ordered.length === 0 ? (
        <GlassCard><Text style={styles.body}>No items tracked yet. Add one in Items, or load the demo set in Profile.</Text></GlassCard>
      ) : ordered.map((item, idx) => (
        <Rise key={item.id} index={idx + 1}>
          <BlueprintCard highlight={urgencyFor(item) === 'overdue'}>
            <View style={styles.itemRow}>
              <GaugeRing size={84} used={lifespanUsed(item)} urgency={urgencyFor(item)}
                label={String(Math.abs(daysLeft(item) ?? 0))} sub={(daysLeft(item) ?? 0) < 0 ? 'overdue' : 'days'} />
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.rowBetween}>
                  <Text style={[type.subtitle, { flex: 1 }]}>{item.name}</Text>
                  {item.demo ? <Badge label="DEMO" /> : null}
                </View>
                <Text style={styles.body}>{typeLabel(item.type)} · {item.location} · {storeLabel(item.storeType)}</Text>
                <Text style={styles.caption}>Installed {item.installedISO} · due {dueISO(item) ?? 'soon'} · {moneyLabel(item.cost)}{item.sizeNote ? ' · ' + item.sizeNote : ''} · replaced {item.replacements}x</Text>
                <UrgencyPill urgency={urgencyFor(item)} detail={daysLeftLabel(item)} />
                <LifespanMeter used={lifespanUsed(item)} urgency={urgencyFor(item)} />
              </View>
            </View>
            <PrimaryButton label="Mark replaced" onPress={() => replace(item.id, item.name)} />
          </BlueprintCard>
        </Rise>
      ))}

      {demoActive ? (
        <GlassCard>
          <Text style={type.subtitle}>Demo items are on</Text>
          <Text style={styles.body}>{DEMO_NOTE}</Text>
          <GhostButton label="Clear demo items" onPress={() => { clearDemo(); setNotice('Demo items cleared. Your own items stay.'); }} />
        </GlassCard>
      ) : null}
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  caption: { ...type.caption, color: palette.inkSoft },
  notice: { ...type.bodyStrong, color: palette.teal },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  heroCol: { flexDirection: 'column', alignItems: 'flex-start' },
  heroLabel: { ...type.label, color: palette.teal },
  statRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  stat: { flexGrow: 1, minWidth: 70, backgroundColor: palette.surfaceSoft, borderRadius: 18, padding: 12, alignItems: 'center' },
  statNum: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 24, color: palette.ink },
  statLabel: { ...type.label, color: palette.inkSoft, marginTop: 2 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  money: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 20, color: palette.teal },
  shopRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, borderTopWidth: 1, borderTopColor: palette.line, paddingTop: 8 },
  itemRow: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  disclaimer: { ...type.caption, color: palette.inkLight, lineHeight: 18, textAlign: 'center' },
});
