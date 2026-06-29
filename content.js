/**
 * content.js
 * Runs in the ISOLATED extension world on web.whatsapp.com.
 *
 * Responsibilities:
 *  - Inject the mode toggle pill
 *  - Apply Work/Personal visual treatment to chats
 *  - Handle right-click context menu for tagging
 *  - Pass state to page-world.js for notification suppression
 *
 * SELECTORS: WhatsApp Web is a React SPA with obfuscated class names.
 * We rely on data-testid attributes (more stable) and aria/structural fallbacks.
 * If WhatsApp updates their DOM:
 *   1. Open DevTools on web.whatsapp.com
 *   2. Inspect a chat row in the sidebar
 *   3. Update the SEL constants below accordingly
 */
'use strict';

// ---------------------------------------------------------------------------
// Selectors — update here if WhatsApp changes their DOM
// ---------------------------------------------------------------------------
const SEL = {
  chatList:  '[data-testid="chat-list"]',
  chatItem:  '[data-testid="cell-frame-container"]',
  chatTitle: 'span[title]',   // first span[title] inside a chatItem = contact/group name
};

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
let state = {
  mode: 'work',   // 'work' | 'personal'
  tags: {},       // { "Chat Name": "work" | "personal" }
  firstRun: false,
};

let pillEl = null;
let ctxMenuEl = null;
let listObserver = null;

// ---------------------------------------------------------------------------
// Boot: load persisted state, then wait for WhatsApp to render
// ---------------------------------------------------------------------------
chrome.storage.local.get(['mode', 'tags', 'seenOnboarding'], (data) => {
  state.mode = data.mode || 'work';
  state.tags = data.tags || {};
  state.firstRun = !data.seenOnboarding;
  waitFor(SEL.chatList, onReady);
});

// Re-bootstrap if WhatsApp fully re-renders (after reconnection, navigation, etc.)
// Watch for the chat list to be removed and re-added to the DOM
const appObserver = new MutationObserver(() => {
  const chatList = document.querySelector(SEL.chatList);
  if (chatList && !chatList.hasAttribute('data-wl-watching')) {
    chatList.setAttribute('data-wl-watching', '1');
    onReady(chatList);
  }
});
appObserver.observe(document.documentElement, { childList: true, subtree: true });

function onReady(chatListEl) {
  injectPill();          // safe — checks for existing pill
  applyAll();
  watchChatList(chatListEl);
  syncToPageWorld();

  if (state.firstRun) {
    state.firstRun = false;
    chrome.storage.local.set({ seenOnboarding: true });
    showOnboardingTip();
  }
}

// ---------------------------------------------------------------------------
// waitFor: poll for a selector, call callback when found
// ---------------------------------------------------------------------------
function waitFor(selector, callback) {
  const el = document.querySelector(selector);
  if (el) { callback(el); return; }

  const obs = new MutationObserver(() => {
    const found = document.querySelector(selector);
    if (found) { obs.disconnect(); callback(found); }
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });
}

// ---------------------------------------------------------------------------
// Mode toggle pill
// ---------------------------------------------------------------------------
function injectPill() {
  if (document.getElementById('wl-pill')) return;

  pillEl = document.createElement('button');
  pillEl.id = 'wl-pill';
  pillEl.type = 'button';
  pillEl.setAttribute('aria-label', 'Toggle Work/Personal Mode');
  pillEl.addEventListener('click', onToggle);
  renderPill();
  document.body.appendChild(pillEl);
}

function renderPill() {
  if (!pillEl) return;
  pillEl.setAttribute('data-mode', state.mode);
  pillEl.innerHTML =
    state.mode === 'work'
      ? '<span class="wl-pip wl-pip--work"></span>Work Mode'
      : '<span class="wl-pip wl-pip--personal"></span>Personal Mode';
}

function onToggle() {
  state.mode = state.mode === 'work' ? 'personal' : 'work';
  chrome.storage.local.set({ mode: state.mode });
  renderPill();
  applyAll();
  closeOpenWorkChatIfNeeded();
  syncToPageWorld();
}

// If a work chat is currently open and we switch to Personal Mode, close it
// so the user can't accidentally send read receipts
function closeOpenWorkChatIfNeeded() {
  if (state.mode !== 'personal') return;

  // WhatsApp Web shows the open chat name in the chat header
  const headerTitle = document.querySelector('[data-testid="conversation-header"] span[title]')
    || document.querySelector('[data-testid="conversation-info-header-chat-title"]');
  if (!headerTitle) return;

  const openName = (headerTitle.getAttribute('title') || headerTitle.textContent || '').trim();
  if (openName && state.tags[openName] === 'work') {
    // Click the back button / close the panel by pressing Escape
    // WhatsApp Web responds to Escape to close the active chat panel
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }
}

// ---------------------------------------------------------------------------
// Apply visual treatment to every chat in the list
// ---------------------------------------------------------------------------
function applyAll() {
  getChatItems().forEach(applyOne);
}

function applyOne(chatEl) {
  const name = getName(chatEl);
  const tag  = name ? state.tags[name] : undefined;

  chatEl.classList.remove('wl-dimmed', 'wl-hidden');

  if (state.mode === 'work' && tag === 'personal') {
    // Work mode: dim personal chats (soft boundary — you can still look)
    chatEl.classList.add('wl-dimmed');
  } else if (state.mode === 'personal' && tag === 'work') {
    // Personal mode: completely remove work chats (strict boundary)
    chatEl.classList.add('wl-hidden');
  }

  // Refresh the tag border indicator
  setTagBorder(chatEl, tag);
}

