import chordData from './chords.json';
import { getNoteDefinition, normalizePitchClass } from './notes';
import { getScaleTones } from './scales';
import type { Scale } from './scales';
import type { PitchClass } from '../types/app';

export const MUTED = -1;

export interface ChordShape {
  /** Fret of every string from the lowest to the highest. */
  frets: readonly number[];
  /** 0 is no finger, 1 the index finger and 4 the little one. */
  fingers: readonly number[];
}

export interface ChordType {
  id: string;
  /** What is written behind the root, like the "m7" of "Am7". */
  symbol: string;
  label: string;
  /** Semitones above the root. */
  steps: readonly number[];
  /** Shapes for every root, see scripts/chords.mjs. */
  shapes: readonly (readonly string[])[];
}

export interface Chord {
  root: PitchClass;
  type: ChordType;
}

export const CHORD_TYPES: readonly ChordType[] = chordData;
/** Low E to high E as midi notes. */
export const OPEN_STRINGS = [40, 45, 50, 55, 59, 64] as const;

export function getChordType(id: string): ChordType {
  return CHORD_TYPES.find((type) => type.id === id) ?? CHORD_TYPES[0]!;
}

export function getChordName({ root, type }: Chord): string {
  return `${getNoteDefinition(root).canonicalName}${type.symbol}`;
}

export function getChordTones({ root, type }: Chord): PitchClass[] {
  return type.steps.map((step) => normalizePitchClass(root + step));
}

export function getShapes({ root, type }: Chord): ChordShape[] {
  return (type.shapes[root] ?? []).map((shape) => {
    const [frets = '', fingers = ''] = shape.split(':');
    return {
      frets: [...frets].map((fret) =>
        fret === 'x' ? MUTED : parseInt(fret, 36)
      ),
      fingers: [...fingers].map(Number)
    };
  });
}

/** Midi notes of the strings that sound, from low to high. */
export function getShapeNotes(frets: readonly number[]): number[] {
  return OPEN_STRINGS.flatMap((open, string) => {
    const fret = frets[string] ?? MUTED;
    return fret === MUTED ? [] : [open + fret];
  });
}

/** Every chord these frets could be, the most likely one first. */
export function findChords(frets: readonly number[]): Chord[] {
  const notes = getShapeNotes(frets);
  const tones = [...new Set(notes.map(normalizePitchClass))];
  if (tones.length < 2) return [];
  const bass = normalizePitchClass(Math.min(...notes));

  const found = tones.flatMap((root) => {
    const steps = tones.map((tone) => normalizePitchClass(tone - root));
    return CHORD_TYPES.flatMap((type) => {
      if (!steps.every((step) => type.steps.includes(step))) return [];
      const missing = type.steps.filter(
        (step) => !steps.includes(normalizePitchClass(step))
      );
      return [{ root, type, missing }];
    });
  });
  const exact = found.filter(({ missing }) => missing.length === 0);
  // Without its fifth a bigger chord is still the same chord.
  const withoutFifth = found.filter(
    ({ type, missing }) => type.steps.length > 3 && missing.join() === '7'
  );

  // Types are listed from common to rare, and sorting keeps that order.
  return (exact.length ? exact : withoutFifth)
    .sort((a, b) => Number(b.root === bass) - Number(a.root === bass))
    .map(({ root, type }) => ({ root, type }));
}

/** Stacks every second tone of a scale, which gives the chords of its key. */
export function getScaleChords(root: PitchClass, scale: Scale): Chord[] {
  const tones = getScaleTones(root, { ...scale, steps: scale.chordSteps });
  return tones.flatMap((tone, i) => {
    const steps = [2, 4].map((skip) =>
      normalizePitchClass((tones[(i + skip) % tones.length] ?? tone) - tone)
    );
    const type = CHORD_TYPES.find(
      ({ steps: [, third, fifth, ...rest] }) =>
        rest.length === 0 && third === steps[0] && fifth === steps[1]
    );
    return type ? [{ root: tone, type }] : [];
  });
}
