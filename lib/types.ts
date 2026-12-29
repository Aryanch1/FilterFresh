import Constants from 'expo-constants';

export type ItemType = 'hvac' | 'water' | 'alarm' | 'fridge' | 'bulb' | 'vacuum' | 'other';
export type StoreType = 'hardware' | 'grocery' | 'pharmacy' | 'online' | 'general';

export interface HomeItem {
  id: string;
  name: string;
  type: ItemType;
  location: string;
  /** Day installed (or last replaced), ISO yyyy-mm-dd. */
  installedISO: string;
  /** Expected lifespan in days from the installed date. */
  lifespanDays: number;
  /** Replacement cost, in dollars. */
  cost: number;
  /** Size or model note, free text (for example 16x25x1). */
  sizeNote: string;
  storeType: StoreType;
  demo?: boolean;
  savedAt: number;
  /** How many times this item has been marked replaced in the app. */
  replacements: number;
  lastReplacedAt: number | null;
}
export type ItemInput = Omit<HomeItem, 'id' | 'savedAt' | 'demo' | 'replacements' | 'lastReplacedAt'>;

export const ITEM_TYPES: { id: ItemType; label: string; icon: string; defaultLifespan: number; defaultStore: StoreType; sizeHint: string }[] = [
  { id: 'hvac', label: 'HVAC filter', icon: 'leaf-outline', defaultLifespan: 90, defaultStore: 'hardware', sizeHint: 'Size on the frame, for example 16x25x1' },
  { id: 'water', label: 'Water filter', icon: 'water-outline', defaultLifespan: 180, defaultStore: 'hardware', sizeHint: 'Cartridge model, for example RF-200' },
  { id: 'alarm', label: 'Alarm battery', icon: 'notifications-outline', defaultLifespan: 365, defaultStore: 'grocery', sizeHint: 'Battery type, for example 9V or AA' },
  { id: 'fridge', label: 'Fridge filter', icon: 'snow-outline', defaultLifespan: 180, defaultStore: 'online', sizeHint: 'Filter model from the fridge door sticker' },
  { id: 'bulb', label: 'Light bulb', icon: 'bulb-outline', defaultLifespan: 730, defaultStore: 'hardware', sizeHint: 'Base and warmth, for example E26 2700K' },
  { id: 'vacuum', label: 'Vacuum bag', icon: 'bag-outline', defaultLifespan: 60, defaultStore: 'online', sizeHint: 'Bag type from the vacuum label' },
  { id: 'other', label: 'Other', icon: 'construct-outline', defaultLifespan: 90, defaultStore: 'general', sizeHint: 'Size or model note' },
];
export const STORE_TYPES: { id: StoreType; label: string; icon: string }[] = [
  { id: 'hardware', label: 'Hardware store', icon: 'hammer-outline' },
  { id: 'grocery', label: 'Grocery', icon: 'cart-outline' },
  { id: 'pharmacy', label: 'Pharmacy', icon: 'medkit-outline' },
  { id: 'online', label: 'Online order', icon: 'globe-outline' },
  { id: 'general', label: 'General store', icon: 'storefront-outline' },
];
export const LIFESPAN_OPTIONS: number[] = [30, 60, 90, 180, 365, 730];
export function typeLabel(t: ItemType): string { return ITEM_TYPES.find((x) => x.id === t)?.label ?? 'Item'; }
export function storeLabel(s: StoreType): string { return STORE_TYPES.find((x) => x.id === s)?.label ?? 'Store'; }

export type HistoryKind = 'coach' | 'item' | 'replaced';
export interface HistoryEntry {
  id: string; at: number; title: string; kind: HistoryKind;
  detail: string | null;
}
export type CoachKind = 'steps' | 'message' | 'shopping';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export const COACH_KINDS: { id: CoachKind; label: string }[] = [
  { id: 'steps', label: 'Replacement steps' },
  { id: 'message', label: 'Shopping message' },
  { id: 'shopping', label: 'Next 30 days list' },
];
export const DISCLAIMER = 'FilterFresh is a personal reminder aid for dates and lifespans you enter yourself. It is not professional advice: always follow the manufacturer instructions for your equipment, and for smoke and carbon monoxide alarms follow local safety guidance and test alarms regularly.';
export const DEMO_NOTE = 'The coach runs on a labelled DEMO on-device engine until the server backend is connected with its server side key. Days left, urgency, money, the shopping list, saved items and history work fully on device either way. Demo items are labelled DEMO and are not your real items.';
export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function dateLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
