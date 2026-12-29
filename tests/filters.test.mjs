// Node test for the FilterFresh consumables engine (lib/filters.ts).
// Run: node tests/filters.test.mjs  (Node type-strips the .ts import)
import assert from 'node:assert';
import {
  addDaysISO, daysLeft, daysLeftLabel, dueISO, dueOrder, dueWithin30,
  lifespanUsed, moneyLabel, moneyNext30, nearestDue, replacementSteps,
  shoppingList, shoppingMessage, summarize, urgencyFor, validateItem,
} from '../lib/filters.ts';

let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('ok -', name); }

const NOW = new Date(2026, 11, 29, 10, 0).getTime(); // 2026-12-29 local
const mk = (id, extra) => ({
  id, name: id, type: 'hvac', location: 'Hallway', installedISO: '2026-10-10',
  lifespanDays: 90, cost: 18, sizeNote: '16x25x1', storeType: 'hardware',
  savedAt: 0, replacements: 0, lastReplacedAt: null, ...extra,
});

check('due date is installed date plus lifespan, across year edges', () => {
  assert.equal(dueISO(mk('a')), '2027-01-08');
  assert.equal(dueISO(mk('a', { installedISO: '2026-12-29', lifespanDays: 14 })), '2027-01-12');
  assert.equal(addDaysISO('2026-03-01', -1), '2026-02-28');
  assert.equal(dueISO(mk('a', { installedISO: 'not-a-date' })), null);
});
check('days left counts whole days, zero is due today', () => {
  assert.equal(daysLeft(mk('a'), NOW), 10);
  assert.equal(daysLeft(mk('a', { installedISO: '2026-09-30' }), NOW), 0);
  assert.equal(daysLeft(mk('a', { installedISO: '2026-09-20' }), NOW), -10);
  assert.equal(daysLeftLabel(mk('a', { installedISO: '2026-09-30' }), NOW), 'Due today');
  assert.equal(daysLeftLabel(mk('a', { installedISO: '2026-10-01' }), NOW), '1 day left');
  assert.equal(daysLeftLabel(mk('a', { installedISO: '2026-09-20' }), NOW), '10 days overdue');
});
check('urgency bands fresh dueSoon overdue', () => {
  assert.equal(urgencyFor(mk('a', { installedISO: '2026-12-20' }), NOW), 'fresh');
  assert.equal(urgencyFor(mk('a'), NOW), 'dueSoon'); // 10 left
  assert.equal(urgencyFor(mk('a', { installedISO: '2026-10-14' }), NOW), 'dueSoon'); // 14 left
  assert.equal(urgencyFor(mk('a', { installedISO: '2026-10-15' }), NOW), 'fresh'); // 15 left
  assert.equal(urgencyFor(mk('a', { installedISO: '2026-09-20' }), NOW), 'overdue');
});
check('lifespan used fraction clamps 0 to 1', () => {
  assert.equal(lifespanUsed(mk('a', { installedISO: '2026-12-29' }), NOW), 0);
  assert.ok(Math.abs(lifespanUsed(mk('a'), NOW) - 80 / 90) < 0.001);
  assert.equal(lifespanUsed(mk('a', { installedISO: '2026-01-01' }), NOW), 1);
});
check('order, nearest, next30 money and summary', () => {
  const items = [
    mk('fresh', { installedISO: '2026-12-20', cost: 100 }),
    mk('soon', { cost: 18 }),
    mk('over', { installedISO: '2026-09-20', cost: 9, type: 'alarm', storeType: 'grocery' }),
    mk('later', { installedISO: '2026-11-15', lifespanDays: 180, cost: 45, type: 'fridge', storeType: 'online' }),
  ];
  assert.deepEqual(dueOrder(items, NOW).map((i) => i.id), ['over', 'soon', 'fresh', 'later']);
  assert.equal(nearestDue(items, NOW).id, 'over');
  assert.deepEqual(dueWithin30(items, NOW).map((i) => i.id), ['over', 'soon']);
  assert.equal(moneyNext30(items, NOW), 27);
  const s = summarize(items, NOW);
  assert.equal(s.total, 4); assert.equal(s.overdue, 1); assert.equal(s.dueSoon, 1);
  assert.equal(s.fresh, 2); assert.equal(s.next30Count, 2); assert.equal(s.next30Money, 27);
});
check('shopping list groups by store type with subtotals', () => {
  const items = [
    mk('h1', { cost: 18 }), mk('h2', { installedISO: '2026-10-05', cost: 22 }),
    mk('g1', { installedISO: '2026-09-20', cost: 9, type: 'alarm', storeType: 'grocery' }),
    mk('far', { installedISO: '2026-12-29', cost: 500 }),
  ];
  const groups = shoppingList(items, NOW);
  assert.equal(groups.length, 2);
  const hardware = groups.find((g) => g.storeType === 'hardware');
  assert.equal(hardware.subtotal, 40);
  assert.equal(hardware.items.length, 2);
  const msg = shoppingMessage(items, NOW);
  assert.ok(msg.includes('Hardware store')); assert.ok(msg.includes('$49'));
  assert.ok(shoppingMessage([mk('far', { installedISO: '2026-12-29' })], NOW).includes('empty'));
});
check('validation catches bad input', () => {
  const good = { name: 'Filter', type: 'hvac', location: 'Hall', installedISO: '2026-12-01', lifespanDays: 90, cost: 18, sizeNote: '', storeType: 'hardware' };
  assert.deepEqual(validateItem(good, NOW), []);
  assert.ok(validateItem({ ...good, name: ' ' }, NOW).length > 0);
  assert.ok(validateItem({ ...good, location: '' }, NOW).length > 0);
  assert.ok(validateItem({ ...good, installedISO: '2027-01-01' }, NOW).length > 0);
  assert.ok(validateItem({ ...good, installedISO: '2026-02-30' }, NOW).length > 0);
  assert.ok(validateItem({ ...good, lifespanDays: 0 }, NOW).length > 0);
  assert.ok(validateItem({ ...good, cost: -1 }, NOW).length > 0);
});
check('replacement steps are type specific and money labels format', () => {
  assert.ok(replacementSteps(mk('a'), NOW).join(' ').includes('airflow arrow'));
  assert.ok(replacementSteps(mk('a', { type: 'alarm' }), NOW).join(' ').includes('test button'));
  assert.equal(moneyLabel(18), '$18');
  assert.equal(moneyLabel(18.5), '$18.50');
  assert.equal(moneyLabel(1234), '$1,234');
});
console.log('\n' + passed + ' checks passed');
