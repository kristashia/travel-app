# TripMate

TripMate is a group trip planner. It keeps the itinerary, budget, bookings, packing list and travel crew for each trip in one place, so everyone can see the plan and shared costs are settled without a spreadsheet.

Live app: https://tripmate-jade.vercel.app

## Features

- **Trips and home:** the trip happening now, upcoming trips and how much of each budget has been spent.
- **Day-by-day itinerary:** plans sorted by time within each day, with places and notes.
- **Budget and settle-up:** expenses in any currency with their own exchange rate, balances showing who owes whom, and the fewest payments needed to settle. A group of n people never needs more than n − 1 payments.
- **Bookings:** stays, flights and activities with dates and confirmation codes.
- **Packing list:** quick-add sets for beach, city, carnival and work trips.
- **Crew and sharing:** the travel crew for each trip and a plain-text trip summary to share in any group chat.
- **Journal:** notes and photos during the trip. Photos are resized and compressed before they are saved.

## Testing

The settle-up logic was tested with a script that ran four sample trips (one mixing US and Trinidad and Tobago dollars) and 500 randomized trips with 2 to 7 people and 1 to 15 expenses each. In every case the balances summed to zero, the suggested payments left everyone even and no trip needed more than n − 1 payments.

## How it is built

TripMate v2 is a dependency-free web app (HTML, CSS and JavaScript). The app state is one JSON document saved to the browser's local storage, so trips stay on the device that created them. Shared editing across devices is the next planned release.

Vite serves it in development and copies it into `dist` for deployment:

```bash
npm install
npm run dev      # local development
npm run build    # production build in dist/
```

The first version of TripMate (React, TypeScript, shadcn/ui and Tailwind CSS) is kept on the `v1-react` branch.

## Author

Kristashia Murray: product definition, design and development.