// ---------------------------------------------------------------------------
// Chat discovery helpers
// ---------------------------------------------------------------------------
function getChatItems() {
  // Primary: data-testid
  const items = Array.from(document.querySelectorAll(SEL.chatItem));
  if (items.length > 0) return items;

  // Fallback: any direct child of the chat list that contains a span[title]
  const list = document.querySelector(SEL.chatList);
  if (!list) return [];
  return Array.from(list.children).filter(el => el.querySelector(SEL.chatTitle));
}

function getName(chatEl) {
  const span = chatEl.querySelector(SEL.chatTitle);
  if (!span) return null;
  return (span.getAttribute('title') || span.textContent || '').trim() || null;
}

// ---------------------------------------------------------------------------
// Tag border indicator (3px left border — no DOM insertion needed)
// ---------------------------------------------------------------------------
function setTagBorder(chatEl, tag) {
  chatEl.classList.remove('wl-tagged-work', 'wl-tagged-personal');
  if (tag === 'work')     chatEl.classList.add('wl-tagged-work');
  if (tag === 'personal') chatEl.classList.add('wl-tagged-personal');
}

// ---------------------------------------------------------------------------
// Watch chat list for dynamically rendered chats (WhatsApp virtualises the list)
// ---------------------------------------------------------------------------
function watchChatList(chatListEl) {
  if (listObserver) listObserver.disconnect();
  listObserver = new MutationObserver(() => applyAll());
  listObserver.observe(chatListEl, { childList: true, subtree: true });
}

// ---------------------------------------------------------------------------
// Right-click context menu
// ---------------------------------------------------------------------------
document.addEventListener('contextmenu', (e) => {
  const chatEl = e.target.closest(SEL.chatItem)
    || findFallbackChatEl(e.target);

  if (!chatEl) { removeCtxMenu(); return; }

  e.preventDefault();
  showCtxMenu(e.clientX, e.clientY, chatEl);
}, true);

document.addEventListener('click',   removeCtxMenu, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') removeCtxMenu(); });

function findFallbackChatEl(target) {
  // Walk up looking for an element that contains a span[title] and lives inside the chat list
  const list = document.querySelector(SEL.chatList);
  if (!list) return null;
  let el = target;
  while (el && el !== list) {
    if (el.querySelector && el.querySelector(SEL.chatTitle) && list.contains(el)) {
      // Make sure it's a direct-ish child of the list (not the list itself)
      if (el !== list) return el;
    }
    el = el.parentElement;
  }
  return null;
}

function showCtxMenu(x, y, chatEl) {
  removeCtxMenu();
  const name = getName(chatEl);
  if (!name) return;

  const currentTag = state.tags[name];

  ctxMenuEl = document.createElement('div');
  ctxMenuEl.id = 'wl-ctx-menu';
  ctxMenuEl.setAttribute('role', 'menu');

  const items = [
    { label: 'Tag as Work',     tag: 'work',     icon: '●' },
    { label: 'Tag as Personal', tag: 'personal', icon: '●' },
  ];
  if (currentTag) items.push({ label: 'Remove tag', tag: null, icon: '✕' });

  items.forEach(({ label, tag, icon }) => {
    const item = document.createElement('div');
    item.className = 'wl-ctx-item'
      + (tag === currentTag ? ' wl-ctx-item--active' : '')
      + (tag ? ` wl-ctx-item--${tag}` : ' wl-ctx-item--remove');
    item.setAttribute('role', 'menuitem');
    item.innerHTML = `<span class="wl-ctx-icon">${icon}</span>${label}`;
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      applyTag(name, tag);
      applyOne(chatEl);
      removeCtxMenu();
    });
    ctxMenuEl.appendChild(item);
  });

  // Position: keep within viewport
  document.body.appendChild(ctxMenuEl);
  const { width: mw, height: mh } = ctxMenuEl.getBoundingClientRect();
  ctxMenuEl.style.left = `${Math.min(x, window.innerWidth  - mw - 8)}px`;
  ctxMenuEl.style.top  = `${Math.min(y, window.innerHeight - mh - 8)}px`;
}

function removeCtxMenu() {
  if (ctxMenuEl) { ctxMenuEl.remove(); ctxMenuEl = null; }
}

// ---------------------------------------------------------------------------
// Tag storage
// ---------------------------------------------------------------------------
function applyTag(name, tag) {
  if (tag === null) {
    delete state.tags[name];
  } else {
    state.tags[name] = tag;
  }
  chrome.storage.local.set({ tags: state.tags });
  syncToPageWorld();
}

// ---------------------------------------------------------------------------
// Sync state to page-world.js via <html> data attributes
// (content.js is ISOLATED, page-world.js is MAIN — data attrs bridge the worlds)
// ---------------------------------------------------------------------------
function syncToPageWorld() {
  const workChats = Object.entries(state.tags)
    .filter(([, t]) => t === 'work')
    .map(([name]) => name);

  document.documentElement.setAttribute('data-wl-mode', state.mode);
  document.documentElement.setAttribute('data-wl-work', JSON.stringify(workChats));
}

// ---------------------------------------------------------------------------
// First-run onboarding tooltip (appears once, fades away)
// ---------------------------------------------------------------------------
function showOnboardingTip() {
  const tip = document.createElement('div');
  tip.id = 'wl-tip';
  tip.textContent = 'Right-click any chat to tag it as Work or Personal';
  document.body.appendChild(tip);

  // Animate in, hold, then fade out
  requestAnimationFrame(() => {
    tip.classList.add('wl-tip--visible');
    setTimeout(() => {
      tip.classList.remove('wl-tip--visible');
      tip.addEventListener('transitionend', () => tip.remove(), { once: true });
    }, 4000);
  });
}
