import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line } from 'react-native-svg';
import type { Urgency } from '@/lib/filters';
import { FilterMark } from '@/lib/icons';
import { font, palette, radii, shadows, type, useResponsive } from '@/lib/theme';

/** Pale blueprint grid ground, drawn as schematic measure lines. */
export function BlueprintGrid() {
  const { width, height } = useWindowDimensions();
  const step = 32;
  const cols = Math.ceil(width / step);
  const rows = Math.ceil(height / step);
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: cols + 1 }, (_, i) => (
        <Line key={'v' + i} x1={i * step} y1={0} x2={i * step} y2={height} stroke={palette.grid} strokeWidth={1} />
      ))}
      {Array.from({ length: rows + 1 }, (_, i) => (
        <Line key={'h' + i} x1={0} y1={i * step} x2={width} y2={i * step} stroke={palette.grid} strokeWidth={1} />
      ))}
    </Svg>
  );
}
/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/**
 * House card: a blueprint schematic panel. Pale surface, dashed
 * measure line down the left edge with corner ticks, like a
 * drawing sheet annotation.
 */
export function BlueprintCard({ children, style, highlight }: { children: React.ReactNode; style?: ViewStyle; highlight?: boolean }) {
  return (
    <View style={styles.blueWrap}>
      <View style={styles.blueUnder} />
      <View style={[styles.blueCard, shadows.float, highlight ? styles.blueHighlight : null, style]}>
        {children}
        <View style={styles.measure} pointerEvents="none">
          <View style={styles.tickTop} />
          <View style={styles.dashLine} />
          <View style={styles.tickBottom} />
        </View>
      </View>
    </View>
  );
}
/** Circular lifespan gauge ring: mint arc drains as the item ages, amber when due soon, red when overdue. */
export function GaugeRing({ used, urgency, size = 84, label, sub }: { used: number; urgency: Urgency; size?: number; label: string; sub?: string }) {
  const stroke = Math.max(6, Math.round(size / 11));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, used));
  const color = urgency === 'overdue' ? palette.error : urgency === 'dueSoon' ? palette.amberBright : palette.mint;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      accessibilityLabel={'Lifespan ' + Math.round(clamped * 100) + ' percent used, ' + label}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={palette.blueprintDeep} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeLinecap="round" strokeDasharray={String(c)} strokeDashoffset={c * (1 - clamped)}
          transform={'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')'} />
      </Svg>
      <Text style={[styles.gaugeLabel, { fontSize: size >= 120 ? 30 : 19 }]}>{label}</Text>
      {sub ? <Text style={styles.gaugeSub}>{sub}</Text> : null}
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled, tone = 'teal' }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'teal' | 'ink' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'ink' ? [palette.tealDeep, '#04201C'] as const : [palette.teal, palette.tealDeep] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.primaryButton, shadows.glow]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, icon, selected, onPress, danger }: { label: string; icon?: string; selected: boolean; onPress: () => void; danger?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const selectedStyle = danger ? styles.chipDanger : styles.chipSelected;
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.1, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); void Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button" accessibilityState={{ selected }}
        style={[styles.chip, selected ? selectedStyle : styles.chipPlain]}>
        {icon ? <Ionicons name={icon as never} size={17} color={selected ? '#FFFFFF' : palette.ink} /> : null}
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
export function Stepper({ label, value, unit, step = 1, min = 0, max = 100, onChange, format }: {
  label: string; value: number; unit: string; step?: number; min?: number; max?: number; onChange: (v: number) => void; format?: (v: number) => string;
}) {
  const bump = (d: number) => { void Haptics.selectionAsync(); onChange(Math.round(Math.max(min, Math.min(max, value + d)) * 100) / 100); };
  return (
    <View style={styles.stepperWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Less ' + label} onPress={() => bump(-step)} style={styles.stepBtn}>
          <Ionicons name="remove" size={20} color={palette.ink} />
        </Pressable>
        <Text style={styles.stepValue}>{format ? format(value) : value}<Text style={styles.stepUnit}> {unit}</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={'More ' + label} onPress={() => bump(step)} style={styles.stepBtn}>
          <Ionicons name="add" size={20} color={palette.ink} />
        </Pressable>
      </View>
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
const URGENCY_STYLE: Record<Urgency, { bg: string; fg: string; icon: string; label: string }> = {
  fresh: { bg: palette.okSoft, fg: palette.ok, icon: 'checkmark-circle', label: 'Fresh' },
  dueSoon: { bg: palette.warnSoft, fg: palette.warn, icon: 'time-outline', label: 'Due soon' },
  overdue: { bg: palette.errorSoft, fg: palette.error, icon: 'alert-circle', label: 'Overdue' },
};
export function UrgencyPill({ urgency, detail }: { urgency: Urgency; detail?: string }) {
  const s = URGENCY_STYLE[urgency];
  return (
    <View style={[styles.urgencyPill, { backgroundColor: s.bg }]}>
      <Ionicons name={s.icon as never} size={16} color={s.fg} />
      <Text style={[styles.urgencyText, { color: s.fg }]}>{detail ? s.label + ' · ' + detail : s.label}</Text>
    </View>
  );
}
/** Lifespan-used meter: mint fill over a blueprint track. */
export function LifespanMeter({ used, urgency }: { used: number; urgency: Urgency }) {
  const pct = Math.max(2, Math.min(100, Math.round(used * 100)));
  const color = urgency === 'overdue' ? palette.error : urgency === 'dueSoon' ? palette.amberBright : palette.mint;
  return (
    <View style={styles.meterTrack} accessibilityLabel={'Lifespan ' + pct + ' percent used'}>
      <View style={[styles.meterFill, { width: (pct + '%') as never, backgroundColor: color }]} />
    </View>
  );
}
export function Rise({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: ViewStyle }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(index * 70, withSpring(1, { damping: 16, stiffness: 180 })); }, [index, t]);
  const animated = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 18 }] }));
  return <Animated.View style={[animated, style]}>{children}</Animated.View>;
}
/**
 * Custom refresh motif: a filter gauge ring that fills as air flows
 * through, scrubbed by the pull on native and by the header button
 * on web. Native pull uses RefreshControl with the same teal tint.
 */
