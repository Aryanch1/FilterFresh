import type { HomeItem, ItemInput, ItemType, StoreType } from './types';

const TYPE_LABELS: Record<ItemType, string> = { hvac: 'HVAC filter', water: 'Water filter', alarm: 'Alarm battery', fridge: 'Fridge filter', bulb: 'Light bulb', vacuum: 'Vacuum bag', other: 'Other' };
const STORE_LABELS: Record<StoreType, string> = { hardware: 'Hardware store', grocery: 'Grocery', pharmacy: 'Pharmacy', online: 'Online order', general: 'General store' };
export function typeLabel(t: ItemType): string { return TYPE_LABELS[t] ?? 'Item'; }
export function storeLabel(s: StoreType): string { return STORE_LABELS[s] ?? 'Store'; }

/** Pure home-consumables engine: due dates, urgency, money, shopping list, validation. Mirrored by the Java service in backend/. */
export function parseISODate(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (d.getFullYear() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) return null;
  return d.getTime();
}
export function toISODate(at: number): string {
  const d = new Date(at);
  const p = (n: number) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
export function todayISO(now: number = Date.now()): string { return toISODate(now); }
export function addDaysISO(iso: string, days: number): string | null {
  const t = parseISODate(iso); if (t === null) return null;
  const d = new Date(t); d.setDate(d.getDate() + days); return toISODate(d.getTime());
}
/** Day the item is due for replacement: installed date plus lifespan. */
export function dueISO(item: Pick<HomeItem, 'installedISO' | 'lifespanDays'>): string | null {
  return addDaysISO(item.installedISO, Math.max(0, Math.round(item.lifespanDays)));
}
/** Whole days from today until due. 0 means due today, negative means overdue. */
export function daysLeft(item: Pick<HomeItem, 'installedISO' | 'lifespanDays'>, now: number = Date.now()): number | null {
  const due = dueISO(item); if (due === null) return null;
  const a = parseISODate(todayISO(now)); const b = parseISODate(due);
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}
export type Urgency = 'fresh' | 'dueSoon' | 'overdue';
export function urgencyFor(item: HomeItem, now: number = Date.now()): Urgency {
  const left = daysLeft(item, now);
  if (left === null) return 'fresh';
  if (left < 0) return 'overdue';
  if (left <= 14) return 'dueSoon';
  return 'fresh';
}
export function daysLeftLabel(item: HomeItem, now: number = Date.now()): string {
  const left = daysLeft(item, now);
  if (left === null) return 'No due date';
  if (left < 0) return Math.abs(left) + (Math.abs(left) === 1 ? ' day overdue' : ' days overdue');
  if (left === 0) return 'Due today';
  if (left === 1) return '1 day left';
  return left + ' days left';
}
/** Fraction of lifespan already used, 0 to 1. Drives the gauge ring. */
export function lifespanUsed(item: Pick<HomeItem, 'installedISO' | 'lifespanDays'>, now: number = Date.now()): number {
  const start = parseISODate(item.installedISO);
  if (start === null || item.lifespanDays <= 0) return 0;
  const today = parseISODate(todayISO(now));
  if (today === null) return 0;
  return Math.max(0, Math.min(1, (today - start) / (item.lifespanDays * 86400000)));
}
export function moneyLabel(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return '$' + rounded.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2, maximumFractionDigits: 2 });
}
/** All items, soonest due first, overdue first of all. */
export function dueOrder(items: HomeItem[], now: number = Date.now()): HomeItem[] {
  return [...items].sort((a, b) => {
    const da = daysLeft(a, now) ?? 99999; const db = daysLeft(b, now) ?? 99999;
    if (da !== db) return da - db;
    return b.cost - a.cost;
  });
}
export function nearestDue(items: HomeItem[], now: number = Date.now()): HomeItem | null {
  return dueOrder(items, now)[0] ?? null;
}
/** Items due within the next 30 days, including overdue ones. */
export function dueWithin30(items: HomeItem[], now: number = Date.now()): HomeItem[] {
  return dueOrder(items, now).filter((i) => (daysLeft(i, now) ?? 99999) <= 30);
}
export function moneyNext30(items: HomeItem[], now: number = Date.now()): number {
  return dueWithin30(items, now).reduce((sum, i) => sum + i.cost, 0);
}
export interface Summary {
  total: number; fresh: number; dueSoon: number; overdue: number;
  next30Count: number; next30Money: number; nearest: HomeItem | null;
}
export function summarize(items: HomeItem[], now: number = Date.now()): Summary {
  return {
    total: items.length,
    fresh: items.filter((i) => urgencyFor(i, now) === 'fresh').length,
    dueSoon: items.filter((i) => urgencyFor(i, now) === 'dueSoon').length,
    overdue: items.filter((i) => urgencyFor(i, now) === 'overdue').length,
    next30Count: dueWithin30(items, now).length,
    next30Money: moneyNext30(items, now),
    nearest: nearestDue(items, now),
  };
}
/** Next-30-days shopping list grouped by store type, soonest first inside each group. */
export function shoppingList(items: HomeItem[], now: number = Date.now()): { storeType: StoreType; store: string; items: HomeItem[]; subtotal: number }[] {
  const groups = new Map<StoreType, HomeItem[]>();
  for (const i of dueWithin30(items, now)) {
    const list = groups.get(i.storeType) ?? [];
    list.push(i); groups.set(i.storeType, list);
  }
  return [...groups.entries()].map(([storeType, list]) => ({
    storeType, store: storeLabel(storeType), items: list,
    subtotal: list.reduce((sum, i) => sum + i.cost, 0),
  }));
}
export function validateItem(input: ItemInput, now: number = Date.now()): string[] {
  const errors: string[] = [];
  if (!input.name.trim()) errors.push('Name the item.');
  if (!input.location.trim()) errors.push('Add where it lives, for example Hallway closet.');
  const installed = parseISODate(input.installedISO);
  if (installed === null) errors.push('Pick a valid installed date (yyyy-mm-dd).');
  else if (installed > (parseISODate(todayISO(now)) ?? now)) errors.push('Installed date cannot be in the future.');
  if (!Number.isFinite(input.lifespanDays) || input.lifespanDays < 1 || input.lifespanDays > 3650) errors.push('Lifespan must be 1 to 3650 days.');
  if (!Number.isFinite(input.cost) || input.cost < 0 || input.cost > 100000) errors.push('Cost must be 0 or more.');
  return errors;
}
/** Plain-words replacement steps per item type. General guidance only, not professional advice. */
export function replacementSteps(item: HomeItem, now: number = Date.now()): string[] {
  const size = item.sizeNote.trim() ? ' (' + item.sizeNote.trim() + ')' : '';
  const common = [
    'Buy the replacement first' + size + ' so the old one is never out longer than a minute.',
    'Note the due date: ' + (dueISO(item) ?? 'soon') + ' (' + daysLeftLabel(item, now).toLowerCase() + ').',
  ];
  const byType: Record<HomeItem['type'], string[]> = {
    hvac: ['Turn the system off at the thermostat before you open the filter slot.', 'Slide the old filter out and note the airflow arrow direction.', 'Slide the new filter in with the arrow pointing toward the unit, then close the cover and turn the system back on.'],
    water: ['Shut off the water supply to the filter and relieve pressure as the manual describes.', 'Swap the cartridge, checking the seals sit flat.', 'Turn the water back on slowly, check for leaks, and flush as the manual directs.'],
    alarm: ['Twist or slide the alarm off its base as the manual describes.', 'Swap in fresh batteries of the listed type, matching the plus and minus marks.', 'Refit the alarm and press the test button until it sounds. Test alarms regularly.'],
    fridge: ['Locate the filter housing, usually inside the fridge or at the base grille.', 'Twist or pull the old filter out; a little water may drip, so keep a towel ready.', 'Push the new filter in until it clicks, then flush water through the dispenser as the manual directs.'],
    bulb: ['Switch the light off and let the old bulb cool fully.', 'Unscrew the old bulb and screw the new one in snugly, not forced.', 'Switch on and check the light looks even. Recycle the old bulb where local rules require it.'],
    vacuum: ['Unplug the vacuum before opening the bag compartment.', 'Pull the old bag out by its collar so dust stays sealed inside.', 'Fit the new bag collar firmly, close the compartment, and check suction.'],
    other: ['Follow the manufacturer instructions for this item.', 'Swap the old part for the new one, keeping fixings in order.', 'Test that everything works before you put tools away.'],
  };
  return [...common, ...byType[item.type], 'Mark it replaced in FilterFresh so the clock resets for the next cycle.'];
}
export function shoppingMessage(items: HomeItem[], now: number = Date.now()): string {
  const groups = shoppingList(items, now);
  if (groups.length === 0) return 'Nothing is due in the next 30 days, so the shopping list is empty. Fresh air, clear water, quiet alarms.';
  const lines = groups.map((g) => g.store + ': ' + g.items.map((i) =>
    i.name.replace(/^Demo:\s*/i, '') + (i.sizeNote.trim() ? ' (' + i.sizeNote.trim() + ')' : '') + ' for ' + i.location.trim() + ', ' + moneyLabel(i.cost) + ', ' + daysLeftLabel(i, now).toLowerCase(),
  ).join('; '));
  return 'Home restock list for the next 30 days. ' + lines.join('. ')
    + '. Estimated total ' + moneyLabel(moneyNext30(items, now)) + '. Please pick the exact sizes noted so everything fits first time.';
}
export function itemSummaryLine(item: HomeItem, now: number = Date.now()): string {
  return typeLabel(item.type) + ' · ' + item.location.trim() + ' · ' + daysLeftLabel(item, now);
}
