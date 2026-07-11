<script setup lang="ts">
import { useToast } from "@/composables/useToast";

const { toasts, dismiss } = useToast();

const variantClasses: Record<string, string> = {
  success: "border-l-4 border-emerald-500",
  error: "border-l-4 border-red-500",
  info: "border-l-4 border-brand-500",
};
</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-4 right-4 z-[60] flex w-80 flex-col gap-2" aria-live="polite" role="status">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="flex items-start justify-between gap-3 rounded-lg bg-white p-3 text-sm text-slate-700 shadow-lg"
        :class="variantClasses[toast.variant]"
      >
        <p>{{ toast.message }}</p>
        <button
          type="button"
          aria-label="Dismiss notification"
          class="text-slate-400 hover:text-slate-600"
          @click="dismiss(toast.id)"
        >
          &times;
        </button>
      </div>
    </div>
  </Teleport>
</template>
