<template>
  <h1
    class="c-explore__title"
    :class="{
      'c-explore__title--sharp': root.length > 1,
      'c-explore__title--long': name.split(' ').length > 2
    }"
  >
    <span class="c-explore__root">{{ root }}</span>
    {{ ' ' }}
    <span class="c-explore__name">{{ name }}</span>
  </h1>
</template>

<script setup lang="ts">
defineProps<{
  root: string;
  name: string;
}>();
</script>
