# Parkview Dental

Website for Parkview Dental, a (fictional) family dental clinic on South Lamar in Austin, TX. Plain HTML/CSS/JS — no build step, no framework.

## Run it

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Any static host works too.

## The quirk worth knowing

There's no backend. Bookings and chat messages are stored in the browser's localStorage, seeded with a week or so of sample appointments the first time the site loads. The front desk view is at `/admin.html` (also linked as "Staff login" in the footer) — that's where bookings show up and where the staff mark them confirmed or cancelled. If the calendar looks wrong, clear localStorage for the site and reload to re-seed.

## Files

- `index.html` — home
- `services.html` — price list
- `team.html` — the dentists
- `book.html` — appointment booking
- `contact.html` — hours, directions, FAQ, all reviews
- `admin.html` — front desk view (bookings + messages from the chat)
- `js/store.js` — clinic data (services, dentists, hours) + localStorage layer
- `js/chat.js` — the front-desk chat widget
- `js/booking.js`, `js/admin.js`, `js/app.js` — page logic, shared header/footer
