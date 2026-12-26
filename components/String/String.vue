<template>
  <button
    class="c-string"
    type="button"
    :aria-label="ariaLabel"
    @click="returnTone"
  >
    <span class="c-string__line" :style="{ '--gauge': thickness }"></span>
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
}>();
const { $pinia } = useNuxtApp();
const managerStore = useManagerStore($pinia);
const tonesStore = useTonesStore($pinia);
const { playMode, toneTriggered } = storeToRefs(managerStore);
const { askedTone, sound } = storeToRefs(tonesStore);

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

async function returnTone(): Promise<void> {
  tonesStore.setSelectedTone({
    ...props.tone,
    fret: props.fretNumber
  });

  if (selectedCorrectTone.value) {
    managerStore.setPaused(true);
    if (!toneTriggered.value) {
      managerStore.setScore(10);
      managerStore.setToneTriggered(true);
    }
  }
  if (sound.value && import.meta.client) {
    const Tone = await import('tone');
    const synth = new Tone.Synth();
    if (typeof synth.toDestination === 'function') {
      synth.toDestination();
    } else {
      synth.toMaster();
    }
    synth.triggerAttackRelease(props.tone.soundName, '8n');
  }
}
</script>
