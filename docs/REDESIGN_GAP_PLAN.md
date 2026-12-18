# Redesign: Feature Map and Gap Plan

The designer prototype (a Vite web mock-up with hard-coded data) has been applied to the Expo app. This document maps every prototype feature to what the app does now and plans the features that need backend or content work first.

Status key:

- **Done**: built on existing logic and data.
- **Adapted**: built, but changed to fit real data or club rules.
- **Gap**: not built, because it needs a backend, data, or a content decision. Nothing in the app fakes these.

## 1. Feature map

| Prototype feature | Status | Notes |
| --- | --- | --- |
| Navy/red palette, Outfit + Plus Jakarta Sans + JetBrains Mono fonts | Done | `src/theme/tokens.ts`. The fonts load through `expo-font`. Colours are WCAG AA checked in `__tests__/accessibility.test.ts`. |
| Light/dark switch | Adapted | Three options: Auto (follow the system), Light, Dark. The choice is stored. There is also a quick toggle in the header. |
| Drawer with brand header, ridge art, active item, favourites count | Done | Uses the club's real logo, not the prototype's redrawn SVG. |
| Permanent sidebar on desktop | Done | At 1024 px and wider. |
| Hero banner | Adapted | Stats are computed from live data (season, number of offers, number of destinations). The prototype's claims ("20+ seasons", "9 resorts", country list) were not verified, so they were dropped. |
| Search | Done | New client-side filter covering title, location, category and dates in both languages. |
| Region tabs (Alps / Dolomites) | Adapted | The tabs come from the real offer categories, not a fixed list. |
| Country filter | Adapted | Offers have no country field, so the existing location chips are used instead. See gap G6. |
| Max-price slider | Adapted | Min/max price inputs, members only (an existing rule). |
| Sort: date, price ↑↓, most places | Done | "Most places" is new. Sorting is members only, as before. |
| "Available only" | Done | Members only. Existing date-range and "Favorites only" filters are kept. |
| Offer card: carousel, star, status, places, price, "View offer" | Adapted | Guests see "Members see prices" instead of price and status (an existing rule). The card footer's "km · altitude" is a gap (G3). |
| Detail: gallery, description, spec list, price | Done | Two columns on wide screens. Members also see the application deadline. |
| Detail: membership prompt for guests | Done | The existing behaviour, restyled. |
| Detail: terrain, altitude, lifts, piste breakdown | Gap | G3 |
| Detail: highlights / "included in package" | Gap | G3 |
| Detail: trip coordinator per offer | Gap | G4 |
| Detail: total places ("40 / 55") | Gap | G3 (only the free-places count exists) |
| Detail: member discount note | Gap | G5 |
| Detail: reservation form and confirmation | Gap | G1. A "Contact the club" button links to Contacts for now. |
| Contacts: email, coordinators, website | Done | Data lives in `src/content/contacts.ts`. Social links are kept from the existing app. |
| Contacts: copy-to-clipboard | Adapted | Rows open mail, phone or browser directly instead, which suits mobile better. Copying can be added later with `expo-clipboard`. |
| Contacts: HQ and office addresses | Gap | G6 (content not confirmed) |
| Contacts: "send us a message" form | Gap | G2 |
| Account: membership card | Adapted | Shows name, username, email, "Active member" and the current season. The member number is a gap (G5). |
| Account: reservations list | Gap | G1 |
| Account: profile editing and account deletion | Done | Existing features the prototype lacked, kept and restyled. |
| Sign-in form | Done | Uses the real authentication. The prototype's prefilled demo credentials were dropped. |
| Terms / Privacy | Adapted | Keep the real `legal.json` text. The prototype's sample legal text was not used. |
| Footer "© 2026 … Beograd" | Gap | G6 (official association name not confirmed) |

## 2. Constraints for all backend work

