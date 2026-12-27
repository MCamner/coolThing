const test = require('node:test');
const assert = require('node:assert/strict');
const { notesForTuning } = require('../docs/mq-tab/fretboard.js');
test('standard tuning includes open strings through fret 15', () => {
  const rows = notesForTuning([64,59,55,50,45,40]);
  assert.equal(rows.length, 6);
  assert.equal(rows[0].length, 16);
  assert.equal(rows[0][0], 'E');
  assert.equal(rows[0][12], 'E');
  assert.equal(rows[0][15], 'G');
  assert.equal(rows[5][15], 'G');
});
test('actual tuning is retained for drop D, flat tuning and bass', () => {
  assert.equal(notesForTuning([64,59,55,50,45,38])[5][0], 'D');
  assert.equal(notesForTuning([63,58,54,49,44,39])[0][0], 'D#');
  assert.equal(notesForTuning([43,38,33,28])[3][15], 'G');
});
test('non-fretted tracks have no note map', () => {
  assert.deepEqual(notesForTuning([]), []);
});
