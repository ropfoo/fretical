<template>
  <div class="c-fretboard" :class="ringClass" :style="fretboardStyle">
    <template v-for="fret in visibleFrets" :key="fret.number">
      <Fret
        :active-indicator-label="activeIndicatorLabel"
        :active-indicator-tone="activeIndicatorTone"
        :number="fret.number"
        :highlighted="highlighted"
        :root="root"
        :shape="shape"
        :tones="fret.tones"
        @pick="pick"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CSSProperties } from 'vue';
import { storeToRefs } from 'pinia';
import Fret from '../Fret/Fret.vue';
import { DEFAULT_TONES } from '../../data/defaultTones';
import { useManagerStore } from '../../stores/manager';
import { useTonesStore } from '../../stores/tones';
import { strum } from '../../utils/guitar';
import type {
  ActiveTone,
  PitchClass,
  SelectedTone,
  Tone
} from '../../types/app';

const props = withDefaults(
  defineProps<{
    firstFret: number;
    lastFret: number;
    /** Shows all of these tones instead of only the selected one. */
    highlighted?: readonly PitchClass[] | null;
    root?: PitchClass | null;
    /** Fret of every string from low to high, shows a chord. */
    shape?: readonly number[] | null;
    /** Counts the strums, each one lets the strings vibrate. */
    strums?: number;
  }>(),
  {
    highlighted: null,
    root: null,
    shape: null,
    strums: 0
  }
);
const emit = defineEmits<{ press: [string: number, fret: number] }>();

const { $pinia } = useNuxtApp();
const managerStore = useManagerStore($pinia);
const tonesStore = useTonesStore($pinia);
const { toneTriggered, playMode } = storeToRefs(managerStore);
const { activeTone, askedTone, sound } = storeToRefs(tonesStore);

const visibleFrets = computed(() =>
  DEFAULT_TONES.map((tones, index) => ({
    number: index,
    tones
  })).filter(
    (fret) => fret.number >= props.firstFret && fret.number <= props.lastFret
  )
);

const visibleTones = computed(() =>
  visibleFrets.value.flatMap((fret) => fret.tones)
);

const activeIndicatorLabel = computed(() =>
  isSelectedTone(activeTone.value) ? activeTone.value.canonicalName : null
);

const activeIndicatorTone = computed<Tone | null>(() => {
  const selectedTone = activeTone.value;

  if (!isSelectedTone(selectedTone)) {
    return null;
  }

  const exactMatch = visibleFrets.value
    .find((fret) => fret.number === selectedTone.fret)
    ?.tones.find(
      (tone) =>
        tone.pitchClass === selectedTone.pitchClass &&
        tone.string === selectedTone.string
    );

  if (exactMatch) {
    return exactMatch;
  }

  const samePitchClassMatch = visibleTones.value.find(
    (tone) => tone.pitchClass === selectedTone.pitchClass
  );

  return samePitchClassMatch ?? visibleTones.value[0] ?? null;
});

/** Takes turns between two names, or the animation would not start again. */
const ringClass = computed(() =>
  props.strums ? `c-fretboard--ring-${props.strums % 2}` : ''
);

const fretboardStyle = computed<CSSProperties>(() => ({
  '--frets': visibleFrets.value
    .map((fret) => `minmax(0, ${getFretSize(fret.number)}fr)`)
    .join(' ')
}));

/** Frets get closer to each other towards the body, like on a real neck. */
function getFretSize(fret: number): number {
  return fret === 0 ? 0.62 : Number((2 ** (-(fret - 1) / 12)).toFixed(3));
}

function pick(tone: Tone, fret: number): void {
  if (sound.value) void strum([tone.midi]);
  if (props.shape) {
    emit('press', 6 - tone.string, fret);
    return;
  }

  tonesStore.setSelectedTone({ ...tone, fret });
  if (playMode.value && askedTone.value?.pitchClass === tone.pitchClass) {
    managerStore.setPaused(true);
    if (!toneTriggered.value) {
      managerStore.setScore(10);
      managerStore.setToneTriggered(true);
    }
  }
}

function isSelectedTone(tone: ActiveTone): tone is SelectedTone {
  return tone !== null && 'fret' in tone;
}
</script>
