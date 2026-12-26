<template>
  <div class="c-stepper" role="group" :aria-label="label">
    <span class="c-stepper__label">{{ label }}</span>
    <button
      type="button"
      aria-label="Less"
      :disabled="!canDecrease"
      @click="emit('step', -1)"
    >
      <UIcon name="i-lucide-minus" />
    </button>
    <output class="c-stepper__value">{{ value }}</output>
    <button
      type="button"
      aria-label="More"
      :disabled="!canIncrease"
      @click="emit('step', 1)"
    >
      <UIcon name="i-lucide-plus" />
    </button>
  </div>
</template>

<script setup lang="ts">
import type { FretStep } from '../../types/app';

defineProps<{
  label: string;
  value: number | string;
  canDecrease: boolean;
  canIncrease: boolean;
}>();

const emit = defineEmits<{ step: [value: FretStep] }>();
</script>
