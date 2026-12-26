/**
 * Builds data/chords.json from Infernote, https://github.com/demonyze/infernote
 *
 *   pnpm chords
 *
 * Needs Go. Leaves out chords without a name and shapes that miss
 * important notes or contain wrong ones.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const INFERNOTE = 'github.com/demonyze/infernote/cmd/infernote@v0.5.0';
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const OPEN_STRINGS = [40, 45, 50, 55, 59, 64];

/** Order in the app, how each type is written and its name when it differs. */
const TYPES = [
  ['major', ''],
  ['minor', 'm'],
  ['7', '7'],
  ['m7', 'm7', 'Minor 7th'],
  ['maj7', 'maj7'],
  ['sus2', 'sus2'],
  ['sus4', 'sus4'],
  ['5', '5', 'Power chord'],
  ['6', '6'],
  ['m6', 'm6'],
  ['9', '9'],
  ['m9', 'm9'],
  ['maj9', 'maj9'],
  ['dim', 'dim'],
  ['aug', 'aug'],
  ['dim7', 'dim7'],
  ['m7b5', 'm7b5', 'Half-diminished'],
  ['7sus4', '7sus4'],
  ['69', '6/9', '6th add 9'],
  ['7b5', '7b5'],
  ['11', '11'],
  ['m11', 'm11'],
  ['maj11', 'maj11'],
  ['mmaj7', 'm(maj7)'],
  ['mmaj9', 'm(maj9)']
];

const folder = mkdtempSync(join(tmpdir(), 'infernote-'));
execFileSync(
  'go',
  ['run', INFERNOTE, '--lang=en', '--name=chords.json', `--path=${folder}`],
  { cwd: folder, stdio: 'inherit' }
);
const { chords } = JSON.parse(readFileSync(join(folder, 'chords.json')));
rmSync(folder, { recursive: true });

const pitchClass = (note) => NOTES.indexOf(note.name);
let kept = 0;
let dropped = 0;

const types = TYPES.map(([id, symbol, label]) => {
  const inC = chords[`c${id}`];
  const steps = inC.notes.map(pitchClass).sort((a, b) => a - b);
  const shapes = NOTES.map((name, root) => {
    const { guitarPositions } = chords[`${name.toLowerCase()}${id}`];
    const right = guitarPositions
      .map(({ frets, fingers, baseFret }) => ({
        frets: frets.map((fret) => (fret > 0 ? fret + baseFret - 1 : fret)),
        fingers
      }))
      .filter(({ frets }) => {
        const played = frets.flatMap((fret, string) =>
          fret < 0 ? [] : [(OPEN_STRINGS[string] + fret - root + 12) % 12]
        );
        return (
          played.every((step) => steps.includes(step)) &&
          getNeeded(steps).every((step) => played.includes(step))
        );
      });
    kept += right.length;
    dropped += guitarPositions.length - right.length;
    // One character per string: 'x' is muted, frets above 9 are letters.
    return right
      .sort((a, b) => lowest(a.frets) - lowest(b.frets))
      .map(({ frets, fingers }) =>
        [
          frets.map((fret) => (fret < 0 ? 'x' : fret.toString(36))).join(''),
          fingers.join('')
        ].join(':')
      );
  });
  return { id, symbol, label: label ?? inC.lang.en.type, steps, shapes };
}).filter(({ id, shapes }) => {
  const isComplete = shapes.every((list) => list.length > 0);
  if (!isComplete) console.warn(`Left out ${id}, some roots have no shape`);
  return isComplete;
});

/** Guitarists leave out the fifth, and more of an 11th chord. */
function getNeeded(steps) {
  const optional =
    steps.length > 5 ? [2, 3, 4, 7] : steps.length > 3 ? [7] : [];
  return steps.filter((step) => !optional.includes(step));
}

function lowest(frets) {
  const pressed = frets.filter((fret) => fret > 0);
  return pressed.length ? Math.min(...pressed) : 0;
}

writeFileSync(
  new URL('../data/chords.json', import.meta.url),
  `${JSON.stringify(types)}\n`
);
console.log(`${types.length * 12} chords, ${kept} shapes, left out ${dropped}`);
