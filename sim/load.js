'use strict';
// Slices the card-data + strategy section (no DOM) out of dominion-advisor.js and evals it.
// Returns a fresh instance each call (one per player), so module-level state never leaks.
const fs = require('fs');
const path = require('path');

const cache = new Map();
function loadAdvisor(file, tune) {
  const key=(file||"")+"|"+JSON.stringify(tune||null);
  let A=cache.get(key); if(!A) cache.set(key, A=loadFresh(file,tune)); return A;
}
function loadFresh(file, tune) {
  const src = fs.readFileSync(file || path.join(__dirname, '..', 'dominion-advisor.js'), 'utf8');
  const a = src.indexOf('// ---------- card data');
  const b = src.indexOf('// ---------- state reader');
  if (a < 0 || b < 0 || b < a) throw new Error('sim/load.js: section markers not found in dominion-advisor.js');
  const body = src.slice(a, b);
  const names = ['CARDS', 'choosePlan', 'recommendBuy', 'explainBuy', 'recommendPlay',
    'recommendDiscards', 'decideChoice', 'recommendChoice', 'PLANS', 'BIG_MONEY'];
  if (body.includes('const TUNE')) names.push('TUNE');
  if (body.includes('function pickPlanSync')) names.push('pickPlanSync');
  for (const n of ['Engine', 'advisorPlayer', 'bigMoney', 'rolloutJob', 'sampleWorld', 'playout'])
    if (body.includes(n === 'Engine' ? 'const Engine' : 'function' + (n === 'rolloutJob' ? '* ' : ' ') + n + '(')) names.push(n);
  const A = new Function(body + '\nreturn { ' + names.join(', ') + ' };')();
  if (tune && A.TUNE) Object.assign(A.TUNE, tune);
  return A;
}

module.exports = { loadAdvisor };
