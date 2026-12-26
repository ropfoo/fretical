<template>
  <div class="c-explore">
    <div class="c-explore__top">
      <h1 class="c-explore__title">
        <span class="c-explore__root">{{ rootName }}</span>
        {{ scaleId === 'note' ? 'everywhere' : scale.label.toLowerCase() }}
      </h1>
      <p class="c-explore__tones" aria-label="Notes">
        <span v-for="tone in tones" :key="tone">
          {{ getNoteDefinition(tone).canonicalName }}
        </span>
      </p>
    </div>

    <Fretboard
      :first-fret="firstFret"
      :last-fret="lastFret"
      :highlighted="tones"
      :root="root"
    />

    <div class="c-explore__controls">
      <div class="c-explore__scales" role="group" aria-label="Scale">
        <button
          v-for="{ id, label } in SCALES"
          :key="id"
          class="c-chip"
          type="button"
          :aria-pressed="scaleId === id"
          @click="tonesStore.setScale(id)"
        >
          {{ label }}
        </button>
      </div>
      <div class="c-explore__settings">
        <FretRangeControl />
        <button
          class="c-chip c-chip--icon"
          type="button"
          aria-label="Sound"
          :aria-pressed="sound"
          @click="tonesStore.toggleSound(!sound)"
        >
          <UIcon :name="sound ? 'i-lucide-volume-2' : 'i-lucide-volume-x'" />
        </button>
      </div>
      <p class="c-explore__hint">Tap any note to make it the root.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import FretRangeControl from '../components/FretRangeControl/FretRangeControl.vue';
import Fretboard from '../components/Fretboard/Fretboard.vue';
import { storeToRefs } from 'pinia';
import { getNoteDefinition } from '../data/notes';
import { getScale, getScaleTones, SCALES } from '../data/scales';
import { useFretsStore } from '../stores/frets';
import { useTonesStore } from '../stores/tones';
import type { PitchClass } from '../types/app';

/** A, until somebody taps a note. */
const DEFAULT_ROOT: PitchClass = 9;

const { $pinia } = useNuxtApp();
const { firstFret, lastFret } = storeToRefs(useFretsStore($pinia));
const tonesStore = useTonesStore($pinia);
const { activeTone, scaleId, sound } = storeToRefs(tonesStore);

const root = computed(() => activeTone.value?.pitchClass ?? DEFAULT_ROOT);
const rootName = computed(() => getNoteDefinition(root.value).canonicalName);
const scale = computed(() => getScale(scaleId.value));
const tones = computed(() => getScaleTones(root.value, scale.value));
</script>
