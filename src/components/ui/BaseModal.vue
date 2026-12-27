<script setup lang="ts">
import { useEventListener } from "@vueuse/core";
import { onUnmounted, useId, watch } from "vue";

interface Props {
  open: boolean;
  title: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{ close: [] }>();

const titleId = useId();

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && props.open) emit("close");
}

useEventListener(document, "keydown", onKeydown);
onUnmounted(() => {
  if (props.open) document.body.style.overflow = "";
});

// Only release a lock this instance took: closed modals must not unlock an open one.
watch(
  () => props.open,
  (isOpen, wasOpen) => {
    if (isOpen) document.body.style.overflow = "hidden";
    else if (wasOpen) document.body.style.overflow = "";
  },
  { immediate: true },
);
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/50" @click="emit('close')" />
      <div
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        class="relative w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
      >
        <div class="mb-4 flex items-center justify-between">
          <h2 :id="titleId" class="text-lg font-semibold text-slate-800">{{ title }}</h2>
          <button
            type="button"
            aria-label="Close dialog"
            class="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            @click="emit('close')"
          >
            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fill-rule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
