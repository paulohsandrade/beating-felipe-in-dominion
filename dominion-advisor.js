const VERSION = '0.0.1';

(function () {
  'use strict';
  if (typeof window === 'undefined') return; // Node (tests): no panel
  if (window.__domAdvisorLoaded) return;
  window.__domAdvisorLoaded = VERSION;

  const POS_KEY = 'domAdvisor.pos';

  // ---------- panel UI ----------
  const panel = document.createElement('div');
  panel.id = 'dom-advisor-panel';
  Object.assign(panel.style, {
    position: 'fixed', zIndex: 2147483647, top: '10px', right: '10px',
    background: 'rgba(20,20,30,0.92)', color: '#eee', font: '13px sans-serif',
    border: '1px solid #666', borderRadius: '6px', minWidth: '180px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.5)', userSelect: 'none',
  });

  const head = document.createElement('div');
  Object.assign(head.style, {
    padding: '4px 8px', cursor: 'move', background: '#334', borderRadius: '6px 6px 0 0',
    display: 'flex', justifyContent: 'space-between', gap: '8px',
  });
  head.innerHTML = `<b>Dominion advisor v${VERSION}</b>`;
  const toggle = document.createElement('span');
  toggle.textContent = '–';
  toggle.style.cursor = 'pointer';
  head.appendChild(toggle);

  const body = document.createElement('div');
  body.style.padding = '6px 8px';
  body.textContent = 'Hello! Loader works.';

  panel.append(head, body);
  document.body.appendChild(panel);

  toggle.addEventListener('click', () => {
    const hidden = body.style.display === 'none';
    body.style.display = hidden ? '' : 'none';
    toggle.textContent = hidden ? '–' : '+';
  });

  // restore saved position
  try {
    const p = JSON.parse(localStorage.getItem(POS_KEY));
    if (p) Object.assign(panel.style, { left: p.left, top: p.top, right: 'auto' });
  } catch (e) { /* ignore */ }

  // drag by header
  head.addEventListener('mousedown', (e) => {
    if (e.target === toggle) return;
    const r = panel.getBoundingClientRect();
    const dx = e.clientX - r.left, dy = e.clientY - r.top;
    const move = (ev) => {
      panel.style.left = (ev.clientX - dx) + 'px';
      panel.style.top = (ev.clientY - dy) + 'px';
      panel.style.right = 'auto';
    };
    const up = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      localStorage.setItem(POS_KEY, JSON.stringify({ left: panel.style.left, top: panel.style.top }));
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
    e.preventDefault();
  });

  console.log('[Dom Advisor] v' + VERSION + ' loaded');
})();
