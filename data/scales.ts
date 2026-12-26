import { normalizePitchClass } from './notes';
import type { PitchClass } from '../types/app';

export interface Scale {
  id: string;
  label: string;
  /** Semitones above the root. */
  steps: readonly number[];
  /** The scale its chords are made of. Five tones are not enough for that. */
  chordSteps: readonly number[];
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MIXOLYDIAN = [0, 2, 4, 5, 7, 9, 10];
const HARMONIC_MINOR = [0, 2, 3, 5, 7, 8, 11];

export const SCALES = [
  { id: 'note', label: 'Just the note', steps: [0], chordSteps: [] },
  { id: 'major', label: 'Major', steps: MAJOR, chordSteps: MAJOR },
  { id: 'minor', label: 'Minor', steps: MINOR, chordSteps: MINOR },
  {
    id: 'major-pentatonic',
    label: 'Major pentatonic',
    steps: [0, 2, 4, 7, 9],
    chordSteps: MAJOR
  },
  {
    id: 'minor-pentatonic',
    label: 'Minor pentatonic',
    steps: [0, 3, 5, 7, 10],
    chordSteps: MINOR
  },
  {
    id: 'blues',
    label: 'Blues',
    steps: [0, 3, 5, 6, 7, 10],
    chordSteps: MINOR
  },
  { id: 'dorian', label: 'Dorian', steps: DORIAN, chordSteps: DORIAN },
  {
    id: 'mixolydian',
    label: 'Mixolydian',
    steps: MIXOLYDIAN,
    chordSteps: MIXOLYDIAN
  },
  {
    id: 'harmonic-minor',
    label: 'Harmonic minor',
    steps: HARMONIC_MINOR,
    chordSteps: HARMONIC_MINOR
  }
] as const satisfies readonly Scale[];

export type ScaleId = (typeof SCALES)[number]['id'];

export function getScale(id: ScaleId): Scale {
  return SCALES.find((scale) => scale.id === id) ?? SCALES[0];
}

export function getScaleTones(root: PitchClass, scale: Scale): PitchClass[] {
  return scale.steps.map((step) => normalizePitchClass(root + step));
}
