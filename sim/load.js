'use strict';
// Slices the card-data + strategy section (no DOM) out of dominion-advisor.js and evals it.
// Returns a fresh instance each call (one per player), so module-level state never leaks.
const fs = require('fs');
const path = require('path');

function loadAdvisor(file, tune) {
  const src = fs.readFileSync(file || path.join(__dirname, '..', 'dominion-advisor.js'), 'utf8');
  const a = src.indexOf('// ---------- card data');
  const b = src.indexOf('// ---------- state reader');
  if (a < 0 || b < 0 || b < a) throw new Error('sim/load.js: section markers not found in dominion-advisor.js');
  const body = src.slice(a, b);
  const names = ['CARDS', 'choosePlan', 'recommendBuy', 'explainBuy', 'recommendPlay',
    'recommendDiscards', 'decideChoice', 'recommendChoice', 'PLANS', 'BIG_MONEY'];
  if (body.includes('const TUNE')) names.push('TUNE');
  const fn = new Function(body + '\nreturn { ' + names.join(', ') + ' };');
  const A = fn();
  if (tune && A.TUNE) Object.assign(A.TUNE, tune);
  return A;
}

module.exports = { loadAdvisor };
