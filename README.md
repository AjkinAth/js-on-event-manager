# JS-ON, Event Manager

[Open the live event directory](https://js-on-event-manager.netlify.app/)

JS-ON is an Angular 21 application for browsing developer events, recording ticket bookings, and creating events. Angular renders the event list and event details on the server. The browser handles subsequent navigation, the demo admin route, and form validation. The REST API persists data in [db.json](./db.json) during local development and in Netlify Blobs on the hosted demo.

## Using the app

### Find an event · `/`

Search as you type by event name, topic, speaker, or venue. The directory shows how many events match and tells you when a search has no results. Punctuation such as `+`, `&`, and `#` is part of the search text. Clear the field to see all events again.

Each card shows the event date and its status, such as **In 3 days** or **Past event**. **Like** toggles a temporary favorite on the card. **View details** opens the event, and **Remove** asks for confirmation before deleting it.

### Explore and book · `/event/:id`

**Overview** shows the description, **Venue** shows the location and map, and **Speakers** lists the lineup or shows a message if it has yet to be announced. With a tab focused, use Left Arrow and Right Arrow to switch tabs, or Home and End to jump to the first or last tab.

Choose **Buy Ticket** to add one booking. The header’s **Tickets** badge shows the total across all visitors and updates immediately. While the button reads **Syncing...**, it is disabled. A successful save lets you book another ticket for the same event. If the save fails, the badge returns to its previous count and you can retry.

### Create an event · `/admin/create`

Choose **Open demo admin** in the footer. Enter a title to enable the description field, then add a description of at least ten characters, a date and time, and a location. The date field starts at your current local time. Use **Add speaker** and **Remove** to edit the optional lineup.

While **Creating…** is displayed, the form disables the submit button. A successful save returns you to the directory. A failed save keeps the form values for retry. **Cancel** returns to the directory without saving.

## Run locally

Use Node.js 24 and npm 10.9.2. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the [event directory](http://localhost:4200). The same command starts the [events API](http://localhost:3000/events) on port 3000. Creating an event, removing one, or booking a ticket changes your local `db.json`.

## Data flow

- **Demo admin access.** The footer stores `"true"` under `isAdmin` in local storage. The route guard checks that flag when you open the form and redirects other visitors to the directory. The demo API accepts writes without authentication. [Footer implementation](./src/app/app.ts) · [Route guard](./src/app/core/auth.guard.ts)
- **Event reads and writes.** A search signal drives an Angular `httpResource`, so changing the query fetches a new list. The detail view uses the route’s `id` as its resource input. Event creation and removal use `HttpClient` and return RxJS observables. [EventsService](./src/app/core/events.service.ts)
- **Event detail tabs.** Each `TabGroup` provides its own `TabState` to its child tabs, so separate groups keep independent selections. The Venue map uses Angular’s deferred block with a viewport hydration trigger. [TabGroup](./src/app/shared/tabs/tab-group.ts) · [EventDetails](./src/app/features/events/event-details.ts)
- **Ticket accounting.** On startup, `CartStore` loads the shared ticket count. A purchase increments the count immediately and posts the event ID to the API. Additional clicks during that request are ignored. If the write fails, the store rolls back that ticket. After an event is removed, the store reloads the count from the API. [CartStore](./src/app/core/cart.store.ts)
- **Form validation.** Angular Signal Forms validates the inputs. On submission, the form converts the selected local date and time to a UTC timestamp and blocks duplicate submissions until the request finishes. [CreateEvent](./src/app/features/admin/create-event.ts)
- **Event covers.** For bundled covers, `NgOptimizedImage` offers 500- and 1000-pixel JPEGs so the browser can choose a size for the card. The first card gets loading priority. [EventCover](./src/app/features/events/event-cover.ts) · [Image loader](./src/app/core/event-image-loader.ts)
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

Use the event ID returned by the API when building a detail URL. The hosted API generates UUIDs for new events. The `speakers` field is an array of names, `date` is a date-time string, and `image` is a URL or a public asset path such as `/images/event4.png`. [Event model](./src/app/models/event.model.ts) · [Bundled images](./public/images/)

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
