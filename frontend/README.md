# GeNIE

**Your Campus. Your Edge.** By Aditi Singh & Shrihan Reddy. An unofficial student app, not endorsed by NIE.

Know where you stand. Plan your semester.

A standalone attendance tracker for NIE engineering students. Students enter their
Contineo details to see overall attendance, subject-wise attendance, safe bunks and
the classes needed to reach an 85% or 75% target.

Built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion and Lucide React.

## Run the project

Requirements: Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Other scripts:

```bash
npm run typecheck   # TypeScript check
npm test            # API layer tests (no network)
npm run build       # Production build
npm run start       # Serve the production build
```

## Demo mode and live mode

The app calls the real backend by default. To work on the UI with clearly labelled
demo data instead, add this to `.env.local` and run `npm run dev`:

```bash
NEXT_PUBLIC_ATTENDANCE_MODE=mock
```

Production builds (`npm run build`) ignore that setting and contain no demo subjects.
`NEXT_PUBLIC_API_BASE_URL` changes the backend address.

Optional values: `NEXT_PUBLIC_API_TIMEOUT_MS` (default 90000) and,
for local work only, `NEXT_PUBLIC_ATTENDANCE_DIAGNOSTICS=1`.

Restart the dev server after changing env values. Never put secrets in a
`NEXT_PUBLIC_` variable. These values are build-time values in the browser bundle.

The backend does not send a student name, so the live dashboard greets with
"Welcome back." only.

## API integration status

- The real request lives in `lib/api/attendanceService.ts`:
  `POST {NEXT_PUBLIC_API_BASE_URL}/attendance` with `{ usn, dob, last4, id_type }`.
  It validates the body, maps HTTP statuses, never retries invalid credentials and
  never logs credentials.
- Cold start: one total time limit of 90 s covers the whole call. After 2.5 s the UI
  shows the waking-up message. In live mode the login page also sends one
  credential-free `GET /health` request on open to wake the server while the
  student types.
- Retry: one automatic retry after 1.5 s, only for a 503, 521 or 523 without a backend
  message (the host did not pass the request on). Every request signs in to the portal,
  so network failures, 502, 504 and all other errors are never retried automatically.
  The error card has a manual "Try again" button. A timeout always shows "The server took too long",
  never "Invalid credentials".
- Verified against the live backend without real details: `GET /health` returns
  HTTP 200 `{"status":"ok"}`. Wrong details return HTTP 401 with
  `{"error":"..."}`, and CORS allows browser requests from local origins.
- Success reply: `{ usn, subjects: [{ course_code, course_name, present, conducted, ... }] }`.
  `lib/api/mapper.ts` is the only place that reads it. See `docs/api-contract.md`.
- `id_type` values: `1` Father, `2` Mother, `5` Guardian. They come from the backend code
  and have not yet been checked against the portal's verification page.
- CORS: the backend must allow the site origin, or a server proxy route is needed.

## Academic performance

The SGPA and CGPA calculators are marked **coming soon**: `/academics` shows a preview
and nothing links to a working calculator. The code is kept. To release it, set
`CALCULATORS_AVAILABLE` in `lib/features.ts` to `true` and update the "coming soon" text in
`Sections.tsx`, `SectionNav.tsx`, `DynamicIsland.tsx` and `LoginForm.tsx`.

Creator names, links and introductions live in `lib/creators.ts` and appear at
`/creators/<slug>`.

When released, the calculators work without signing in. The default
grade points and formulas come from NIE's 2022-23 B.E. Academic Regulations (section
11.3 to 11.5) and can be edited.

Records are saved in this browser's `localStorage`, not on a server, so they do not
follow a student to another device and are lost if site data is cleared
(`lib/academicStorage.ts`).

- Signed out: `nie-attendance:academics`. Signed in: one entry per account, keyed by a
  fingerprint of the USN. This separates records; it does not protect them from someone
  using the same browser.
- The fingerprint of the last signed-in account is kept until "Log out", so records
  still show after a refresh.
- Only academic fields are written. Damaged entries are backed up before being replaced.

## Error and loading states

