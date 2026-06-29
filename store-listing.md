# Chrome Web Store Listing — WL: WhatsApp Work/Life

## Name
WL — WhatsApp Work/Life

## Short description (132 chars max)
Separate work and personal WhatsApp chats. Switch modes instantly. Nothing is sent to any server — ever.

## Full description

Your boss and your best friend shouldn't live in the same inbox.

WL adds a simple Work/Personal mode to WhatsApp Web so you can actually switch off.

**How it works**
Tag any chat as Work or Personal with a right-click. Then toggle your mode with one click:

• **Work Mode** — personal chats dim so they don't distract you
• **Personal Mode** — work chats completely disappear, notifications are silenced, and read receipts are never sent (your colleagues can't tell you've been online — same as email)

**100% private**
WL never reads your messages. It never contacts any server. Your tags and mode are stored only on your device in your browser. The source code is open and auditable — you can verify every line yourself.

**Minimal permissions**
WL only requests two permissions: `storage` (to save your tags locally) and access to `web.whatsapp.com`. Nothing else.

**Non-invasive**
WL doesn't change WhatsApp's design. It adds one small button in the corner and a subtle left-border indicator on tagged chats. That's it.

---

Built for people who use WhatsApp for both work and life and deserve a real boundary between the two.

## Category
Productivity

## Language
English

## Privacy policy (one-pager — host on GitHub Pages)

WL does not collect, transmit, or store any data outside of your device.

- No messages are read or processed
- No analytics or telemetry
- No servers, no accounts, no sign-in
- All data (your chat tags and current mode) is stored locally using Chrome's built-in storage API
- The extension only runs on web.whatsapp.com

## Screenshots needed (1280x800 or 640x400)
1. WhatsApp Web with the WL pill visible (Work Mode ON) — personal chats dimmed
2. WhatsApp Web in Personal Mode — work chats gone from list
3. Right-click context menu showing Tag as Work / Tag as Personal
4. Side-by-side comparison: before and after

## Justification for host_permissions (required by Google)
The extension requires access to web.whatsapp.com to inject the mode toggle UI and apply visual treatment to chat list items. No data from the page is collected or transmitted.
