# WL — WhatsApp Work/Life

A Chrome extension for WhatsApp Web that creates a hard boundary between work and personal chats.

## How it works

**Two asymmetric modes:**

| Mode | Work chats | Personal chats |
|------|-----------|----------------|
| Work Mode ON | Normal | Dimmed (30% opacity) |
| Personal Mode | Completely hidden | Normal |

In Personal Mode, work chats are gone from the list — so read receipts (blue ticks) are never sent, because you cannot open a chat that doesn't exist. Same mental model as email: they can send it, but you haven't opened it.

Browser pop-up notifications for work chats are also silently suppressed in Personal Mode.

## Privacy

- Zero network requests — the extension never contacts any server
- All data (your tags, your mode) stored only in `chrome.storage.local` on your device
- Only reads chat names from the DOM — never reads message content
- Permissions: `storage` + access to `web.whatsapp.com` only
- Open source — audit the source yourself

## Install (Chrome)

### From source (developer mode)
1. Clone or download this folder
2. Open `generate-icons.html` in a browser → download the 3 icon files → put them in `icons/`
3. Go to `chrome://extensions`
4. Enable **Developer mode** (top right)
5. Click **Load unpacked** → select this folder
6. Open `web.whatsapp.com`

### First use
- A small pill button appears at the bottom-left corner of your screen
- Right-click any chat to tag it **Work** or **Personal**
- Click the pill to switch modes

## If the chat list stops responding (selector update)

WhatsApp Web uses obfuscated class names that occasionally change. If your tags stop appearing:

1. Open DevTools on `web.whatsapp.com` (F12)
2. Inspect a chat row in the left sidebar
3. Find the wrapping element for individual chats and the span containing the chat name
4. Update `SEL.chatItem` and `SEL.chatTitle` in `content.js` to match

## Files

```
manifest.json      Extension manifest (MV3)
content.js         Main logic — tagging, mode toggle, visual treatment
page-world.js      Notification interceptor (runs in page's JS context)
styles.css         All styling — scoped to #wl-* and .wl-* only
generate-icons.html  Open in browser to generate icons/icon{16,48,128}.png
icons/             PNG icons (generate using generate-icons.html)
```