| State | Shown when | Where |
| --- | --- | --- |
| Fetching attendance | Request in progress | Login button + status line; dashboard skeleton |
| Backend waking up | No reply after 2.5 s | "Getting things ready..." + wake-up message |
| Invalid credentials | 401 / 403 | Login alert or error card with next steps |
| Check your details | 400 / 422 | Login alert or error card with next steps |
| Backend unavailable | 5xx, 404, 429 | Error card with retry |
| Request timeout | 90 s limit, 408, 504 | Error card with retry |
| Network failure | Request never reached the server | Error card with retry |
| No attendance records | Empty body or empty JSON | Error card with retry |
| Unexpected response | Non-JSON or unmapped reply | Error card with next steps |
| No subject records | Reply has zero subjects | Empty state + disabled target switch (explained) |
| Zero classes conducted | Subject or overall has 0 conducted | "No classes yet" status, dashes instead of percentages |
| Search with no match | Search text matches no subject | Empty state with Clear search |

Every error explains what happened, why, and the next step (`lib/api/errors.ts`).

## Design system

- **Sage `#B5C8B5` / `#829D8C`** is the background (about 60%).
- **Cream `#F1EBDD` / `#FAF7EF`** is for surfaces and cards (about 30%).
- **Paprika `#B74732` / `#D77A55`** is for the wordmark, active states and highlights (about 10%).
- **Forest `#20382E`** is the text colour. Editorial headings use Playfair Display.
- Campus photographs live in `public/campus/`. The files are unedited; the hero masks them to the
  building outlines in `components/landing/SkylineCutout.tsx` (re-trace if a photo is replaced).
- Semantic safe/danger colours are used only for attendance status.
- Tokens live in `app/globals.css` as CSS variables mapped through Tailwind v4 `@theme`.
- Dark theme uses deep forest surfaces with cream text. The theme is stored in the
  non-sensitive `nie-theme` cookie (for first-paint SSR) and `nie-attendance:theme`
  in localStorage. The switch uses a directional View Transitions wipe when the
  browser supports it, and falls back to a plain switch otherwise. Reduced motion is
  respected.

## Interaction patterns

- Guided tours on login and dashboard (first visit auto-start; skip; replay with
  "Take a tour" / help button). Progress is stored in `nie-attendance:tour:*` keys.
- Sliding 85% / 75% target pill; no network request on change.
- Inline expanding subject cards with a breakdown of attended, missed, conducted and
  the target explanation.
- Animated numbers (odometer) for percentages, counts, bunks and classes needed.
- Character decode on selected headings; masked reveal on the preview card.
- Magnetic primary buttons (desktop only), icon blur crossfade, button-to-loading state
  in a fixed position, checkmark draw + card pulse on refresh.
- Expandable subject search with no-match empty state and result count.
- Toast stack (success, info, warning, error) with dismissal.
- Scroll progress bar, smooth scrolling, scroll-triggered card reveals.
- Subtle velocity tilt on the decorative login preview card.
- Not applicable to this product and not built: swipeable carousels, drag-to-reorder,
  avatar fan-out (no avatar/collaborator feature).

All motion respects `prefers-reduced-motion` through `MotionConfig` and CSS.

## Privacy and security

