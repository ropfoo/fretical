<template>
  <button
    class="c-string"
    :class="{ 'c-string--muted': isMuted }"
    :style="{ '--gauge': thickness }"
    type="button"
    :aria-label="ariaLabel"
    @click="emit('pick', tone)"
  >
    <span class="c-string__line"></span>
    <span v-if="isMuted && fretNumber === 0" class="c-string__muted">×</span>
    <span class="c-string__indicator" :class="indicatorClass">{{ label }}</span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useManagerStore } from '../../stores/manager';
import { useTonesStore } from '../../stores/tones';
import type { GuitarString, Tone } from '../../types/app';

const props = defineProps<{
  fretNumber: number;
  label: string;
  tone: Tone;
  thickness: GuitarString;
  active: boolean;
  isRoot: boolean;
  /** Not played in this chord. */
  isMuted?: boolean;
}>();
const emit = defineEmits<{ pick: [tone: Tone] }>();
const { $pinia } = useNuxtApp();
const { playMode } = storeToRefs(useManagerStore($pinia));
const { askedTone } = storeToRefs(useTonesStore($pinia));

const selectedCorrectTone = computed(
  () => askedTone.value?.pitchClass === props.tone.pitchClass
);

const indicatorClass = computed(() => ({
  'c-string__indicator--active': props.active,
  'c-string__indicator--root': props.isRoot && !playMode.value,
  'c-string__indicator--success': playMode.value && selectedCorrectTone.value,
  'c-string__indicator--fail': playMode.value && !selectedCorrectTone.value
}));

const ariaLabel = computed(() => {
  const place = `string ${props.thickness}, fret ${props.fretNumber}`;
  // The name would give the answer away.
  return playMode.value ? place : `${props.tone.displayName}, ${place}`;
});
</script>
