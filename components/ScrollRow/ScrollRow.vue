<template>
  <div
    class="c-scroll-row"
    :class="{
      'c-scroll-row--before': hasBefore,
      'c-scroll-row--after': hasAfter
    }"
    role="group"
  >
    <div ref="row" class="c-scroll-row__track" @scroll.passive="update">
      <slot />
    </div>
    <!-- Only for pointers, the keyboard reaches every option by itself. -->
    <button
      v-for="side in SIDES"
      :key="side.name"
      class="c-scroll-row__arrow"
      :class="`c-scroll-row__arrow--${side.name}`"
      type="button"
      tabindex="-1"
      aria-hidden="true"
      @click="turn(side.direction)"
    >
      <svg viewBox="0 0 10 16"><path :d="side.path" /></svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useTemplateRef,
  watch
} from 'vue';

const SIDES = [
  { name: 'before', direction: -1, path: 'M8 2 2 8l6 6' },
  { name: 'after', direction: 1, path: 'm2 2 6 6-6 6' }
] as const;

const props = defineProps<{
  /** What is chosen, a change brings it to the middle. */
  active?: string | number | null;
}>();

const row = useTemplateRef<HTMLElement>('row');
const hasBefore = ref(false);
const hasAfter = ref(false);
let observer: ResizeObserver | null = null;

/** The row only fades where there is more to see. */
function update(): void {
  if (!row.value) return;
  const { scrollLeft, scrollWidth, clientWidth } = row.value;
  hasBefore.value = scrollLeft > 4;
  hasAfter.value = scrollLeft + clientWidth < scrollWidth - 4;
}

function getBehavior(): ScrollBehavior {
  return matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'instant'
    : 'smooth';
}

/** Moves on by most of what is visible, so nothing gets skipped. */
function turn(direction: number): void {
  row.value?.scrollBy({
    left: direction * row.value.clientWidth * 0.6,
    behavior: getBehavior()
  });
}

function center(behavior: ScrollBehavior): void {
  const chosen = row.value?.querySelector<HTMLElement>(
    '[aria-pressed="true"], [data-active="true"]'
  );
  if (!row.value || !chosen) return;
  const box = row.value.getBoundingClientRect();
  const { left, width } = chosen.getBoundingClientRect();
  // Unlike scrollIntoView this never moves the page itself.
  row.value.scrollBy({
    left: left + width / 2 - box.left - box.width / 2,
    behavior
  });
}

function recenter(): void {
  center('instant');
  update();
}

onMounted(() => {
  if (!row.value) return;
  recenter();
  // The options change their size too, as soon as the font is there.
  observer = new ResizeObserver(recenter);
  for (const element of [row.value, ...row.value.children]) {
    observer.observe(element);
  }
});
onBeforeUnmount(() => observer?.disconnect());

watch(
  () => props.active,
  async () => {
    await nextTick();
    center(getBehavior());
    update();
  }
);
</script>
