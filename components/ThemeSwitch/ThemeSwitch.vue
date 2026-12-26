<template>
  <button
    class="c-theme-switch"
    type="button"
    :aria-label="isDark ? 'Light mode' : 'Dark mode'"
    @click="colorMode.preference = isDark ? 'light' : 'dark'"
  >
    <UIcon :name="isDark ? 'i-lucide-sun' : 'i-lucide-moon'" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const colorMode = useColorMode();
const isDark = computed(() => colorMode.value === 'dark');
</script>
