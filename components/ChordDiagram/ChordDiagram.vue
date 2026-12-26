<template>
  <svg class="c-chord-diagram" viewBox="0 0 72 84" aria-hidden="true">
    <text v-if="firstFret > 1" class="c-chord-diagram__fret" x="5" y="25">
      {{ firstFret }}
    </text>
    <path v-else d="M15.25 14H65.75" stroke-width="4" />
    <path :d="grid" stroke-width="1.5" />
    <rect
      v-for="barre in barres"
      :key="barre.y"
      class="c-chord-diagram__dot"
      :x="barre.x - 4.5"
      :y="barre.y - 4.5"
      :width="barre.width + 9"
      height="9"
      rx="4.5"
    />
    <template v-for="{ x, y, fret } in strings" :key="x">
      <circle
        v-if="fret > 0"
        class="c-chord-diagram__dot"
        :cx="x"
        :cy="y"
        r="4.5"
      />
      <circle v-else-if="fret === 0" :cx="x" cy="6" r="2.75" />
      <path v-else :d="`M${x - 2.5} 3.5l5 5m0-5l-5 5`" stroke-width="1.5" />
    </template>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ChordShape } from '../../data/chords';

const props = defineProps<{ shape: ChordShape }>();

const FRETS = 5;
const GAP = 13;
const TOP = 14;
const getX = (string: number) => 16 + string * 9.8;

const firstFret = computed(() => {
  const pressed = props.shape.frets.filter((fret) => fret > 0);
  return Math.max(...pressed) <= FRETS ? 1 : Math.min(...pressed);
});

const getY = (fret: number) => TOP + (fret - firstFret.value + 0.5) * GAP;

const strings = computed(() =>
  props.shape.frets.map((fret, i) => ({ x: getX(i), y: getY(fret), fret }))
);

/** One finger that holds more than one string. */
const barres = computed(() => {
  const { frets, fingers } = props.shape;
  return [1, 2, 3, 4].flatMap((finger) => {
    const held = frets.flatMap((fret, i) =>
      fret > 0 && fingers[i] === finger ? [i] : []
    );
    const [first] = held;
    const last = held.at(-1);
    if (first === undefined || last === undefined || first === last) return [];
    if (held.some((i) => frets[i] !== frets[first])) return [];
    const x = getX(first);
    return [{ x, y: getY(frets[first] ?? 0), width: getX(last) - x }];
  });
});

const grid = [
  ...Array.from({ length: 6 }, (_, i) => `M${getX(i)} ${TOP}v${FRETS * GAP}`),
  ...Array.from(
    { length: FRETS + 1 },
    (_, i) => `M${getX(0)} ${TOP + i * GAP}H${getX(5)}`
  )
].join('');
</script>
