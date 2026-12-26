<template>
  <header class="c-app-header">
    <NuxtLink class="c-app-header__logo" to="/">
      <Logo />
      fretical
    </NuxtLink>
    <nav class="c-app-header__nav">
      <NuxtLink to="/explore">Explore</NuxtLink>
      <NuxtLink to="/play">Learn</NuxtLink>
    </nav>
  </header>
</template>

<script setup lang="ts">
import Logo from '../util/Logo/Logo.vue';
</script>
