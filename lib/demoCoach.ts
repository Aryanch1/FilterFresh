import { daysLeftLabel, dueISO, moneyLabel, replacementSteps, shoppingList, shoppingMessage } from './filters';
import { storeLabel, typeLabel, type CoachKind, type CoachResult, type HomeItem } from './types';

/** Labelled DEMO coach: plain-words replacement steps over the item data. */
export function demoCoach(kind: CoachKind, item: HomeItem, note: string, all: HomeItem[] = [item]): CoachResult {
  const name = item.name.replace(/^Demo:\s*/i, '').trim() || 'your item';
  let message: string;
  if (kind === 'message') {
    message = shoppingMessage(all);
  } else if (kind === 'shopping') {
    const groups = shoppingList(all);
    message = groups.length === 0
      ? 'Nothing is due in the next 30 days. Every gauge is comfortably fresh.'
      : 'Next 30 days, grouped by store type: ' + groups.map((g) =>
        g.store + ' (' + g.items.map((i) => i.name.replace(/^Demo:\s*/i, '') + ', ' + daysLeftLabel(i).toLowerCase() + ', ' + moneyLabel(i.cost)).join('; ') + ', subtotal ' + moneyLabel(g.subtotal) + ')',
      ).join(' then ') + '. One trip per store type keeps it simple.';
  } else {
    message = name + ' (' + typeLabel(item.type) + ' in ' + item.location.trim() + '): '
      + daysLeftLabel(item).toLowerCase() + ', due ' + (dueISO(item) ?? 'soon')
      + (item.sizeNote.trim() ? ', size ' + item.sizeNote.trim() : '')
      + ', about ' + moneyLabel(item.cost) + ' at a ' + storeLabel(item.storeType).toLowerCase() + '. '
      + replacementSteps(item).join(' ');
  }
  if (note.trim()) message += ' ' + note.trim();
  return {
    message,
    tips: [
      'Write the install date on the new filter frame with a marker, so the next check is instant.',
      'Keep one spare of the size you use most; a spare turns an overdue surprise into a two minute job.',
      'Follow the manufacturer instructions for your equipment; this coach gives general guidance only, not professional advice.',
    ],
    source: 'demo',
  };
}
export function demoAnswer(question: string, item: HomeItem): string {
  const q = question.toLowerCase();
  if (q.includes('size') || q.includes('model')) {
    return item.sizeNote.trim()
      ? 'The size note saved for ' + item.name + ' is ' + item.sizeNote.trim() + '. Check it against the old part before you buy.'
      : 'No size note is saved for ' + item.name + ' yet. Read it off the old part or the manual and add it in Items.';
  }
  if (q.includes('when') || q.includes('due') || q.includes('replace')) {
    return item.name + ' is due on ' + (dueISO(item) ?? 'its due date') + ' (' + daysLeftLabel(item).toLowerCase() + ').';
  }
  if (q.includes('cost') || q.includes('price') || q.includes('money')) {
    return 'Budget about ' + moneyLabel(item.cost) + ' for ' + item.name + ' at a ' + storeLabel(item.storeType).toLowerCase() + '.';
  }
  if (q.includes('alarm') || q.includes('battery') || q.includes('smoke')) {
    return 'For alarms, swap batteries on schedule and press the test button after. Follow local safety guidance and the alarm manual.';
  }
  return 'For ' + item.name + ', the next step is simple: ' + replacementSteps(item)[0];
}
