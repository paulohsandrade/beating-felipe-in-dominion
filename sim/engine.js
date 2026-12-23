'use strict';
// The rules engine lives in dominion-advisor.js (one file for the browser); this re-exports it for sim/.
const { loadAdvisor } = require('./load');

const { Engine } = loadAdvisor();
module.exports = Engine;
