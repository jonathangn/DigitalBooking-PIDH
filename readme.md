# Digital Booking — Front end

[![CI](https://github.com/jonathangn/DigitalBooking-PIDH/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jonathangn/DigitalBooking-PIDH/actions)
![React 18](https://img.shields.io/badge/React-18-61dafb)
![Vite 7](https://img.shields.io/badge/Vite-7-646cff)
![TypeScript](https://img.shields.io/badge/TypeScript-gradual-3178c6)
![Vitest](https://img.shields.io/badge/tested%20with-Vitest-6e9f18)
![Playwright](https://img.shields.io/badge/E2E-Playwright-2ead33)

**Live demo → [pf-digitalbooking.indhub.co](https://pf-digitalbooking.indhub.co/)**

_Digital Booking is a travel and work-stay booking app: browse lodgings by city and category, check availability on a calendar based on existing reservations, create an account with email confirmation, and book. Administrators can create new products._

<img src="https://github.com/jonathangn/jonathangn/blob/main/images/digital-booking/Screenshot_1.png" align="middle" style="float: center"/>

## My role

- **2022 — Front-end developer** in a 5-person international team (Argentina and Colombia) during Digital House's _Certified Tech Developer_ program: 4 Scrum sprints, GitLab, a Java/Spring Boot + MySQL API built by the back-end teammates. I built the React client: responsive layouts from the design team's mockups, API integration with hooks, role-based UI, form validation and front-end tests.
- **2026 — Solo modernization** of the front end (this repository): see below.

## What I modernized in 2026

| Area | Before (2022) | Now |
| --- | --- | --- |
| Tooling | Create React App, Jest, JavaScript only | **Vite 7**, **TypeScript** (gradual: API client, auth, hooks, context and domain types), **Vitest** + Testing Library, **Playwright** |
| Testing | Render-only checks | Behavior tests for route guards, login and "My bookings", plus Playwright E2E of the main user journey against a mocked API |
| Routing & auth | Role read in components, unguarded routes, blank screens | `Guardian` route guard (`/login` with return path, non-admins → `/403`), `authReady` flag so a page reload doesn't log you out, 404 and 403 pages |
| Errors | `console.error` only | Central `normalizeError` (network / timeout / API), `ErrorBoundary`, `ErrorState` with retry, offline banner |
| HTTP | axios plus ad-hoc `fetch` calls | One small `fetch`-based client (timeout, JWT header, typed `ApiError`, logout on expired session); axios removed |
| Code quality | Mixed Spanish/English identifiers, dead code | English identifiers, ESLint 9 (flat config, `exhaustive-deps` as error), Prettier, `React.StrictMode` |
| UX & performance | SweetAlert, eager images, one bundle for every page, full reload after cancelling a booking | Toast notifications, route-based code splitting (Leaflet and the other pages load on demand), photos resized to WebP at their display size through an image CDN (with a fallback to the original), the first visible image fetched with high priority and the rest lazily, Home sections shown as soon as their own data arrives, year-long caching of hashed assets, shared `Loader`, parallel requests and in-place updates in "My bookings" |
| Accessibility | Unlabeled inputs, clickable `div`/`h4` controls, low-contrast brand color | Labeled form controls, real buttons with accessible names for the menu and sign-out, valid list and heading structure, a `<main>` landmark, brand teal darkened to meet WCAG AA contrast; checked with axe-core |
| State & rendering | Arrays sorted (mutated) during render, duplicated JSX | Data normalized once when it loads, `useProduct` hook, `ProductCard` component |
| Delivery | Manual deploy | GitHub Actions on every push and PR: lint → format check → **type check** → unit tests → build → **E2E**; self-hosted with Docker (nginx serves the build, proxies `/api` and sets security headers) |

<table align="center">
<tr>
<td>

## Run it locally

Requires Node 20+.

```sh
cd Frontend
npm ci
npm run dev        # http://localhost:3000
```

```sh
npm test           # Vitest in watch mode
npm run test:e2e   # Playwright (first time: npx playwright install chromium)
npm run typecheck
npm run lint
npm run build
```

By default the app calls `/api/` (proxied by Vite or nginx). Point it to another API with `VITE_API_URL`.

<img src="https://github.com/jonathangn/jonathangn/blob/main/images/digital-booking/Screenshot_7.png"/>

</td><td><img src="https://github.com/jonathangn/jonathangn/blob/main/images/digital-booking/Screenshot_8.png"/><img src="https://github.com/jonathangn/jonathangn/blob/main/images/digital-booking/Screenshot_10.png"/>

## Stack

React 18, React Router 7, Context API, native `fetch`, Formik, date-fns, Leaflet (maps), Swiper, Sass. TypeScript for the core modules. Tests with Vitest, Testing Library, jsdom and Playwright.

The API (Java, Spring Boot, MariaDB/MySQL, JWT) was a team deliverable and lives in a separate private repository.

</td>
</tr>
</table>

## Project structure

| Folder | Purpose |
| --- | --- |
| `src/pages` | Route-level views: Home, Product, Booking, Reservations, Login, SignUp, AdminProduct, 403, 404 |
| `src/components` | Reusable UI (Header, Footer, Layout, Loader, ErrorBoundary, Guardian, booking and admin pieces) |
| `src/context` | Auth and data providers |
| `src/api`, `src/Helpers` | Typed HTTP client, auth/session helpers, product API |
| `src/hooks`, `src/types` | Typed data hooks and API domain types |
| `src/routing` | Route definitions with React Router |
| `src/utils` | Shared helpers (modal, portal, navigation, scroll) |
| `src/__test__` | Vitest + Testing Library suites (unit and behavior) |
| `e2e` | Playwright end-to-end tests with an in-memory mock of the API |

<img src="https://github.com/jonathangn/jonathangn/blob/main/images/digital-booking/Screenshot_11.png"/>

## Known limitations and next steps

- The JWT is stored in `localStorage`; an httpOnly cookie would be safer. Role checks in the UI are for UX only; the API enforces authorization.
- TypeScript covers the core modules; page and UI components are still JavaScript and are migrated as they are touched.
- E2E tests run against a mocked API; booking creation (date picker flow) is not covered end to end yet.
- Admins can create products but not yet edit or delete them.

## Credits

Original 2022 product built by a 5-person team at Digital House. The 2026 front-end modernization is my own work.
