<script setup lang="ts">
import { computed } from "vue";

interface Props {
  page: number;
  pageSize: number;
  total: number;
}

const props = defineProps<Props>();
const emit = defineEmits<{ "update:page": [page: number] }>();

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)));
const hasPrev = computed(() => props.page > 1);
const hasNext = computed(() => props.page < totalPages.value);
</script>

<template>
  <div class="flex items-center justify-between border-t border-slate-200 px-4 py-3">
    <p class="text-sm text-slate-500">
      Page <span class="font-medium text-slate-700">{{ page }}</span> of
      <span class="font-medium text-slate-700">{{ totalPages }}</span>
      &middot; {{ total }} total
    </p>
    <div class="flex gap-2">
      <button
        type="button"
        :disabled="!hasPrev"
        class="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        @click="emit('update:page', page - 1)"
      >
        Previous
      </button>
      <button
        type="button"
        :disabled="!hasNext"
        class="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        @click="emit('update:page', page + 1)"
      >
        Next
      </button>
    </div>
  </div>
</template>
