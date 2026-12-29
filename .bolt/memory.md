# Project memory

## Product intent & audience

- "Uskoči" — Serbian-language mobile-first PWA-style app for finding last-minute openings, slots, and people (sports players, canceled appointments, quizzes, tickets/events).
- Audience: local users in Serbian cities; city selector defaults to Novi Sad (8 cities in dropdown).
- Built with Vite + React, Tailwind CSS, lucide-react icons only.

## Brand personality & voice

- Friendly, energetic, local-community feel; casual Serbian tone ("Uskoči", "Fali igrač").
- Logo "uskoči." — modern minimal wordmark with green dot accent.

## Visual design & UX direction

- Clean, bright, modern aesthetic modeled on Wolt/Airbnb; green accent color; yellow badge for pending status.
- Structure: header (logo, city dropdown, notification bell with badge/count), horizontal-scroll category filter chips (Sve, Sport, Otkazani termini, Kviz & Zabava, Karte & Događaji), card feed, fixed bottom nav (Početna, Pretraga, center "+" FAB, Poruke, Profil).
- Listing cards: category badge, title, location, date/time, price display (varies by price type), poster avatar, status text (e.g. "Traži se još 1 igrač"), prominent "Uskoči" CTA.
- Interactions: "Uskoči" detail modal with required name + message (submit disabled until both filled); "+" opens publish form (category, title, date+time picker, location, price type); new listings appear at top of feed.
- Price display patterns: fixed ("1.200 RSD"), range ("1.000 - 1.500 RSD"), "Oko 700 RSD", "Besplatno / Dogovor".
- Messages tab: "Moje prije" section of sent applications above existing conversations — chat-style cards with listing title, poster, my message, and status badge "Poslato · Čeka se odgovor".
- All bottom-nav screens implemented functionally (search with live filtering, messages, profile with stats).
- Prefer: light surfaces, rounded cards, badge+meta hierarchy, modal-based flows. Avoid heavy/dark themes.

## Decisions, constraints & rationale

- Kept to lucide-react for all icons; no extra UI packages (per `.bolt/prompt` global instructions).
- Used `@/` path alias for project imports.
- All state kept in local React state (no backend); user explicitly chose this.
- Join form: both "Ime" and "Poruka" required (message no longer optional) — submit button disabled until filled.
- Joining an ad sends the application into the "Poruke" tab automatically.
- Price types: "Fiksna cena", "Okvirno / Od-Do" (Od/Do or "Oko" fields), "Besplatno / Dogovor". Od-Do and Besplatno disabled/locked for Karte & Događaji (fixed price only); sensible for Sport, Otkazani termini, Kviz & Zabava.
- Publish form requires exact event date & time; past timestamps not selectable in the picker.
- Feed and search automatically hide listings whose event date/time has passed — only current offers shown.
- Mock data includes listings with range pricing (e.g. padel "600 - 800 RSD").
- User wants existing design/structure preserved; changes are functionality-only.

## Open questions & assumptions

- No backend/auth yet — listings, signups, messages are client-side mock state; no authentication requirements currently.
- Assumes single-city browsing per session; no persistence between reloads yet.
- Application status is static "Čeka se odgovor" — no reply flow yet.
- Unresolved: real payment/pricing flow, notification backend, user profiles/accounts, additional cities list source, expired-listing archive/history.