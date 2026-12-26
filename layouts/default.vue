<template>
  <UApp>
    <div class="l-page">
      <AppHeader />
      <main class="l-page__main">
        <slot />
      </main>
    </div>
  </UApp>
</template>

<script setup lang="ts">
import AppHeader from '../components/AppHeader/AppHeader.vue';
</script>
