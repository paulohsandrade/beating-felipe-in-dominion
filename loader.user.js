// ==UserScript==
// @name         Dominion Advisor (loader)
// @namespace    beating-felipe-in-dominion
// @version      1.0.0
// @description  Loads the latest Dominion Advisor script from GitHub on every page load
// @homepageURL  https://github.com/paulohsandrade/beating-felipe-in-dominion
// @match        https://dominion.games/*
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      api.github.com
// @connect      raw.githubusercontent.com
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  const OWNER = 'paulohsandrade';
  const REPO = 'beating-felipe-in-dominion';
  const FILE = 'dominion-advisor.js';
  const BRANCH = 'main';
  const TAG = '[Dom Advisor loader]';
  const pageWin = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;

  // 1st choice: GitHub API (newest commit, no CDN cache).
  // 2nd choice: raw.githubusercontent.com with a cache-busting query.
  const SOURCES = [
    {
      url: `https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE}?ref=${BRANCH}`,
      headers: { Accept: 'application/vnd.github.raw' },
    },
    {
      url: `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${FILE}?t=${Date.now()}`,
      headers: {},
    },
  ];

  // GM_xmlhttpRequest is not limited by the page's Content Security Policy.
  function get(src) {
    return new Promise((resolve) => {
      GM_xmlhttpRequest({
        method: 'GET',
        url: src.url,
        headers: src.headers,
        nocache: true,
        onload: (r) => {
          if (r.status === 200) resolve(r.responseText);
          else { console.warn(TAG, src.url, 'returned', r.status); resolve(null); }
        },
        onerror: (e) => { console.warn(TAG, 'request failed', src.url, e); resolve(null); },
      });
    });
  }

  async function fetchCode() {
    for (const src of SOURCES) {
      const code = await get(src);
      if (code) return code;
    }
    return null;
  }

  function run(code) {
    const tagged = code + '\n//# sourceURL=dominion-advisor.js';
    // 1st: run in the page itself (can see the game's JS objects).
    try {
      const s = document.createElement('script');
      s.textContent = tagged;
      document.body.appendChild(s);
      s.remove();
      if (pageWin.__domAdvisorLoaded) return true;
    } catch (e) { /* page blocked inline scripts; try below */ }
    // 2nd: run inside Tampermonkey (works even with a strict CSP).
    try {
      (0, eval)(tagged);
      return true;
    } catch (e) {
      console.error(TAG, 'could not run the script', e);
      return false;
    }
  }

  fetchCode().then((code) => {
    if (!code) {
      console.error(TAG, 'could not download', FILE, 'from GitHub');
      return;
    }
    if (run(code)) {
      console.log(TAG, 'started version', pageWin.__domAdvisorLoaded || window.__domAdvisorLoaded);
    }
  });
})();
