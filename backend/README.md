# FilterFresh Backend (Java)

Spring Boot service mirroring the FilterFresh app engine
(`lib/filters.ts`): due dates, urgency (fresh / due soon / overdue),
the next 30 days shopping list grouped by store type, money totals,
validation, and plain-words replacement steps.

Copyright (c) 2026 Aryanmouli Cherupalli. MIT License, see the
repo root LICENSE file.

## Run

Requires Java 17+ and Maven 3.9+.

```bash
cd backend
mvn test          # engine tests
mvn spring-boot:run
```

The service listens on `PORT` (default 8080).

## Endpoints

- `GET /api/health` — service status.
- `POST /api/coach` — body `{ "kind": "steps" | "message" | "shopping", "item": {...}, "items": [...] }`,
  returns `{ message, tips, source }` from the deterministic engine
  (labelled demo; the live Gemini route runs through the serverless
  `api/coach.js` with its server-side key).
- `POST /api/summary` — body is a list of items; returns counts by
  urgency, money due in the next 30 days, and shopping store types.

Item shape: `id, name, type, location, installedDate (yyyy-mm-dd),
lifespanDays, cost, sizeNote, storeType`.

General guidance only, not professional advice. Always follow the
manufacturer instructions for your equipment.
