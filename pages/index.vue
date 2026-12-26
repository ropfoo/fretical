<template>
  <div class="c-home">
    <h1 class="c-home__title">Know every fret</h1>
    <Fretboard
      :first-fret="0"
      :last-fret="12"
      :highlighted="tones"
      :root="ROOT"
    />
    <div class="c-home__links">
      <p>
        Six strings, two dozen frets and a lot of guessing. Look around the neck
        or test what you already know.
      </p>
      <div>
        <NuxtLink class="c-button" to="/explore">Explore the neck</NuxtLink>
        <NuxtLink class="c-button c-button--quiet" to="/play">
          Test yourself
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Fretboard from '../components/Fretboard/Fretboard.vue';
import { getScale, getScaleTones } from '../data/scales';

const ROOT = 4;
const tones = getScaleTones(ROOT, getScale('minor-pentatonic'));
</script>
