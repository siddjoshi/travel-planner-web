# Travel Planner Web UI

Repo 1 of the Travel Planner demo.

This React app lets a user request a trip plan and displays a deterministic itinerary with grouped static recommendations.
Trip requests include a `tripStyle` preference so the demo can show relaxed, balanced, or packed itinerary pacing.

## Run

Start Repo 3 and Repo 2 first, then run:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment

See `.env.example`.

- `VITE_TRIP_API_BASE_URL` defaults to `http://localhost:3000`.

## Trip style preference

The UI sends `tripStyle` with every trip-planning request. Allowed values are:

- `relaxed` - calmer, lower-friction pacing
- `balanced` - default pacing when the preference is omitted
- `packed` - higher-energy, landmark-heavy pacing

Example request body:

```json
{
  "origin": "Seattle",
  "destination": "Tokyo",
  "startDate": "2026-09-10",
  "endDate": "2026-09-17",
  "budget": 2500,
  "tripStyle": "balanced",
  "interests": ["food", "culture"]
}
```

The Trip Planning API response includes the selected/defaulted style, which the UI displays in the results header:

```json
{
  "tripId": "trip-demo-123",
  "origin": "Seattle",
  "destination": "Tokyo",
  "tripStyle": "balanced",
  "summary": "A deterministic demo itinerary for Tokyo.",
  "recommendationSource": "static-demo-data"
}
```

## Demo note

Recommendations are static demo content from Repo 3. This UI does not call AI APIs or require AI credentials.
