<script setup lang="ts">
interface Props {
  title: string;
  description?: string;
}

withDefaults(defineProps<Props>(), { description: undefined });
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 py-12 text-center"
  >
    <p class="font-medium text-slate-700">{{ title }}</p>
    <p v-if="description" class="text-sm text-slate-500">{{ description }}</p>
    <div v-if="$slots.action" class="mt-3">
      <slot name="action" />
    </div>
  </div>
</template>