- **The database is shared with the Android app**, which still reads and writes it directly (see `execution_steps.md`, D6/D8). Schema changes must be **additive only**: new nullable columns or new tables. Never rename or drop columns while the Android app is live.
- `api/src/app.ts` reads offers with `SELECT *` and writes them through `OFFER_COLUMNS` / `offerInput.ts`. New offer fields must be added to `OfferInput`, the CSV importer (`csv.ts`) and the admin panel form (`hosting/admin/`).
- Every member-only field must stay out of guest responses (`toGuestOffer` in `src/domain/offers.ts` and the API's guest serializer). Add each new field to the guest/member boundary tests.

## 3. Gap plans

Ordered by value to members. Each item lists backend, app, and open questions.

### G1. Reservation requests (prototype: "Reserve spot", "My trip applications")

Members currently apply by phone. The prototype has a request form (number of travellers, room type, notes) and a list under My Account.

- **Backend:**
  - New table `reservations`: `id`, `offerId`, `username`, `travelers`, `roomType`, `notes`, `status` (`requested | confirmed | cancelled`), `createdAt`, `updatedAt`.
  - Endpoints:
    - `POST /offers/:id/reservations` (member)
    - `GET /me/reservations` (member)
    - `DELETE /me/reservations/:id` (member cancels while `requested`)
    - `GET /admin/reservations` and `PATCH /admin/reservations/:id` (admin confirms)
  - Validate against `availablePlaces` and the application deadline.
  - Notify coordinators by email (see G2 for mail delivery).
- **App:**
  - Add to `ApiClient`, `httpClient` and `mockClient`.
  - Add a `useReservations` query.
  - Add a booking form card in `src/app/offers/[id].tsx` (members, upcoming offers with free places only).
  - Add a reservations list in `account.tsx`.
- **Admin:** a reservations tab in `hosting/admin`.
- **Open questions:**
  - Does a request reserve a place immediately, or only once the coordinator confirms?
  - Is a deposit involved?
  - Which room types does the club actually offer, and do they differ per offer?

### G2. Contact form

- **Backend:**
  - `POST /contact` (public, rate-limited with the existing `rateLimit.ts`) that sends mail to `info@skimanijaci.com`.
  - Needs a mail provider (for example SendGrid or Mailgun) with its key in Secret Manager.
  - Add a honeypot field against spam.
- **App:** a form card on the Contacts screen with name, email and message, and success/error states.
- **Open question:** which mail provider or account should send these messages?

### G3. Resort facts and package details

Fields:

- altitude range
- total km of pistes
- number of lifts
- piste counts (green, blue, red, black)
- highlights (SR/EN lists)
- "included in package" (SR/EN lists)
- total places

- **Backend:**
  - Add nullable columns to `offers`:
    - `altitudeMin`, `altitudeMax`
    - `slopesKm`
    - `liftsCount`
    - `pistesGreen`, `pistesBlue`, `pistesRed`, `pistesBlack`
    - `highlights_sr`, `highlights_en`, `included_sr`, `included_en` (newline-separated text, to stay CSV-friendly)
    - `totalPlaces`
  - Decide whether resort facts are public. They are not price or availability, so they can go to guests. `totalPlaces` stays member-only.
- **App:**
  - Detail page: terrain section with the piste distribution bar, and highlights/included lists.
  - Card footer: "km · altitude".
  - All of it shows only when data exists.
- **Admin:** form fields and CSV columns.
- **Open question:** who maintains these facts per resort? They could live in a separate `resorts` table that offers reference, so each resort is entered once.

### G4. Trip coordinator per offer

- **Backend:** nullable `coordinator` column on `offers`, holding a key into the coordinators list. Alternatively, a `coordinators` table if names and phones should be editable in the admin panel.
- **App:** a spec row on the detail page. "Ask the coordinator" would call that person instead of the general number.
- **Open questions:**
  - Should coordinator names show as nicknames (Pop, Bata, Djidja), as today, or full names?
  - The prototype used full names. Confirm them before publishing.

### G5. Membership data: member number, season validity, member discount

- **Backend:**
  - Nullable `memberNumber` and `membershipValidUntil` columns on `users`, returned by `GET /me`.
  - Nullable `memberDiscount` on `offers` (member-only).
- **App:**
  - Membership card: number and "valid until".
  - Detail price box: discount note.
- **Open questions:**
  - Does the club issue member numbers?
  - Is membership tied to the September–August season?
  - Are member discounts real, and how much are they per offer?

### G6. Club content (no code risk, needs confirmation)

- Headquarters and office addresses for Contacts.
- Official association name for a footer.
- A `country` field (or the G3 `resorts` table) if a real country filter is wanted. Locations currently mix place and country ("Alps - Austria").
- Final hero copy and photography. The hero currently uses the designer's generated alpine photo (`assets/images/hero-alpine.jpg`); replace it with a club photo if one is available.

## 4. Suggested order

1. **G6 content answers.** These need no engineering and unblock G4 and G5.
2. **G3 resort facts.** Low risk (additive columns, mostly display) and the most visible part of the redesign.
3. **G1 reservations.** The largest value for members. Needs the process questions answered first.
4. **G2 contact form.** Needs a mail provider, which G1 notifications can then reuse.
5. **G4 and G5.** Small once their content questions are settled.
