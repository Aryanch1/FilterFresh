import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, BlueprintCard, Chip, Field, GaugeRing, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, Stepper, UrgencyPill } from '@/components/ui';
import { daysLeft, daysLeftLabel, dueISO, dueOrder, lifespanUsed, moneyLabel, replacementSteps, todayISO, urgencyFor, validateItem } from '@/lib/filters';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { ITEM_TYPES, LIFESPAN_OPTIONS, STORE_TYPES, storeLabel, typeLabel, type HomeItem, type ItemType, type StoreType } from '@/lib/types';

export default function ItemsScreen() {
  const { items, addItem, updateItem, deleteItem, markReplaced, recordHistory } = useApp();
  const r = useResponsive();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [itemType, setItemType] = useState<ItemType>('hvac');
  const [location, setLocation] = useState('');
  const [installedISO, setInstalledISO] = useState(todayISO());
  const [lifespanDays, setLifespanDays] = useState(90);
  const [cost, setCost] = useState(18);
  const [sizeNote, setSizeNote] = useState('');
  const [storeType, setStoreType] = useState<StoreType>('hardware');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const ordered = useMemo(() => dueOrder(items), [items]);
  const selected: HomeItem | null = ordered.find((i) => i.id === selectedId) ?? ordered[0] ?? null;
  const typeMeta = ITEM_TYPES.find((t) => t.id === itemType);

  const pickType = (t: ItemType) => {
    setItemType(t);
    const meta = ITEM_TYPES.find((x) => x.id === t);
    if (meta && !editingId) { setLifespanDays(meta.defaultLifespan); setStoreType(meta.defaultStore); }
  };
  const resetForm = () => {
    setEditingId(null); setName(''); setLocation(''); setInstalledISO(todayISO());
    setSizeNote(''); setError(null);
  };
  const save = () => {
    const input = { name: name.trim(), type: itemType, location: location.trim(), installedISO: installedISO.trim(), lifespanDays, cost, sizeNote: sizeNote.trim(), storeType };
    const errors = validateItem(input);
    if (errors.length) { setError(errors.join(' ')); return; }
    setError(null);
    if (editingId) {
      updateItem(editingId, input);
      setSelectedId(editingId);
      setNotice(input.name + ' updated. Its gauge above reflects the change.');
    } else {
      const created = addItem(input);
      setSelectedId(created.id);
      recordHistory('Added ' + input.name, 'item', typeLabel(input.type) + ' in ' + input.location);
      setNotice(input.name + ' added. It is selected in the detail panel.');
    }
    resetForm();
  };
  const edit = (item: HomeItem) => {
    setEditingId(item.id); setSelectedId(item.id);
    setName(item.name.replace(/^Demo:\s*/i, '')); setItemType(item.type); setLocation(item.location);
    setInstalledISO(item.installedISO); setLifespanDays(item.lifespanDays); setCost(item.cost);
    setSizeNote(item.sizeNote); setStoreType(item.storeType); setError(null);
    setNotice('Editing ' + item.name + ' in the form. Save to apply.');
  };
  const replace = (item: HomeItem) => {
    markReplaced(item.id);
    recordHistory('Replaced ' + item.name, 'replaced', 'Clock reset to today');
    setNotice(item.name + ' marked replaced. Gauge reset, shown in the detail panel.');
  };

  const form = (
    <GlassCard>
      <Text style={type.subtitle}>{editingId ? 'Edit item' : 'Add an item'}</Text>
      <View style={styles.chipWrap}>
        {ITEM_TYPES.map((t) => (
          <Chip key={t.id} label={t.label} icon={t.icon} selected={itemType === t.id} onPress={() => pickType(t.id)} />
        ))}
      </View>
      <Field label="Name" placeholder="For example Hallway HVAC filter" value={name} onChangeText={setName} />
      <Field label="Location" placeholder="For example Hallway return vent" value={location} onChangeText={setLocation} />
      <Field label="Installed date (yyyy-mm-dd)" placeholder={todayISO()} value={installedISO} onChangeText={setInstalledISO} autoCapitalize="none" />
      <View style={styles.chipWrap}>
        {LIFESPAN_OPTIONS.map((d) => (
          <Chip key={d} label={d + ' days'} selected={lifespanDays === d} onPress={() => setLifespanDays(d)} />
        ))}
      </View>
      <View style={styles.stepRow}>
        <Stepper label="Lifespan" value={lifespanDays} unit="days" step={5} min={1} max={3650} onChange={setLifespanDays} />
        <Stepper label="Cost" value={cost} unit="USD" step={1} min={0} max={100000} onChange={setCost} format={(v) => moneyLabel(v)} />
      </View>
      <Field label="Size or model note" placeholder={typeMeta?.sizeHint ?? 'Size or model'} value={sizeNote} onChangeText={setSizeNote} />
      <Text style={styles.fieldLabel}>WHERE YOU BUY IT</Text>
      <View style={styles.chipWrap}>
        {STORE_TYPES.map((s) => (
          <Chip key={s.id} label={s.label} icon={s.icon} selected={storeType === s.id} onPress={() => setStoreType(s.id)} />
        ))}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton label={editingId ? 'Save changes' : 'Add item'} onPress={save} />
      {editingId ? <GhostButton label="Cancel editing" onPress={resetForm} /> : null}
    </GlassCard>
  );

  const list = (
    <View style={{ gap: 14 }}>
      <SectionTitle>Tracked items</SectionTitle>
      {ordered.length === 0 ? (
        <GlassCard><Text style={styles.body}>Nothing tracked yet. Add your first item with the form.</Text></GlassCard>
      ) : ordered.map((item, idx) => (
        <Rise key={item.id} index={idx}>
          <Pressable accessibilityRole="button" accessibilityLabel={'Select ' + item.name} onPress={() => setSelectedId(item.id)}>
            <BlueprintCard highlight={selected?.id === item.id}>
              <View style={styles.itemRow}>
                <GaugeRing size={72} used={lifespanUsed(item)} urgency={urgencyFor(item)}
                  label={String(Math.abs(daysLeft(item) ?? 0))} sub={(daysLeft(item) ?? 0) < 0 ? 'overdue' : 'days'} />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[type.subtitle, { flex: 1 }]}>{item.name}</Text>
                    {item.demo ? <Badge label="DEMO" /> : null}
                  </View>
                  <Text style={styles.body}>{typeLabel(item.type)} · {item.location}</Text>
                  <UrgencyPill urgency={urgencyFor(item)} detail={daysLeftLabel(item)} />
                </View>
              </View>
            </BlueprintCard>
          </Pressable>
        </Rise>
      ))}
    </View>
  );

  const detail = selected ? (
    <GlassCard>
      <Text style={styles.fieldLabel}>DETAIL</Text>
      <View style={styles.itemRow}>
        <GaugeRing size={110} used={lifespanUsed(selected)} urgency={urgencyFor(selected)}
          label={String(Math.abs(daysLeft(selected) ?? 0))} sub={(daysLeft(selected) ?? 0) < 0 ? 'overdue' : 'days left'} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={type.title}>{selected.name}</Text>
          <Text style={styles.body}>{typeLabel(selected.type)} · {selected.location}</Text>
          <Text style={styles.caption}>Installed {selected.installedISO} · lifespan {selected.lifespanDays} days · due {dueISO(selected) ?? 'soon'}</Text>
          <Text style={styles.caption}>{moneyLabel(selected.cost)} at a {storeLabel(selected.storeType).toLowerCase()}{selected.sizeNote ? ' · ' + selected.sizeNote : ''} · replaced {selected.replacements}x</Text>
          <UrgencyPill urgency={urgencyFor(selected)} detail={daysLeftLabel(selected)} />
        </View>
      </View>
      <Text style={type.subtitle}>Replacement steps</Text>
      {replacementSteps(selected).map((s, i) => (
        <Text key={i} style={styles.body}>{i + 1}. {s}</Text>
      ))}
      <PrimaryButton label="Mark replaced" onPress={() => replace(selected)} />
      <GhostButton label="Edit this item" onPress={() => edit(selected)} />
      <GhostButton label="Delete this item" onPress={() => { deleteItem(selected.id); setSelectedId(null); setNotice(selected.name + ' deleted.'); }} />
    </GlassCard>
  ) : (
    <GlassCard><Text style={styles.body}>Select an item to see its detail, steps and actions here.</Text></GlassCard>
  );

  return (
    <Screen eyebrow="FILTERFRESH · ITEMS" title="Home schematic" sub="Add each consumable once. Gauges, money and the shopping list follow.">
      {notice ? <GlassCard><Text style={styles.notice}>{notice}</Text></GlassCard> : null}
      {r.twoPane ? (
        <View style={styles.twoPane}>
          <View style={{ flex: 1, gap: 16 }}>{form}{list}</View>
          <View style={{ flex: 1 }}>{detail}</View>
        </View>
      ) : (
        <>{form}{detail}{list}</>
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  caption: { ...type.caption, color: palette.inkSoft },
  notice: { ...type.bodyStrong, color: palette.teal },
  error: { ...type.bodyStrong, color: palette.error },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stepRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  itemRow: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  twoPane: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
});
