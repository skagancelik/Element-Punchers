const test = require('node:test'), assert = require('node:assert/strict');
const { damga } = require('../tools/govde.js'); require('../js/moves.js');
const EP = globalThis.EP;

// Kırılırsa: npm i --no-save meshoptimizer && node tools/govde.js
test('hazır dövüşçü ağları kaynak kodla aynı', () => { for (const id of Object.keys(EP.moves)) { require(`../js/govde/${id}.js`); assert.equal(EP.govde[id].im, damga(), id); assert.equal(EP.govde[id].n.length, 6); } });
