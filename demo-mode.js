/**
 * DEMO MODE — paste into Chrome DevTools console on web.whatsapp.com
 *
 * Temporarily replaces all visible chat names and last-message previews
 * with fake placeholder content for screenshots.
 *
 * To undo: just refresh the page (Cmd+R). Nothing is saved.
 */
(function () {
  const FAKE_NAMES = [
    'Design Team',
    'Sarah (Manager)',
    'Q4 Planning',
    'Dev Standup',
    'Alex Chen',
    'Client — Acme Corp',
    'Mom',
    'Jake & Emma',
    'College Friends',
    'Flatmates',
    'Book Club',
    'David',
  ];

  const FAKE_PREVIEWS = [
    'Sounds good, see you then',
    'Can you review the doc?',
    'Meeting pushed to 3pm',
    'Thanks!',
    'On my way',
    'Let me check and get back',
    'Call me when you\'re free',
    'Haha yes exactly',
    'What time works for you?',
    'Done ✓',
    'I\'ll send it over now',
    'Ok noted',
  ];

  const FAKE_TIMES = ['10:42 AM', 'Yesterday', '9:15 AM', 'Mon', '11:00 AM', 'Yesterday', 'Tue', '10:01 AM', 'Wed', 'Yesterday', '8:45 AM', 'Mon'];

  function fake(arr, i) { return arr[i % arr.length]; }

  // Replace chat title spans
  const titles = document.querySelectorAll('[data-testid="cell-frame-title"], span[title]');
  let i = 0;
  titles.forEach(el => {
    const newName = fake(FAKE_NAMES, i++);
    el.setAttribute('title', newName);
    el.textContent = newName;
  });

  // Replace last message previews
  const previews = document.querySelectorAll('[data-testid="last-msg-status"] ~ span, .copyable-text span');
  previews.forEach((el, idx) => { el.textContent = fake(FAKE_PREVIEWS, idx); });

  // Replace timestamps
  const times = document.querySelectorAll('[data-testid="cell-frame-timestamp"]');
  times.forEach((el, idx) => { el.textContent = fake(FAKE_TIMES, idx); });

  // Replace profile pictures — WhatsApp uses blob: URLs so we target by location, not src
  const AVATAR_COLORS = ['#94a3b8','#f87171','#fb923c','#facc15','#4ade80','#60a5fa','#c084fc','#f472b6'];
  const avatarSVG = (color) =>
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='50' fill='${encodeURIComponent(color)}'/%3E%3Ccircle cx='50' cy='38' r='18' fill='rgba(255,255,255,0.6)'/%3E%3Cellipse cx='50' cy='82' rx='28' ry='20' fill='rgba(255,255,255,0.6)'/%3E%3C/svg%3E`;

  // Target ALL images inside the left chat panel
  const leftPanel = document.querySelector('[data-testid="pane-side"]') || document.querySelector('#pane-side') || document.body;
  leftPanel.querySelectorAll('img').forEach((img, idx) => {
    img.src = avatarSVG(AVATAR_COLORS[idx % AVATAR_COLORS.length]);
    img.srcset = '';
  });

  console.log('[WL Demo Mode] Chat names + profile pictures replaced. Refresh page to restore.');
})();
