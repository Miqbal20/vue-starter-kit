<script setup lang="ts">
import { computed } from "vue";

interface Props {
  variant?: "neutral" | "brand" | "danger";
}

const props = withDefaults(defineProps<Props>(), { variant: "neutral" });

const classes = computed(() => {
  const map: Record<NonNullable<Props["variant"]>, string> = {
    neutral: "bg-slate-100 text-slate-700",
    brand: "bg-brand-100 text-brand-700",
    danger: "bg-red-100 text-red-700",
  };
  return map[props.variant];
});
</script>

<template>
  <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" :class="classes">
    <slot />
  </span>
</template>
