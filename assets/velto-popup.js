/* Velto — announcement shown once on entry (snippets/velto-popup.liquid).
   Opens by itself shortly after the page is ready. Once closed it is not
   shown by itself again in this browser until its text changes (data-key).
   The line above the header (snippets/velto-popup-bar.liquid, data-popup-open)
   opens it at any time. */
(() => {
  const dialog = document.getElementById('VeltoPopup');
  const bars = document.querySelectorAll('[data-popup-open]');

  // The page may come from a cache: check the dates again by the Riga calendar.
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Riga' }).format(new Date());
  const inDates = (el) => (!el.dataset.from || today >= el.dataset.from) && (!el.dataset.until || today < el.dataset.until);
  const editor = !!(window.Shopify && window.Shopify.designMode);

  if (!dialog || typeof dialog.showModal !== 'function' || (!editor && !inDates(dialog))) {
    // nothing to open: the line must not stay either
    bars.forEach((bar) => (bar.hidden = true));
    return;
  }

  const STORE = 'velto-popup-seen';
  const key = dialog.dataset.key || '';

  const seen = () => {
    try {
      return localStorage.getItem(STORE) === key;
    } catch (e) {
      return false;
    }
  };
  const remember = () => {
    try {
      localStorage.setItem(STORE, key);
    } catch (e) {
      /* private mode: it will be shown again on the next page */
    }
  };

  dialog.addEventListener('close', () => {
    document.body.classList.remove('velto-popup-open');
    if (!editor) remember();
  });

  dialog.addEventListener('click', (e) => {
    // a click on the dialog itself is a click on the backdrop around the panel
    if (e.target === dialog || e.target.closest('[data-popup-close]')) dialog.close();
    // the link leads away: the announcement has been read
    else if (e.target.closest('[data-popup-link]') && !editor) remember();
  });

  const open = () => {
    if (dialog.open) return;
    document.body.classList.add('velto-popup-open');
    dialog.showModal();
  };

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-popup-open]')) return;
    e.preventDefault();
    open();
  });

  if (!editor && seen()) return;
  // by itself: never on top of another dialog (price comparison, cookie preferences)
  const auto = () => setTimeout(() => !document.querySelector('dialog[open]') && open(), 700);
  if (document.readyState === 'complete') auto();
  else window.addEventListener('load', auto, { once: true });
})();
