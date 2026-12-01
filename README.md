# TripMate

TripMate is a group trip planner. It keeps the itinerary, budget, bookings, packing list and trip journal in one place, so everyone can see the plan and shared costs are settled without a spreadsheet.

This is version 2 (2026), a rebuild of the 2025 TripMate project around the flows a group actually uses on a trip.

- Live app: https://tripmate-jade.vercel.app
- Case study: https://kristashia.com/#tripmate

## Features

- **Trips and home:** the trip happening now, upcoming trips and how much of each budget has been spent.
- **Day-by-day itinerary:** plans sorted by time within each day, with places and notes, plus a list of ideas for later.
- **Budget and settle-up:** expenses in any currency with their own exchange rate, balances showing who owes whom, and the fewest payments needed to settle. A group of n people never needs more than n − 1 payments.
- **Bookings:** stays, flights and activities with dates and confirmation codes.
- **Packing list:** quick-add sets for beach, city, carnival and work trips.
- **Crew and sharing:** the travel crew for each trip and a plain-text trip summary to share in any group chat.
- **Journal:** notes and photos during the trip. Photos are resized and compressed before they are saved.

## Testing

```bash
npm test
```

- `tests/app.test.cjs` renders every page, trip tab and form with the sample trips and checks for broken text.
- `tests/settle.test.cjs` runs 500 seeded random trips with 2 to 8 people and up to 30 expenses each, some in other currencies. In every trip the balances sum to zero, the suggested payments leave everyone even and no trip needs more than n − 1 payments.

## How it is built

TripMate v2 is a dependency-free web app (HTML, CSS and JavaScript). The app state is one JSON document saved to the browser's local storage, so trips stay on the device that created them. Shared editing across devices is the next planned release.

Vite serves it in development and copies it into `dist` for deployment:

```bash
npm install
npm run dev      # local development
npm run build    # production build in dist/
```

Version 1 (2025, built with React, TypeScript, shadcn/ui and Tailwind CSS) is kept on the `v1-react` branch.

## Author

Kristashia Murray: product definition, design and development.
