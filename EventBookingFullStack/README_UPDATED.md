# EventBookingFullStack – Updated

## Included changes
- Normalized roles when restoring and creating login sessions; user/admin route redirects remain role-based.
- Admin Users list now includes admin and regular accounts, including their IDs. Activate/Deactivate controls have been removed from the UI.
- Added persistent category management using `backend/data/categories.json`.
- Admin Settings can add categories. Categories are loaded in the Add Event and Update Event forms and on the user-side category filter.

## Run locally

### Backend
1. Open a terminal in `backend`.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set a strong `SESSION_SECRET` and your admin credentials.
4. Run `npm run dev`.

### Frontend
1. Open another terminal in `frontend/Event_Booking`.
2. Run `npm install`.
3. Run `npm run dev`.

The frontend API base URL is configured in `frontend/Event_Booking/src/services/api.js` as `http://localhost:5000/api`.

Existing `users.json`, `events.json`, and `bookings.json` data are retained. Category data starts with Tech, Music, Sports, and Food in `backend/data/categories.json`.

For a clean role test, log out first and log in again so the app fetches the current server session.

## Latest fixes (30 Nov 2026)

- Admin header now displays `Admin` for an authenticated admin session instead of the bundled placeholder name `Test User`.
- The Users table includes Activate/Deactivate actions for regular user accounts only.
- Admin accounts do not show those actions, and the backend rejects attempts to change an admin account's status.
- The bundled sample admin account display name is `Admin`.

After extracting this version, install dependencies in `backend` and `frontend/Event_Booking`. Log out and log back in after replacing the project so the browser starts a fresh session.
