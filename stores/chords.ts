import { defineStore } from 'pinia';
import {
  findChords,
  getChordType,
  getShapeNotes,
  getShapes,
  MUTED
} from '../data/chords';
import { normalizePitchClass } from '../data/notes';
import type { Chord } from '../data/chords';
import type { PitchClass } from '../types/app';

const NOTHING = [MUTED, MUTED, MUTED, MUTED, MUTED, MUTED];

const isSame = (a: Chord, b: Chord) =>
  a.root === b.root && a.type.id === b.type.id;

export const useChordsStore = defineStore('chords', {
  state: () => ({
    root: 0 as PitchClass,
    typeId: 'major',
    /** What is pressed on the neck, from the lowest string to the highest. */
    frets: getShapes({ root: 0, type: getChordType('major') })[0]!.frets
  }),
  getters: {
    selected: (state): Chord => ({
      root: state.root,
      type: getChordType(state.typeId)
    }),
    shapes(): ReturnType<typeof getShapes> {
      return getShapes(this.selected);
    },
    shapeIndex(): number {
      const pressed = this.frets.join();
      return this.shapes.findIndex(({ frets }) => frets.join() === pressed);
    },
    names(): Chord[] {
      return findChords(this.frets);
    },
    /** The chord on the neck, null for a shape without a name. */
    chord(): Chord | null {
      const isKnown =
        this.shapeIndex >= 0 ||
        this.names.some((name) => isSame(name, this.selected));
      return isKnown ? this.selected : null;
    },
    /** Other names for the same notes. */
    others(): Chord[] {
      return this.names.filter((name) => !isSame(name, this.selected));
    },
    notes(): number[] {
      return getShapeNotes(this.frets);
    },
    bass(): PitchClass | null {
      return this.notes.length
        ? normalizePitchClass(Math.min(...this.notes))
        : null;
    }
  },
  actions: {
    select(root: PitchClass, typeId: string) {
      this.root = root;
      this.typeId = getChordType(typeId).id;
      this.frets = this.shapes[0]?.frets ?? NOTHING;
    },
    /** Same notes, only a different name for them. */
    rename({ root, type }: Chord) {
      this.root = root;
      this.typeId = type.id;
    },
    setFrets(frets: readonly number[]) {
      this.frets = frets;
    },
    clear() {
      this.frets = NOTHING;
    },
    /** Presses a string, or mutes it when it was already pressed there. */
    toggle(string: number, fret: number) {
      this.frets = this.frets.map((current, i) => {
        if (i !== string) return current;
        return current === fret ? MUTED : fret;
      });
      const [first] = this.names;
      if (first && !this.chord) this.rename(first);
    }
  }
});
