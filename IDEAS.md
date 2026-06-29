# WhatsApp Work-Life Balance — Research & Ideas

## Core Constraints
- Zero friction install
- Non-invasive UI (no new panels, no overriding WhatsApp's design)
- Privacy-first (no data leaves the device, ever)
- Works on existing WhatsApp setup (no new number, no new app)
- Desktop only (WhatsApp Web via Chrome extension)
- Asymmetric protection: personal mode is STRICT (work fully hidden), work mode is soft (personal dimmed)
- Read receipt / delivery suppression: in personal mode, work messages must not show blue ticks

---

## Form Factor Decision: Chrome Extension on WhatsApp Web

### Why this wins
- One click from Chrome Web Store — done
- Injects *into* WhatsApp Web's existing UI, doesn't replace it
- No phone changes, no second accounts, no dual SIM
- Everything runs 100% locally in the browser (chrome.storage.local)
- Works on Mac/Windows/Linux — wherever people use WhatsApp at a desk
- No server, no login, no account = zero privacy surface

### Why not mobile app
- iOS has no WhatsApp notification interception API (sandboxed)
- Android notification listeners require scary-looking permissions
- App store approval adds friction
- Users don't want another app to manage

### Why not iOS Shortcuts / Focus Modes
- Blunt — all of WhatsApp or none
- Requires manual trigger each time
- Can't classify within WhatsApp (work vs personal chats)

---

## Privacy Design (critical)

### What the extension NEVER does
- Never reads message content
- Never sends any data to any server
- Never requires an account or login
- Never accesses the contact list on your phone
- Never uses any WhatsApp API

### What it DOES access (and why it's safe)
- Chat names/group names from the DOM — to let you tag them
- Your tags stored in chrome.storage.local — stays on your device only
- That's it.

### Permissions needed (minimal, auditable)
- `storage` — to save Work/Personal tags locally
- `host_permissions: web.whatsapp.com` — to inject the UI on WhatsApp Web
- No `tabs`, no `history`, no `cookies`, no `identity`, no `webRequest`

### Trust signals to ship with
- Open source (MIT, GitHub) — source is auditable
- No analytics, no telemetry (verifiable in source)
- Privacy policy: one sentence — "We collect nothing. Everything stays on your device."
- Manifest.json is public — any user can audit what permissions exist and why

---

## UX Design Philosophy

### The non-invasive rule
- Do NOT add toolbars, sidebars, panels, or modals
- Do NOT move or resize any WhatsApp UI element
- Inject only two things:
  1. A small floating mode toggle pill (near WhatsApp's existing search bar)
  2. Subtle visual treatment on chat rows (dim opacity — NOT hide)

### Onboarding (under 60 seconds)
1. Install from Chrome Web Store (one click)
2. Extension auto-opens WhatsApp Web
3. One tooltip appears: "Right-click any chat to tag it Work or Personal"
4. Done. No wizard, no account, no walkthrough.

### Tagging flow
- Right-click any chat in the sidebar
- Context menu appears: "Tag as Work" / "Tag as Personal" / "Untag"
- A small colored dot appears on the chat avatar (blue = work, green = personal)
- Nothing else in the chat changes

### Mode toggle
- Tiny pill button ("Work Mode") that floats near WhatsApp's search bar — subtly placed
- Click it: personal chats dim to ~30% opacity
- Click again: everything back to normal
- Visual indicator on the pill itself (ON/OFF state)
- Optional: schedule auto-enable (9am-6pm weekdays)

### Two modes — ASYMMETRIC by design

**Work Mode ON (during work hours)**
- Personal chats: dimmed to ~30% opacity — still visible, you can choose to look
- Work chats: full brightness, normal WhatsApp behavior
- Soft boundary: you're the one working, you're in control, personal is just de-prioritized

**Personal Mode (Work Mode OFF — the strict one)**
- Work chats: completely hidden from the chat list — they do not exist visually
- Work chat notifications: suppressed (no browser pop-up, no sound)
- Read receipts (blue ticks): NOT sent for work messages — because you literally cannot open a hidden chat
  - This is the "email mental model": people can send you something, but unless you choose to open it, they cannot know you've seen it
  - No network interception needed — ticks are only sent when a chat is opened; hidden chats can't be opened
- No WhatsApp chrome moved or removed — feels like WhatsApp still, just quieter

**Why the asymmetry makes sense**
- During work: you need flexibility. Personal things can wait, but you might need to glance.
- During personal time: you deserve hard protection. Work has no claim on your attention.
  The strict mode is not anxiety — it's the baseline expectation of being unreachable off-hours.

---

## MVP Feature Set (v0.1)

1. Tag chats as Work or Personal via right-click context menu
2. Mode toggle: Work Mode ON / Personal Mode (OFF)
3. Work Mode ON: personal chats dimmed (~30% opacity)
4. Personal Mode: work chats fully hidden + notifications suppressed
5. Read receipts naturally blocked in Personal Mode (can't open a hidden chat)
6. Tags persist via chrome.storage.local
7. Open source, published to Chrome Web Store

## v0.2 Ideas
- Schedule-based auto-toggle (Work Mode 9am-6pm weekdays)
- "Focus summary": "12 personal messages arrived during work hours"
- Smart suggestions: tag a contact's DM, their group chats get suggested for same tag
- Firefox + Edge support (same codebase, adjusted manifest)
- Keyboard shortcut to toggle Work Mode instantly

## What NOT to Build
- Message content reading or AI message classification (privacy red line)
- Any backend, sync, or cross-device features (friction + privacy)
- A separate dashboard or settings page (keep it zero-UI)
- Network-level read receipt interception (not needed — hiding achieves it naturally)
- Mobile app version (for now)

---

## Tech Stack

- Vanilla JS + CSS (no frameworks — keep bundle tiny and auditable)
- Manifest V3 (Chrome's current standard)
- chrome.storage.local for all persistence
- MutationObserver to handle WhatsApp's dynamic React-rendered DOM
- No build step in v0.1 (raw files, easy to audit)

## Hardest Technical Challenge
WhatsApp Web is a React SPA with obfuscated, non-stable class names and no semantic IDs.
Chat list items don't have reliable identifiers.

Solution: identify chats by their title text (contact/group name) hashed as the storage key.
Resilient enough for MVP. If WhatsApp changes their DOM structure, only the selector queries need updating.

---

## Open Questions
- Chrome only first, or Firefox/Edge from day one?
- Should dimming be the default behavior or should we offer "hide" as an opt-in?
- Is there value in a paid Pro tier (e.g., schedule + stats) or just ship fully free + open source?
- Should we show a small "Work Mode ON" banner inside WhatsApp or keep it completely invisible?
