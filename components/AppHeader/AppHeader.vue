<template>
  <header class="c-app-header">
    <NuxtLink class="c-app-header__logo" to="/" aria-label="fretical">
      <Logo />
      <span>fretical</span>
    </NuxtLink>
    <nav class="c-app-header__nav">
      <NuxtLink to="/explore">Explore</NuxtLink>
      <NuxtLink to="/chords">Chords</NuxtLink>
      <NuxtLink to="/play">Learn</NuxtLink>
      <ThemeSwitch />
    </nav>
  </header>
</template>

<script setup lang="ts">
import ThemeSwitch from '../ThemeSwitch/ThemeSwitch.vue';
import Logo from '../util/Logo/Logo.vue';
</script>
