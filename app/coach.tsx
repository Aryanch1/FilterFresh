import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BouncingDots, Chip, Field, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle } from '@/components/ui';
import { coachAnswer, coachMessage } from '@/lib/ai';
import { dueOrder } from '@/lib/filters';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { COACH_KINDS, DEMO_NOTE, DISCLAIMER, type CoachKind, type CoachResult } from '@/lib/types';

export default function CoachScreen() {
  const { items, recordHistory } = useApp();
  const ordered = useMemo(() => dueOrder(items), [items]);
  const [itemId, setItemId] = useState<string | null>(null);
  const [kind, setKind] = useState<CoachKind>('steps');
  const [note, setNote] = useState('');
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CoachResult | null>(null);
  const [answer, setAnswer] = useState<{ text: string; source: 'live' | 'demo' } | null>(null);
  const item = ordered.find((i) => i.id === itemId) ?? ordered[0] ?? null;

  const generate = async () => {
    if (!item) return;
    setBusy(true); setResult(null);
    try {
      const r = await coachMessage(kind, item, note, items);
      setResult(r);
      recordHistory('Coach: ' + (COACH_KINDS.find((k) => k.id === kind)?.label ?? kind) + ' for ' + item.name, 'coach', r.message.slice(0, 140));
    } finally { setBusy(false); }
  };
  const ask = async () => {
    if (!item || !question.trim()) return;
    setBusy(true); setAnswer(null);
    try {
      const a = await coachAnswer(question.trim(), item);
      setAnswer(a);
      recordHistory('Coach question about ' + item.name, 'coach', question.trim().slice(0, 140));
    } finally { setBusy(false); }
  };

  return (
    <Screen eyebrow="FILTERFRESH · COACH" title="Plain words coach" sub="Replacement steps, a shopping message, and the next 30 days list, in simple words.">
      <GlassCard>
        <Text style={type.subtitle}>Pick an item</Text>
        {ordered.length === 0 ? (
          <Text style={styles.body}>Add an item first in Items, then the coach can plan around it.</Text>
        ) : (
          <View style={styles.chipWrap}>
            {ordered.map((i) => (
              <Chip key={i.id} label={i.name} selected={item?.id === i.id} onPress={() => setItemId(i.id)} />
            ))}
          </View>
        )}
        <Text style={type.subtitle}>What do you need?</Text>
        <View style={styles.chipWrap}>
          {COACH_KINDS.map((k) => (
            <Chip key={k.id} label={k.label} selected={kind === k.id} onPress={() => setKind(k.id)} />
          ))}
        </View>
        <Field label="Anything to add (optional)" placeholder="For example, buying spares too" value={note} onChangeText={setNote} />
        {busy ? <BouncingDots /> : <PrimaryButton label="Write it for me" onPress={() => void generate()} disabled={!item} />}
        <Text style={styles.caption}>{DEMO_NOTE}</Text>
      </GlassCard>

      {result ? (
        <Rise index={0}>
          <GlassCard>
            <View style={styles.rowBetween}>
              <Text style={type.subtitle}>Your plan</Text>
              <Badge label={result.source === 'live' ? 'LIVE' : 'DEMO'} tone={result.source === 'live' ? 'live' : 'demo'} />
            </View>
            <Text style={styles.body}>{result.message}</Text>
            {result.tips.map((t, i) => <Text key={i} style={styles.caption}>• {t}</Text>)}
          </GlassCard>
        </Rise>
      ) : null}

      <SectionTitle>Ask a quick question</SectionTitle>
      <GlassCard>
        <Field label="Question" placeholder="For example, what size do I buy?" value={question} onChangeText={setQuestion} />
        <GhostButton label="Ask" onPress={() => void ask()} />
        {answer ? (
          <>
            <Badge label={answer.source === 'live' ? 'LIVE' : 'DEMO'} tone={answer.source === 'live' ? 'live' : 'demo'} />
            <Text style={styles.body}>{answer.text}</Text>
          </>
        ) : null}
      </GlassCard>
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  caption: { ...type.caption, color: palette.inkSoft, lineHeight: 18 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  disclaimer: { ...type.caption, color: palette.inkLight, lineHeight: 18, textAlign: 'center' },
});
