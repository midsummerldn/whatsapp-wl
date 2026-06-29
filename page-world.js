/**
 * page-world.js
 * Runs in the PAGE's JS context (world: "MAIN") — loaded before WhatsApp's own scripts.
 * This is the only way to intercept window.Notification before WhatsApp claims it.
 *
 * Responsibility: suppress browser pop-up notifications for work chats
 * when the user is in Personal Mode.
 *
 * State is passed from content.js via data attributes on <html>:
 *   data-wl-mode       "work" | "personal"
 *   data-wl-work       JSON array of work chat names
 */
(function () {
  'use strict';

  const Native = window.Notification;
  if (!Native) return; // Notifications not supported — nothing to intercept

  function getMode() {
    return document.documentElement.getAttribute('data-wl-mode') || 'work';
  }

  function getWorkChats() {
    try {
      return JSON.parse(document.documentElement.getAttribute('data-wl-work') || '[]');
    } catch {
      return [];
    }
  }

  function shouldSuppress(title) {
    if (getMode() !== 'personal') return false;
    const workChats = getWorkChats();
    if (workChats.length === 0) return false;
    // Suppress if the notification title contains a known work chat name
    return workChats.some(chat => title && title.includes(chat));
  }

  // Replacement Notification constructor
  function WLNotification(title, options) {
    if (shouldSuppress(title)) {
      // Return a silent no-op object that satisfies any caller
      const dummy = Object.create(Native.prototype);
      dummy.close = function () {};
      dummy.addEventListener = function () {};
      dummy.removeEventListener = function () {};
      dummy.dispatchEvent = function () { return true; };
      return dummy;
    }
    return new Native(title, options);
  }

  // Mirror static properties
  WLNotification.prototype = Native.prototype;

  Object.defineProperty(WLNotification, 'permission', {
    get() { return Native.permission; },
    enumerable: true,
    configurable: true,
  });

  WLNotification.requestPermission = function () {
    return Native.requestPermission.apply(Native, arguments);
  };

  window.Notification = WLNotification;
})();
