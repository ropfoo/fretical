<template>
  <div class="c-settings">
    <Stepper
      label="First fret"
      :value="firstFretInput"
      :can-decrease="firstFretInput > MIN_FRET"
      :can-increase="firstFretInput + 1 < lastFretInput"
      @step="settingsStore.setFirstFretInput"
    />
    <Stepper
      label="Last fret"
      :value="lastFretInput"
      :can-decrease="lastFretInput - 1 > firstFretInput"
      :can-increase="lastFretInput < MAX_FRET"
      @step="settingsStore.setLastFretInput"
    />
    <Stepper
      label="Rounds"
      :value="rounds"
      :can-decrease="rounds > 1"
      :can-increase="rounds < MAX_ROUNDS"
      @step="settingsStore.setRounds"
    />
    <Stepper
      label="Difficulty"
      :value="difficulty"
      :can-decrease="selectedDifficulty > 0"
      :can-increase="selectedDifficulty < 2"
      @step="settingsStore.setDifficulty"
    />
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import Stepper from '../Stepper/Stepper.vue';
import { MAX_FRET, MIN_FRET } from '../../stores/frets';
import { useSettingsStore } from '../../stores/settings';

const MAX_ROUNDS = 15;

const { $pinia } = useNuxtApp();
const settingsStore = useSettingsStore($pinia);
const {
  firstFretInput,
  lastFretInput,
  rounds,
  difficulty,
  selectedDifficulty
} = storeToRefs(settingsStore);
</script>
