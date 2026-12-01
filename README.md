# JS-ON, Event Manager

[Open the live event directory](https://js-on-event-manager.netlify.app/)

JS-ON is an Angular 21 application for browsing developer events, recording ticket bookings, and creating events. Angular renders the event list and event details on the server. The browser handles subsequent navigation, the demo admin route, and form validation. The REST API persists data in [db.json](./db.json) during local development and in Netlify Blobs on the hosted demo.

## Run locally

Use Node.js 24 and npm 10.9.2. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the [event directory](http://localhost:4200). The same command starts the [events API](http://localhost:3000/events) on port 3000. Creating an event, removing one, or booking a ticket changes your local `db.json`.

## Routes

| Route | Behavior |
| --- | --- |
| `/` | Browse and search events. Each card links to its detail page, keeps a temporary Like state, and offers removal after confirmation. |
| `/event/:id` | Read the Overview, Venue, and Speakers tabs. **Buy Ticket** books one ticket for the displayed event. |
| `/admin/create` | Create an event with a title, description, date and time, location, and optional speakers. A successful submission returns to the directory. |

The footer’s **Open demo admin** button stores the string `"true"` under `isAdmin` in the browser’s local storage and opens the creation form. The route guard reads that flag on navigation. It controls browser access to the form only. The JSON Server API accepts writes without authentication. [Footer implementation](./src/app/app.ts) · [Route guard](./src/app/core/auth.guard.ts)

## Data flow

- **Event reads and writes.** A search signal drives an Angular `httpResource`, so changing the query fetches a new list. The detail view uses the route’s `id` as its resource input. Event creation and removal use `HttpClient` and return RxJS observables. [EventsService](./src/app/core/events.service.ts)
- **Event detail tabs.** Each `TabGroup` provides its own `TabState` to its child tabs. Left and Right Arrow select adjacent tabs. Home and End select the first and last. The Venue panel contains a deferred map. [TabGroup](./src/app/shared/tabs/tab-group.ts) · [EventDetails](./src/app/features/events/event-details.ts)
- **Ticket accounting.** On startup, `CartStore` loads the shared ticket count. A purchase increments the count immediately and posts the event ID to the API. Additional clicks during that request are ignored. If the write fails, the store rolls back that ticket. After an event is removed, the store reloads the count from the API. [CartStore](./src/app/core/cart.store.ts)
- **Form validation.** The creation screen uses Angular Signal Forms. Title, date, location, and a description of at least ten characters are required. The form accepts local date and time and saves a UTC timestamp. A failed submission keeps the entered values available for retry. [CreateEvent](./src/app/features/admin/create-event.ts)
- **Styling.** Tailwind CSS 4 and shared theme variables supply the base styles. A conic gradient animates the event-card border. The ticket counter uses pointer position to shift its glass surface. [Theme](./src/theme.css) · [Card animation](./src/styles.css) · [Ticket counter](./src/app/layout/header.css)

## REST API

The browser calls these paths under `/api` on its own origin. During local development, the Angular dev server forwards requests to JSON Server on port 3000. On Netlify, a function handles the same paths. [Development proxy](./proxy.conf.json) · [Hosted API](./netlify/functions/api.mjs)

| Method | Path | Request or result |
| --- | --- | --- |
| GET | `/events` | List events. Add `?q=Angular` for a full-text search. |
| GET | `/events/:id` | Read one event. |
| POST | `/events` | Send `title`, `description`, `date`, `location`, `speakers`, and `image`. The server assigns the ID. |
| DELETE | `/events/:id` | Remove the event and its tickets. |
| GET | `/tickets` | List persisted ticket records. |
| POST | `/tickets` | Send a JSON object such as `{"eventId":"1"}` to record one booking. |

Event IDs are strings. The `speakers` field is an array of names, `date` is a date-time string, and `image` is a URL or a public asset path such as `/images/event4.png`. [Event model](./src/app/models/event.model.ts) · [Bundled images](./public/images/)

## Build and test

| Command | Purpose |
| --- | --- |
| `npm start` | Run the Angular development server by itself. |
| `npm run server` | Run the JSON API by itself. |
| `npm run build` | Generate the production browser and server bundles in `dist/devfest-manager/`. |
| `npm run serve:ssr` | Serve the production build on port 4000. Run `npm run server` in a separate terminal for the API. |
| `npm run watch` | Rebuild the development bundle on file changes. |
| `npm test` | Run the Angular unit tests with Vitest. Use `npm test -- --watch=false` for a single run. |

The tests cover event cards, the deferred venue map, event creation, optimistic ticket updates, and ticket counts after event removal.

The production Node server accepts `PORT` to change its listening port and `API_ORIGIN` to point its `/api` proxy at another backend. [Node server](./scripts/serve-ssr.mjs)

## Netlify deployment

Netlify runs `npm run build -- --configuration production,netlify` with Node.js 24 and publishes static assets from `dist/devfest-manager/browser`. Its Angular edge handler renders the event pages and passes `/api/*` requests to the API function. The function seeds a site-wide Netlify Blobs store from `db.json` on first use. Subsequent deploys reuse the same stored events and tickets. All visitors share this demo data and can create or remove events. [Deployment configuration](./netlify.toml) · [Edge handler](./src/server.netlify.ts) · [API function](./netlify/functions/api.mjs)

## License

[MIT](./LICENSE)
