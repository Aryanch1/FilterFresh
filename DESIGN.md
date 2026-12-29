# FilterFresh — Design

## Identity: the home schematic

- Palette: deep teal ink `#07332F`, teal `#0E7C66`, mint `#2FBF9B`
  theme color, amber `#F2A81D` accent, on a pale blueprint grid
  ground `#E9F4F1` with schematic measure lines.
- Display font: Space Grotesk 700 (technical, schematic feel),
  Space Grotesk 600 for bold labels. Different from ReturnReady's
  Archivo and from QuietHours.
- Navigation: solid deep teal bottom dock on phones (amber active
  pill), master-detail side rail at 840px and up. Not a floating
  glass pill, not top segmented tabs.
- Hero: data hero — a large circular gauge ring for the next due
  item beside its name, due date and urgency pill, over stat tiles
  (fresh / due soon / overdue / next 30 days money).
- Cards: blueprint schematic panels — pale surface, dashed measure
  line with amber corner ticks down the left edge, layered offset
  under-card, 28px radius. Frosted glass (two-layer rule) for hero
  and form panels.
- Recurring motif: circular lifespan gauge rings (mint draining to
  amber to red) on every item, plus the filter mark with pleats and
  airflow arrows.
- Refresh motif: a gauge ring that fills and rotates as air flows
  through, scrubbed by pull on native, header button on web.
- Buttons: teal gradient pill with glow, spring press to 0.95 with
  haptics; chips pop on selection; loading shows bouncing dots.

Distinctness vs the previous apps: ReturnReady was warm cream /
coral / Archivo / ticket stub / top segmented tabs. QuietHours was
its own night theme. FilterFresh shares none of home structure,
navigation chrome, display font, palette, or card shape with either.

## Full flow inventory

1. Splash (blueprint ground, filter mark) → auth readiness gate
   (`authStateReady()` awaited) → Welcome or Today.
2. Welcome: Continue with Google; Create account (display name,
   email, password, confirm with match check); Log in (email,
   password) with Forgot password reset flow; Continue without an
   account (guest, per visit only). Disclaimer at the foot.
3. Today: next-due gauge hero, stat tiles, shopping list grouped
   by store type with subtotals, all gauges soonest first with
   Mark replaced, demo banner with clear action, disclaimer.
4. Items: add/edit form (type chips with default lifespan and
   store, name, location, installed date, lifespan chips plus
   stepper, cost stepper, size note, store type chips, validation
   errors in place), detail panel (big gauge, facts, replacement
   steps, mark replaced / edit / delete), tracked list with
   selectable cards. Two-pane master-detail at 840px and up;
   stacked form → detail → list on phones.
5. Coach: item picker chips, kind chips (replacement steps,
   shopping message, next 30 days list), optional note, result card
   with LIVE/DEMO badge and tips, quick question box with answer.
6. History: replaced-before counts with last dates, activity log
   (coach plans, added items, replacements) with reuse action,
   clear history, empty states with next step.
7. Profile (Settings): account card or guest card routing to
   Welcome, profile picture (resized data), display name, email and
   sign-in method, password reset, sign out, demo load/clear,
   history with clear, help and about with version from app config.
8. Help: FAQ cards, demo note, disclaimer, navigation back.
9. States: empty (no items, empty shopping list, empty history),
   loading (bouncing dots on coach, refresh gauge), error (form
   validation, auth errors), success notices shown in place where
   the change happened (mark replaced, add, edit, delete, clear).

## Transition and animation plan

- Screen changes: fade stack transition; content cards rise with a
  staggered spring (70ms steps, damping 16).
- Press: every button and chip springs to 0.95 (chips pop to 1.1 on
  select) with light haptics on primary actions.
- Gauge rings render the lifespan fraction as a mint/amber/red arc;
  urgency color changes are the state signal.
- Pull to refresh: gauge motif fills/rotates with the pull; web
  uses the header refresh button with the same animation; content
  settles with the staggered rise.
- Dock/rail selection: amber pill (dock) or teal fill (rail) with
  haptic tick; master-detail selection highlights the card border
  and swaps the detail panel.
- Mark replaced: notice appears at the top of the same screen and
  the gauge resets in place, so the change is visible where tapped.

## Responsive plan

- 360/390/430px phones: single column, bottom dock, full-width
  cards, hero stacks gauge over facts.
- 600px foldable folded: wider content cap, larger display type.
- 840px tablet / foldable unfolded: side rail replaces dock,
  Items becomes two-pane master-detail.
- 1024/1440px desktop: centered shell, rail, two-pane, hover-free
  but pointer-friendly targets (44px minimum everywhere).
- No horizontal scroll, no truncated labels, tap targets 44px+.

## Per-screen quality and distinctness self-check

Premium rules (bold display type, one theme color with discipline,
rounded pills/cards, hero element, whitespace, recurring
micro-components, big numbers with quiet labels, layered cards):

- Welcome: pass — big Space Grotesk headline, filter mark, four
  clear account options, disclaimer quiet at foot. Distinct: teal
  schematic, not cream ticket.
- Today: pass — gauge hero is the bold element, stat tiles are big
  numbers with quiet labels, blueprint cards recur, amber used only
  for due-soon and ticks. Distinct home structure from both prior
  apps (data gauge hero, dock nav).
- Items: pass — form chips pop, steppers are pill micro-components,
  detail panel carries the big gauge; master-detail on wide is a
  structure neither prior app used this way.
- Coach: pass — picker chips, badge, result card; restrained.
- History: pass — blueprint cards, counts, reuse actions.
- Profile: pass — glass cards, avatar, clear account states.
- Help: pass — FAQ cards, plain language, disclaimer present.

No screen could be mistaken for ReturnReady (cream/coral/ticket/
segmented tabs) or QuietHours: palette, font, navigation, card
shape and motif are all different.
