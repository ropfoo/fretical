<template>
  <div v-if="settings || gameOver" class="c-play">
    <div class="c-play__intro">
      <h1 class="c-play__title">
        {{ gameOver ? `${score} points` : 'Find the note' }}
      </h1>
      <p>
        {{
          gameOver
            ? `Out of ${rounds * 10}. Go again while your fingers still remember.`
            : 'You get a note, the neck and ten seconds. Every spot with that note counts.'
        }}
      </p>
    </div>
    <div class="c-play__setup">
      <Settings />
      <button class="c-button" type="button" @click="startGame">
        {{ gameOver ? 'Again!' : "Let's go!" }}
      </button>
    </div>
  </div>

  <div v-else class="c-explore c-explore--game">
    <div class="c-explore__top">
      <h1 class="c-explore__title">
        Find <span class="c-explore__root">{{ askedToneLabel }}</span>
      </h1>
      <p class="c-play__status" aria-live="polite">{{ status }}</p>
    </div>

    <Fretboard :first-fret="firstFretInput" :last-fret="lastFretInput" />

    <div class="c-play__progress">
      <span>Round {{ round + 1 }} of {{ rounds }}</span>
      <div class="c-play__time">
        <div :style="{ transform: `scaleX(${Math.max(1 - timeBar, 0)})` }" />
      </div>
      <span>{{ score }} points</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import Fretboard from '../components/Fretboard/Fretboard.vue';
import Settings from '../components/Settings/Settings.vue';
import { useManagerStore } from '../stores/manager';
import { useSettingsStore } from '../stores/settings';
import { useTonesStore } from '../stores/tones';

const { $pinia } = useNuxtApp();
const managerStore = useManagerStore($pinia);
const settingsStore = useSettingsStore($pinia);
const tonesStore = useTonesStore($pinia);

const gameOver = ref(false);
const settings = ref(true);
const round = ref(0);
const interval = ref<ReturnType<typeof setInterval> | null>(null);
const questionTime = 10000;
const timeBar = ref(0);
const timeBarInterval = ref<ReturnType<typeof setInterval> | null>(null);
const timeBarReady = ref(false);

const { firstFretInput, lastFretInput, rounds } = storeToRefs(settingsStore);
const { activeTone, activeToneLabel, askedTone, askedToneLabel } =
  storeToRefs(tonesStore);
const { score, paused } = storeToRefs(managerStore);
const selectedCorrectTone = computed(
  () =>
    activeTone.value !== null &&
    askedTone.value !== null &&
    activeTone.value.pitchClass === askedTone.value.pitchClass
);

const status = computed(() => {
  if (!activeTone.value) return '';
  return selectedCorrectTone.value
    ? `That's it, fret ${activeTone.value.fret}`
    : `That was ${activeToneLabel.value}`;
});

function enablePlayMode(): void {
  managerStore.setPlayMode(true);
}

function disablePlayMode(): void {
  managerStore.setPlayMode(false);
}

function determineAskedTone(): void {
  if (!paused.value) {
    tonesStore.determineAskedTone([firstFretInput.value, lastFretInput.value]);
    timeBarReady.value = !timeBarReady.value;
    timeBar.value = 0;
  }
}

function newRound(): void {
  if (round.value < rounds.value - 1) {
    managerStore.setToneTriggered(false);
    if (!paused.value) {
      tonesStore.clearActiveTone();
      determineAskedTone();
      round.value++;
    }
  } else {
    isGameOver();
  }
}

function reduceTimeBar(): void {
  if (timeBar.value < 1) {
    timeBar.value += 0.00115;
  }
}

function startGameLoop(): void {
  timeBarInterval.value = setInterval(reduceTimeBar, 10);
  interval.value = setInterval(newRound, questionTime);
}

function resetAll(): void {
  disablePlayMode();
  if (interval.value) {
    clearInterval(interval.value);
  }
  if (timeBarInterval.value) {
    clearInterval(timeBarInterval.value);
  }
  timeBarInterval.value = null;
  interval.value = null;
  round.value = 0;
}

function isGameOver(): void {
  gameOver.value = true;
  resetAll();
}

function startGame(): void {
  managerStore.resetScore();
  gameOver.value = false;
  settings.value = false;
  tonesStore.clearActiveTone();
  managerStore.setPaused(false);
  enablePlayMode();
  determineAskedTone();
  startGameLoop();
}

onBeforeUnmount(() => {
  isGameOver();
});

watch(paused, () => {
  if (paused.value) {
    if (interval.value) {
      clearInterval(interval.value);
    }
    if (timeBarInterval.value) {
      clearInterval(timeBarInterval.value);
    }
    setTimeout(() => {
      if (round.value < rounds.value - 1) {
        managerStore.setPaused(false);
        newRound();
        startGameLoop();
      } else {
        isGameOver();
      }
    }, 2000);
  }
});
</script>
