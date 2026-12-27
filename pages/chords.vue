<template>
  <div class="c-explore c-chords">
    <div class="c-explore__top">
      <ToneTitle
        aria-live="polite"
        :root="chord ? getRootName(chord) : '?'"
        :name="title"
      />
      <div class="c-chords__sound">
        <p class="c-explore__tones" aria-label="Notes">
          <span v-for="tone in tones" :key="tone">
            {{ getNoteDefinition(tone).canonicalName }}
          </span>
        </p>
        <button
          class="c-switch"
          type="button"
          role="switch"
          :aria-checked="sound"
          @click="toggleStrum"
        >
          <svg viewBox="0 0 14 16" aria-hidden="true">
            <path
              d="M1 1.8v12.4a1 1 0 0 0 1.5.9l10.6-6.2a1 1 0 0 0 0-1.8L2.5.9A1 1 0 0 0 1 1.8Z"
            />
          </svg>
          Strum
          <span class="c-switch__track"></span>
        </button>
      </div>
    </div>

    <div class="c-chords__pickers">
      <ScrollRow :active="chord?.root" aria-label="Root">
        <button
          v-for="note in CHROMATIC_NOTES"
          :key="note.pitchClass"
          class="c-chip c-chip--round"
          type="button"
          :aria-pressed="chord?.root === note.pitchClass"
          @click="select(note.pitchClass, selected.type.id)"
        >
          {{ note.canonicalName }}
        </button>
      </ScrollRow>
      <ScrollRow :active="chord?.type.id" aria-label="Kind of chord">
        <button
          v-for="type in CHORD_TYPES.slice(0, COMMON_TYPES)"
          :key="type.id"
          class="c-chip"
          type="button"
          :aria-pressed="chord?.type.id === type.id"
          @click="select(selected.root, type.id)"
        >
          {{ type.label }}
        </button>
        <select
          class="c-chip"
          aria-label="More kinds of chords"
          :data-active="isRare"
          :value="isRare ? chord?.type.id : ''"
          @change="selectRare"
        >
          <option value="" disabled>More …</option>
          <option
            v-for="type in CHORD_TYPES.slice(COMMON_TYPES)"
            :key="type.id"
            :value="type.id"
          >
            {{ type.label }}
          </option>
        </select>
      </ScrollRow>
    </div>

    <Fretboard
      :first-fret="0"
      :last-fret="15"
      :root="chord?.root ?? null"
      :shape="frets"
      :strums="strums"
      @press="chordsStore.toggle"
    />

    <ScrollRow
      class="c-chords__shapes"
      :active="`${getChordName(selected)} ${shapeIndex}`"
      aria-label="Shapes"
    >
      <button
        v-for="(shape, i) in shapes"
        :key="shape.frets.join()"
        class="c-chords__shape"
        type="button"
        :aria-label="`Shape ${i + 1} of ${getChordName(selected)}`"
        :aria-pressed="i === shapeIndex"
        @click="pickShape(shape)"
      >
        <ChordDiagram :shape="shape" />
      </button>
    </ScrollRow>

    <div class="c-explore__controls">
      <p class="c-explore__hint">
        <template v-if="chord && others.length">
          Also known as
          <template v-for="(other, i) in others.slice(0, 3)" :key="i">
            {{ i ? ', ' : '' }}
            <button type="button" @click="chordsStore.rename(other)">
              {{ getChordName(other) }}
            </button></template
          >.
        </template>
        <template v-if="chord && bass !== null && bass !== chord.root">
          {{ getNoteDefinition(bass).canonicalName }} is in the bass.
        </template>
        Tap the neck to build your own chord and find out its name.
      </p>
      <div class="c-explore__settings">
        <button class="c-chip" type="button" @click="chordsStore.clear">
          Clear the neck
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import ChordDiagram from '../components/ChordDiagram/ChordDiagram.vue';
import Fretboard from '../components/Fretboard/Fretboard.vue';
import ScrollRow from '../components/ScrollRow/ScrollRow.vue';
import ToneTitle from '../components/ToneTitle/ToneTitle.vue';
import { CHORD_TYPES, getChordName, getChordTones } from '../data/chords';
import type { Chord, ChordShape } from '../data/chords';
import {
  CHROMATIC_NOTES,
  getNoteDefinition,
  normalizePitchClass
} from '../data/notes';
import { useChordsStore } from '../stores/chords';
import { useTonesStore } from '../stores/tones';
import type { PitchClass } from '../types/app';
import { strum } from '../utils/guitar';

/** These get their own button, the others are in a list. */
const COMMON_TYPES = 8;

const { $pinia } = useNuxtApp();
const route = useRoute();
const router = useRouter();
const chordsStore = useChordsStore($pinia);
const { bass, chord, frets, notes, others, selected, shapeIndex, shapes } =
  storeToRefs(chordsStore);
const tonesStore = useTonesStore($pinia);
const { sound } = storeToRefs(tonesStore);

const tones = computed(() =>
  chord.value
    ? getChordTones(chord.value)
    : [...new Set(notes.value.map(normalizePitchClass))]
);
const isRare = computed(
  () =>
    !!chord.value &&
    CHORD_TYPES.findIndex(({ id }) => id === chord.value?.type.id) >=
      COMMON_TYPES
);

const getRootName = ({ root }: Chord) => getNoteDefinition(root).canonicalName;

const title = computed(() => {
  if (chord.value) return chord.value.type.label.toLowerCase();
  return notes.value.length ? 'no name for this' : 'press some strings';
});

const strums = ref(0);
/** Every new chord plays while the switch is on. */
function play(): void {
  if (!sound.value || !notes.value.length) return;
  strums.value++;
  void strum(notes.value);
}

function toggleStrum(): void {
  tonesStore.toggleSound(!sound.value);
  play();
}

function select(root: PitchClass, typeId: string): void {
  chordsStore.select(root, typeId);
  play();
}

function selectRare(event: Event): void {
  select(selected.value.root, (event.currentTarget as HTMLSelectElement).value);
}

function pickShape(shape: ChordShape): void {
  chordsStore.setFrets(shape.frets);
  play();
}

// The address holds the chord, so it can be shared and linked to.
const getQuery = (chord: Chord) => ({
  root: getRootName(chord),
  type: chord.type.id
});
/** Set by this page, so there is no need to follow it. */
let ownAddress = '';

watch(
  () => [route.query.root, route.query.type],
  (query) => {
    const [root, type] = query;
    const note = CHROMATIC_NOTES.find((note) => note.canonicalName === root);
    if (route.name !== 'chords' || !note || query.join() === ownAddress) return;
    chordsStore.select(note.pitchClass, String(type));
  },
  { immediate: true }
);
watch(chord, (chord) => {
  if (!chord) return;
  const query = getQuery(chord);
  ownAddress = Object.values(query).join();
  void router.replace({ query });
});
</script>
