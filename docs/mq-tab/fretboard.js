// Untimed note reference; no playback or score content.
(function (root) {
  "use strict";
  const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const STANDARD = [64, 59, 55, 50, 45, 40]; // high to low
  function notesForTuning(tuning) {
    return tuning.map((pitch) => Array.from({ length: 16 }, (_, fret) => NAMES[((pitch + fret) % 12 + 12) % 12]));
  }
  if (typeof module !== "undefined") module.exports = { notesForTuning };
  if (!root.document) return;
  const button = document.getElementById("noteMapBtn");
  const panel = document.getElementById("noteMap");
  const board = document.getElementById("noteMapBoard");
  const caption = document.getElementById("noteMapCaption");
  let tuning = STANDARD;
  let source = "Standard tuning";
  function render() {
    const rows = notesForTuning(tuning);
    caption.textContent = rows.length ? source + " · high string at top · open strings to fret 15 · # = sharp" : "No fretted strings on this track.";
    if (!rows.length) { board.replaceChildren(); return; }
    let svg = '<svg viewBox="0 0 920 ' + (rows.length * 30 + 40) + '" role="img" aria-label="Note names from open strings through fret 15">';
    for (let fret = 0; fret <= 15; fret++) {
      const x = 35 + fret * 56;
      svg += '<text x="' + x + '" y="18" text-anchor="middle" fill="#eef0ea" font-size="12">' + fret + '</text>';
      if (fret) svg += '<line x1="' + (x - 28) + '" x2="' + (x - 28) + '" y1="27" y2="' + (rows.length * 30 + 20) + '" stroke="#b9ad98" stroke-opacity=".4"/>';
    }
    rows.forEach((notes, i) => {
      const y = 42 + i * 30;
      svg += '<line x1="20" x2="895" y1="' + y + '" y2="' + y + '" stroke="#b9ad98"/>';
      notes.forEach((note, fret) => {
        const x = 35 + fret * 56;
        svg += '<g data-string="' + (i + 1) + '" data-fret="' + fret + '"><title>String ' + (i + 1) + ', fret ' + fret + ': ' + note + '</title><rect x="' + (x - 17) + '" y="' + (y - 11) + '" width="34" height="22" rx="8" fill="#1d1f24"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="13" font-weight="600" fill="#eef0ea">' + note + '</text></g>';
      });
    });
    board.innerHTML = svg + '</svg>';
  }
  button.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", String(!panel.hidden));
    button.setAttribute("aria-pressed", String(!panel.hidden));
    if (!panel.hidden) render();
  });
  root.MQFretboard = {
    setTrack(track) {
      const staff = track && track.staves && track.staves[0];
      tuning = staff && !staff.isPercussion ? Array.from(staff.stringTuning.tunings) : [];
      source = "Selected track tuning";
      if (!panel.hidden) render();
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
