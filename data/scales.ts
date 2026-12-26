import { normalizePitchClass } from './notes';
import type { PitchClass } from '../types/app';

export interface Scale {
  id: string;
  label: string;
  /** Semitones above the root. */
  steps: readonly number[];
}

export const SCALES = [
  { id: 'note', label: 'Just the note', steps: [0] },
  { id: 'major', label: 'Major', steps: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'minor', label: 'Minor', steps: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'major-pentatonic', label: 'Major pentatonic', steps: [0, 2, 4, 7, 9] },
  {
    id: 'minor-pentatonic',
    label: 'Minor pentatonic',
    steps: [0, 3, 5, 7, 10]
  },
  { id: 'blues', label: 'Blues', steps: [0, 3, 5, 6, 7, 10] }
] as const satisfies readonly Scale[];

export type ScaleId = (typeof SCALES)[number]['id'];

export function getScale(id: ScaleId): Scale {
  return SCALES.find((scale) => scale.id === id) ?? SCALES[0];
}

export function getScaleTones(root: PitchClass, scale: Scale): PitchClass[] {
  return scale.steps.map((step) => normalizePitchClass(root + step));
}
