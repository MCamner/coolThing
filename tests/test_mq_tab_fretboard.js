const test = require('node:test');
const assert = require('node:assert/strict');
const { notesForTuning, positionsForBeat } = require('../docs/mq-tab/fretboard.js');
test('standard tuning includes open strings through fret 24', () => {
  const rows = notesForTuning([64,59,55,50,45,40]);
  assert.equal(rows.length, 6);
  assert.equal(rows[0].length, 25);
  assert.equal(rows[0][0], 'E');
  assert.equal(rows[0][12], 'E');
  assert.equal(rows[0][15], 'G');
  assert.equal(rows[5][15], 'G');
  assert.equal(rows[0][22], 'D');
  assert.equal(rows[5][22], 'D');
  assert.equal(rows[0][23], 'D#');
  assert.equal(rows[0][24], 'E');
  assert.equal(rows[5][24], 'E');
});
test('actual tuning is retained for drop D, flat tuning and bass', () => {
  assert.equal(notesForTuning([64,59,55,50,45,38])[5][0], 'D');
  assert.equal(notesForTuning([63,58,54,49,44,39])[0][0], 'D#');
  assert.equal(notesForTuning([43,38,33,28])[3][15], 'G');
});
test('non-fretted tracks have no note map', () => {
  assert.deepEqual(notesForTuning([]), []);
});

function beat(notes, track = 0) {
  return { notes, voice: { bar: { staff: { track: { index: track }, stringTuning: { tunings: [64,59,55,50,45,40] } } } } };
}
test('played notes include open strings, fret 24 and simultaneous notes', () => {
  assert.deepEqual(positionsForBeat(beat([{string: 1, fret: 24}, {string: 6, fret: 0}]), 0),
    [{string: 6, fret: 24}, {string: 1, fret: 0}]);
});
test('rests, other tracks and invalid positions clear the highlights', () => {
  assert.deepEqual(positionsForBeat(null, 0), []);
  assert.deepEqual(positionsForBeat(beat([], 0), 0), []);
  assert.deepEqual(positionsForBeat(beat([{string: 1, fret: 2}], 1), 0), []);
  assert.deepEqual(positionsForBeat(beat([{string: 0, fret: 0}, {string: 1, fret: 25},
    {string: 1, fret: -1}, {string: 1, fret: 2, isDead: true}]), 0), []);
});

test('alphaTab low-to-high string indices map to high-to-low rows for bass', () => {
  const b = beat([{string: 4, fret: 24}, {string: 1, fret: 0}]);
  b.voice.bar.staff.stringTuning.tunings = [43,38,33,28];
  assert.deepEqual(positionsForBeat(b, 0), [{string: 1, fret: 24}, {string: 4, fret: 0}]);
});
