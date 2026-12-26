<template>
  <div class="c-fret" :class="{ 'c-fret--open': number === 0 }">
    <StringComponent
      v-for="tone in displayTones"
      :key="tone.string"
      :active="checkActive(tone)"
      :fret-number="number"
      :is-root="tone.pitchClass === root"
      :label="getIndicatorLabel(tone)"
      :tone="tone"
      :thickness="tone.string"
      :is-muted="shape ? getShapeFret(tone) < 0 : false"
      @pick="emit('pick', $event, number)"
    />
    <div v-if="dots" class="c-fret__dots">
      <i v-for="dot in dots" :key="dot"></i>
    </div>
    <span v-if="dots" class="c-fret__number">{{ number }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import StringComponent from '../String/String.vue';
import { useManagerStore } from '../../stores/manager';
import { useTonesStore } from '../../stores/tones';
import type { PitchClass, Tone } from '../../types/app';

const props = defineProps<{
  activeIndicatorLabel?: string | null;
  activeIndicatorTone?: Tone | null;
  number: number;
  tones: ReadonlyArray<Tone>;
  highlighted: readonly PitchClass[] | null;
  root: PitchClass | null;
  shape: readonly number[] | null;
}>();
const emit = defineEmits<{ pick: [tone: Tone, fret: number] }>();

/** Inlays of the neck, two of them on every octave. */
const dots = computed(() => {
  if (props.number === 0) return 0;
  if (props.number % 12 === 0) return 2;
  return [3, 5, 7, 9].includes(props.number % 12) ? 1 : 0;
});

const { $pinia } = useNuxtApp();
const { activeTone } = storeToRefs(useTonesStore($pinia));

const displayTones = computed(() =>
  [...props.tones].sort(
    (currentTone, nextTone) => nextTone.string - currentTone.string
  )
);

/** Shapes start at the lowest string, which is number 6. */
function getShapeFret(tone: Tone): number {
  return props.shape?.[6 - tone.string] ?? -1;
}

function checkActive(tone: Tone): boolean {
  if (props.shape) return getShapeFret(tone) === props.number;
  if (props.highlighted) {
    return props.highlighted.includes(tone.pitchClass);
  }

  return props.activeIndicatorTone === tone;
}

function getIndicatorLabel(tone: Tone): string {
  if (
    !props.highlighted &&
    !props.shape &&
    props.activeIndicatorTone === tone &&
    activeTone.value?.pitchClass !== tone.pitchClass &&
    props.activeIndicatorLabel
  ) {
    return props.activeIndicatorLabel;
  }

  return tone.canonicalName;
}
</script>