- DOB and last four digits are sent only in the request body. This app never writes them
  to localStorage, sessionStorage, cookies or logs, and never puts them in a URL.
  (The API server receives them as part of the request; its own retention is outside
  this app's control.)
- The signed-in session lives in memory only (`components/providers/SessionProvider.tsx`).
  A reload clears it and returns to the login page. A USN fingerprint is kept until log out
  for academic records (see Academic performance).
- Stored preferences: `nie-attendance:target` (75 or 85), theme (cookie + localStorage),
  tour flags. Apart from academic records and the USN fingerprint, none contain student data.
- Request body validation runs in the form and again in the API service.
- Security headers are set in `next.config.ts`.

## Deployment preparation (Vercel)

1. Import the repository in Vercel (framework preset: Next.js).
2. Add environment variables for Production and Preview:
   - `NEXT_PUBLIC_API_BASE_URL=https://nie-attendance-api.onrender.com`
   - `NEXT_PUBLIC_ATTENDANCE_MODE=live` (production always runs live, whatever this says)
   - Do not add `NEXT_PUBLIC_ATTENDANCE_DIAGNOSTICS`; diagnostics are off in production
     builds in any case.
3. Deploy. Vercel provides HTTPS automatically.
4. Confirm the backend allows the production origin (CORS).
5. Test login and refresh on laptop and mobile.

Deployment has not been done or tested yet.

## Project structure

```
app/
  layout.tsx               Root layout, fonts, SSR theme cookie, metadata
  globals.css              Design tokens, dark theme, wipe + pulse keyframes
  page.tsx                 Login page
  dashboard/page.tsx       Dashboard page
  icon.svg                 Favicon
components/
  brand/Logo.tsx
  providers/
    AppProviders.tsx       MotionConfig + Theme + Toast + Session providers
    ThemeProvider.tsx      Theme state, cookie/localStorage, wipe transition
    ToastProvider.tsx      Toast stack (success, info, warning, error)
    SessionProvider.tsx    In-memory session (credentials + data)
  navigation/ThemeToggle.tsx
  onboarding/
    GuidedTour.tsx         Spotlight tour with progress, keyboard and focus trap
    tourSteps.ts           Login and dashboard tour content and storage keys
  login/
    BrandPanel.tsx         Brand panel, heading, preview card
    LoginForm.tsx          Validated form, masking, tour, loading and errors
  dashboard/
    DashboardView.tsx      Header, hero panel, refresh, search, logout, states
    OverallCard.tsx        Ring, totals, safe bunks, classes needed, pulse
    TargetCard.tsx         85% / 75% switch and subject counts
    TargetSwitch.tsx       Sliding pill selector (disabled state supported)
    SubjectCard.tsx        Expandable subject card with breakdown
    StatusPill.tsx         Safe / Below target / No classes yet
    StatTile.tsx           Animated metric tile
    DemoBanner.tsx         Clear "Demo data" notice
    LoadingState.tsx       Skeleton, progress bar, waking-up message
    ErrorState.tsx         Error card with retry and back-to-sign-in
    motion.ts              Shared Framer Motion variants
  feedback/EmptyState.tsx
  ui/
    Button.tsx  Field.tsx  ErrorDetails.tsx  ErrorGlyph.tsx  IconSwap.tsx
    Odometer.tsx  DecodeText.tsx  RevealMask.tsx  CheckDraw.tsx  TiltCard.tsx
    ScrollProgress.tsx  ProgressRing.tsx  ProgressBar.tsx
scripts/
  inspect-attendance.mjs  Local response-shape inspector (prints types only)
hooks/
  useTour.ts               Tour state + first-visit auto-start
lib/
  types.ts                 App-level data model
  attendance.ts            Pure attendance math (safe bunks, classes needed)
  validation.ts            Form validation, request validation, body builder
  format.ts                Display formatting helpers
  theme.ts                 Theme preference keys
  attendanceClient.ts      Picks mock or live service
  api/
    config.ts              Base URL, timeout, mode, ID type options
    errors.ts              Error codes and what/why/next-step copy
    attendanceService.ts   Real POST /attendance call: timeout, retry, health warm-up
    diagnostics.ts         Dev-only redacted response shape (keys and types only)
    mapper.ts              Maps raw backend JSON to AttendanceData
  mock/
    mockAttendance.ts      DEMO DATA ONLY - made-up subjects and numbers
    mockAttendanceService.ts  DEMO ONLY - simulated network delay
```

## Campus Connect (coming soon)

`/campus-connect` is a preview page only. There are no profiles, connections, groups or chat.

## Feedback (preview)

The bottom-right button opens a feedback form. There is no feedback endpoint yet, so nothing
is sent or saved; the form says so. To connect one, implement `submitFeedback` in
`lib/feedback.ts`.

Browser storage keys still use the `nie-attendance:` prefix so saved data is not lost.

## Landing page

`/` is a scroll-driven introduction (`components/landing/`); sign-in moved to `/login`.
With reduced motion it shows the same content without pinning. Only features with a link
there are labelled Available.

## Navigation island

A pill at the top centre of every page (`components/navigation/DynamicIsland.tsx`). It opens
when the cursor nears it, or on tap or keyboard. Timetable and Resources are placeholders
with no routes. On the landing page it also holds the section links.
