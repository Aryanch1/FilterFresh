# FilterFresh

Track every home maintenance consumable on one schematic: HVAC
filters, water filters, smoke and CO alarm batteries, fridge
filters, light bulbs and vacuum bags. Add each item once with its
type, location, installed date, lifespan, cost and size note, then
see circular gauge rings, days left, urgency (fresh, due soon,
overdue), money needed in the next 30 days, and a shopping list
grouped by store type. Mark an item replaced and its clock resets,
with the replacement kept in history. A plain-words coach writes
replacement steps, a shopping message, and the next 30 days list.

Three clearly labelled, removable DEMO items ship with the app so
the gauges feel alive on first open.

FilterFresh is a personal reminder aid for dates and lifespans you
enter yourself. It is not professional advice: always follow the
manufacturer instructions for your equipment, and for smoke and
carbon monoxide alarms follow local safety guidance and test
alarms regularly.

## Features

- Gauge ring per item showing lifespan used, with days left
- Urgency bands: fresh (more than 14 days), due soon (14 or less), overdue
- Next 30 days shopping list grouped by store type, with subtotals
- Money summary: fresh, due soon and overdue counts, next 30 days cost
- Mark replaced resets the clock and logs history
- Plain-words coach: replacement steps, shopping message, next 30 days list
- Standard accounts: welcome gate with Google, create account,
  log in with forgot password, or continue without an account;
  guest mode is per visit, signed-in sessions persist
- Profile editing with picture, display name, sign-in method,
  password reset, sign out, and clear history
- Responsive: bottom dock nav on phones, master-detail rail and
  two-pane layout on tablets and desktop
- Custom gauge pull-to-refresh motif, spring press feedback, haptics

## Design

Figma design file: https://www.figma.com/design/bZZqRC1QwLhaxay0M2sZ3d

## Tech stack

- React Native + Expo (SDK 58) + TypeScript, one codebase for
  Android, iOS and web
- Space Grotesk display type, blueprint schematic design system
- Gemini AI (gemini-3.5-flash-lite) through a serverless endpoint
  (`api/coach.js`) with the key held server-side only; a labelled
  DEMO on-device coach works when no backend key is configured
- Java Spring Boot service in `backend/` mirroring the same engine
  (urgency, shopping list, coach steps), with tests
- Firebase Auth + Firestore wiring (platform-split modules,
  owner-only `users/{uid}` rules in `firestore.rules`); until a
  Firebase project is configured the app runs in local/guest mode

## Run it

```bash
npm install
npm run web        # web
npm start          # Expo Go for Android / iOS
npm test           # engine tests
npm run typecheck
npm run lint
npx expo export --platform web
```

Java backend:

```bash
cd backend
mvn test
mvn spring-boot:run
```

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli.
