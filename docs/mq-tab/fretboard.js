// Note reference and playback highlights for the selected track.
(function (root) {
  "use strict";
  const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const LAST_FRET = 24;
  const WIDTH = 35 + LAST_FRET * 56 + 45;
  const STANDARD = [64, 59, 55, 50, 45, 40]; // high to low
  function notesForTuning(tuning) {
    return tuning.map((pitch) => Array.from({ length: LAST_FRET + 1 }, (_, fret) => NAMES[((pitch + fret) % 12 + 12) % 12]));
  }
  function positionsForBeat(beat, trackIndex) {
    if (!beat || beat.voice?.bar?.staff?.track?.index !== trackIndex) return [];
    const strings = beat.voice.bar.staff.stringTuning.tunings.length;
    // alphaTab counts from the lowest string; the map starts with the highest.
    return (beat.notes || []).filter((note) => !note.isDead &&
      Number.isInteger(note.string) && note.string > 0 && note.string <= strings &&
      Number.isInteger(note.fret) && note.fret >= 0 && note.fret <= LAST_FRET)
      .map(({ string, fret }) => ({ string: strings - string + 1, fret }));
  }
  if (typeof module !== "undefined") module.exports = { notesForTuning, positionsForBeat };
  if (!root.document) return;
  const button = document.getElementById("noteMapBtn");
  const panel = document.getElementById("noteMap");
  const board = document.getElementById("noteMapBoard");
  const caption = document.getElementById("noteMapCaption");
  let tuning = STANDARD;
  let source = "Standard tuning";
  let played = [];
  function render() {
    const rows = notesForTuning(tuning);
    caption.textContent = rows.length ? source + " · high string at top · open strings to fret 24 · # = sharp · highlighted notes are playing" : "No fretted strings on this track.";
    if (!rows.length) { board.replaceChildren(); return; }
    let svg = '<svg viewBox="0 0 ' + WIDTH + ' ' + (rows.length * 30 + 40) + '" role="img" aria-label="Note names from open strings through fret 24">';
    for (let fret = 0; fret <= LAST_FRET; fret++) {
      const x = 35 + fret * 56;
      svg += '<text x="' + x + '" y="18" text-anchor="middle" fill="#eef0ea" font-size="12">' + fret + '</text>';
      if (fret) svg += '<line x1="' + (x - 28) + '" x2="' + (x - 28) + '" y1="27" y2="' + (rows.length * 30 + 20) + '" stroke="#b9ad98" stroke-opacity=".4"/>';
    }
    rows.forEach((notes, i) => {
      const y = 42 + i * 30;
      svg += '<line x1="20" x2="' + (WIDTH - 20) + '" y1="' + y + '" y2="' + y + '" stroke="#b9ad98"/>';
      notes.forEach((note, fret) => {
        const x = 35 + fret * 56;
        svg += '<g data-string="' + (i + 1) + '" data-fret="' + fret + '"><title>String ' + (i + 1) + ', fret ' + fret + ': ' + note + '</title><rect x="' + (x - 17) + '" y="' + (y - 11) + '" width="34" height="22" rx="8" fill="#1d1f24"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="13" font-weight="600" fill="#eef0ea">' + note + '</text></g>';
      });
    });
    board.innerHTML = svg + '</svg>';
    highlight();
  }
  function highlight() {
    if (panel.hidden) return;
    board.querySelectorAll(".is-playing").forEach((cell) => cell.classList.remove("is-playing"));
    let first = null;
    for (const note of played) {
      const cell = board.querySelector('[data-string="' + note.string + '"][data-fret="' + note.fret + '"]');
      if (cell) { cell.classList.add("is-playing"); first ||= cell; }
    }
    if (first) {
      const note = first.getBoundingClientRect(), viewport = board.getBoundingClientRect();
      if (note.right > viewport.right) board.scrollLeft += note.right - viewport.right + 20;
      else if (note.left < viewport.left) board.scrollLeft -= viewport.left - note.left + 20;
    }
  }
  button.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", String(!panel.hidden));
    button.setAttribute("aria-pressed", String(!panel.hidden));
    if (!panel.hidden) render();
  });
  root.MQFretboard = {
    setBeat(beat, trackIndex) {
      played = positionsForBeat(beat, trackIndex);
      highlight();
    },
    clearPlayed() {
      played = [];
      highlight();
    },
    setTrack(track) {
      played = [];
      const staff = track && track.staves && track.staves[0];
      tuning = staff && !staff.isPercussion ? Array.from(staff.stringTuning.tunings) : [];
      source = "Selected track tuning";
      if (!panel.hidden) render();
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