export function GaugeRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const t = useSharedValue(0.2);
  useEffect(() => {
    if (active) t.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
    else t.value = withSpring(0.2, { damping: 14, stiffness: 160 });
  }, [active, t]);
  const flow = useAnimatedStyle(() => ({
    opacity: 0.35 + t.value * 0.65,
    transform: [{ scale: 0.9 + t.value * 0.18 }, { rotate: (t.value * 24) + 'deg' }],
  }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh your filter gauges" style={styles.refreshBtn}>
      <View style={styles.refreshWell}>
        <Animated.View style={flow}>
          <Ionicons name="sync-circle-outline" size={26} color={palette.teal} />
        </Animated.View>
      </View>
    </Pressable>
  );
}
const TABS: { href: string; label: string; icon: string }[] = [
  { href: '/', label: 'Today', icon: 'speedometer-outline' },
  { href: '/items', label: 'Items', icon: 'layers-outline' },
  { href: '/coach', label: 'Coach', icon: 'chatbubbles-outline' },
  { href: '/history', label: 'History', icon: 'time-outline' },
  { href: '/settings', label: 'Profile', icon: 'person-circle-outline' },
];
function isActive(pathname: string, href: string): boolean {
  return pathname === href || (href === '/' && pathname === '/index');
}
/** Bottom dock nav on phones: a solid deep teal dock bar, not a floating glass pill. */
export function BottomDock() {
  const router = useRouter(); const pathname = usePathname(); const insets = useSafeAreaInsets();
  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 10) }]} accessibilityRole="tablist">
      {TABS.map((t) => {
        const active = isActive(pathname, t.href);
        return (
          <Pressable key={t.href} accessibilityRole="tab" accessibilityState={{ selected: active }}
            onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
            style={styles.dockItem}>
            <View style={[styles.dockIcon, active ? styles.dockIconActive : null]}>
              <Ionicons name={t.icon as never} size={21} color={active ? palette.tealDeep : '#BFE3D8'} />
            </View>
            <Text style={[styles.dockText, active ? styles.dockTextActive : null]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
/** Master-detail rail on wide screens: vertical schematic nav on the left. */
export function SideRail() {
  const router = useRouter(); const pathname = usePathname(); const insets = useSafeAreaInsets();
  return (
    <View style={[styles.rail, { paddingTop: insets.top + 20 }]} accessibilityRole="tablist">
      <FilterMark size={52} fill={0.7} />
      <Text style={styles.railBrand}>FILTER{'\n'}FRESH</Text>
      {TABS.map((t) => {
        const active = isActive(pathname, t.href);
        return (
          <Pressable key={t.href} accessibilityRole="tab" accessibilityState={{ selected: active }}
            onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
            style={[styles.railItem, active ? styles.railItemActive : null]}>
            <Ionicons name={t.icon as never} size={21} color={active ? '#FFFFFF' : palette.inkSoft} />
            <Text style={[styles.railText, active ? styles.railTextActive : null]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
/** FilterFresh screen: blueprint grid ground, header, dock on phone, rail on wide. */
export function Screen({ eyebrow, title, sub, children, refreshing, onRefresh, hideTabs }: {
  eyebrow: string; title: string; sub?: string; children: React.ReactNode;
  refreshing?: boolean; onRefresh?: () => void; hideTabs?: boolean;
}) {
  const insets = useSafeAreaInsets(); const r = useResponsive();
  const showRail = r.rail && !hideTabs;
  return (
    <LinearGradient colors={['#E9F4F1', '#DFF0EA', '#E4F2EC']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <BlueprintGrid />
      <View style={{ flex: 1, flexDirection: 'row' }}>
        {showRail ? <SideRail /> : null}
        <View style={{ flex: 1 }}>
          <View style={[styles.header, { paddingTop: insets.top + 14, paddingHorizontal: r.pad }]}>
            <View style={[styles.headerInner, { maxWidth: r.contentMaxWidth }]}>
              <View style={styles.headerRow}>
                {showRail ? null : <FilterMark size={46} fill={0.7} />}
                <View style={{ flex: 1 }}>
                  <Text style={styles.eyebrow}>{eyebrow}</Text>
                  <Text style={[r.display, styles.headerTitle]}>{title}</Text>
                </View>
                {onRefresh ? <GaugeRefresh active={!!refreshing} onPress={onRefresh} /> : null}
              </View>
              {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
            </View>
          </View>
          <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: r.pad, paddingBottom: showRail || hideTabs ? 34 : 118 }]}
            showsVerticalScrollIndicator={false}
            refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={palette.teal} colors={[palette.teal, palette.amberBright]} /> : undefined}>
            <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center', gap: 16 }}>{children}</View>
          </ScrollView>
        </View>
      </View>
      {hideTabs || showRail ? null : <BottomDock />}
    </LinearGradient>
  );
}
export function ScreenShell({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient colors={['#E9F4F1', '#DFF0EA', '#E4F2EC']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <BlueprintGrid />
      <View style={{ flex: 1 }}>{children}</View>
    </LinearGradient>
  );
}
export function HubHeader({ title }: { title: string; current?: string }) {
  return (
    <View style={styles.hubHeader}>
      <Text style={styles.eyebrow}>FILTERFRESH</Text>
      <Text style={[type.title, styles.headerTitle]}>{title}</Text>
    </View>
  );
}
export function BouncingDots() {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withRepeat(withTiming(1, { duration: 600 }), -1, true); }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ translateY: -t.value * 4 }] }));
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={[styles.dot, animated]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.blueprint },
  header: { paddingBottom: 6 },
  headerInner: { width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { ...type.label, color: palette.teal, marginBottom: 4 },
  headerTitle: { color: palette.ink },
  headerSub: { ...type.body, color: palette.inkSoft, marginTop: 8, maxWidth: 640 },
  body: { paddingTop: 14 },
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', backgroundColor: palette.tealDeep, paddingTop: 10, paddingHorizontal: 8, borderTopWidth: 3, borderTopColor: palette.mint },
  dockItem: { flex: 1, alignItems: 'center', gap: 3, minHeight: 52, justifyContent: 'center' },
  dockIcon: { width: 44, height: 30, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  dockIconActive: { backgroundColor: palette.amberBright },
  dockText: { fontSize: 11, fontWeight: '700', color: '#BFE3D8' },
  dockTextActive: { color: '#FFFFFF' },
  rail: { width: 172, paddingHorizontal: 16, gap: 8, borderRightWidth: 1.5, borderRightColor: palette.line, backgroundColor: 'rgba(251,254,252,0.65)' },
  railBrand: { fontFamily: font.display, fontSize: 19, lineHeight: 22, color: palette.ink, marginVertical: 12 },
  railItem: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, borderRadius: 16, paddingHorizontal: 14 },
  railItemActive: { backgroundColor: palette.teal, ...shadows.glow },
  railText: { fontSize: 14, fontWeight: '700', color: palette.inkSoft },
  railTextActive: { color: '#FFFFFF' },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' },
  glassInner: { padding: 20, gap: 10 },
  blueWrap: { position: 'relative' },
  blueUnder: { position: 'absolute', left: 12, right: -4, bottom: -7, top: 12, borderRadius: radii.card, backgroundColor: palette.tealSoft, opacity: 0.95 },
  blueCard: { backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1.5, borderColor: palette.line, padding: 20, paddingLeft: 36, gap: 8, overflow: 'hidden' },
  blueHighlight: { borderColor: palette.amberBright, borderWidth: 3 },
  measure: { position: 'absolute', left: 16, top: 0, bottom: 0, width: 10, alignItems: 'center' },
  dashLine: { flex: 1, borderLeftWidth: 2, borderStyle: 'dashed', borderLeftColor: 'rgba(14,124,102,0.5)' },
  tickTop: { width: 12, height: 3, borderRadius: 2, backgroundColor: palette.amberBright, marginTop: 14 },
  tickBottom: { width: 12, height: 3, borderRadius: 2, backgroundColor: palette.amberBright, marginBottom: 14 },
  gaugeLabel: { fontFamily: font.display, color: palette.ink },
  gaugeSub: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, color: palette.inkSoft, textTransform: 'uppercase' },
  primaryButton: { minHeight: 56, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  primaryButtonText: { fontFamily: font.bold, fontSize: 16, color: '#FFFFFF' },
  ghostButton: { minHeight: 52, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: palette.glassStrong, borderWidth: 1.5, borderColor: palette.line },
  ghostButtonText: { fontWeight: '700', fontSize: 15, color: palette.ink },
  chip: { minHeight: 46, borderRadius: 999, paddingHorizontal: 16, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  chipPlain: { backgroundColor: palette.surface, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.teal, borderColor: palette.teal },
  chipDanger: { backgroundColor: palette.error, borderColor: palette.error },
  chipText: { fontWeight: '700', fontSize: 14 },
  chipTextPlain: { color: palette.ink },
  chipTextSelected: { color: '#FFFFFF' },
  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  fieldInput: { minHeight: 54, borderRadius: radii.input, borderWidth: 1.5, borderColor: palette.line, backgroundColor: palette.surface, paddingHorizontal: 14, fontSize: 16, color: palette.ink },
  stepperWrap: { gap: 6, flex: 1, minWidth: 150 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 8, minHeight: 54 },
  stepBtn: { width: 44, height: 44, borderRadius: 999, backgroundColor: palette.tealSoft, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: font.display, fontSize: 20, color: palette.ink },
  stepUnit: { fontFamily: font.bold, fontSize: 12, color: palette.inkSoft },
  sectionTitle: { ...type.title, color: palette.ink, marginTop: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDemo: { backgroundColor: palette.warnSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.ink },
  urgencyPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  urgencyText: { fontFamily: font.bold, fontSize: 14, letterSpacing: 0.4 },
  meterTrack: { height: 8, borderRadius: 999, backgroundColor: palette.blueprintDeep, overflow: 'hidden' },
  meterFill: { height: 8, borderRadius: 999 },
  refreshBtn: { minWidth: 52, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  refreshWell: { width: 48, height: 48, borderRadius: 999, backgroundColor: 'rgba(251,254,252,0.9)', borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' },
  hubHeader: { paddingTop: 10, paddingBottom: 8 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.teal },
});
