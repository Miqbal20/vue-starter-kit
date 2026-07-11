<script setup lang="ts">
import { useId } from "vue";

interface Props {
  modelValue: string;
  label?: string;
  placeholder?: string;
  error?: string;
  rows?: number;
}

withDefaults(defineProps<Props>(), {
  label: undefined,
  placeholder: undefined,
  error: undefined,
  rows: 3,
});

defineEmits<{ "update:modelValue": [value: string] }>();

const inputId = useId();
</script>

<template>
  <div>
    <label v-if="label" :for="inputId" class="mb-1.5 block text-sm font-medium text-slate-700">
      {{ label }}
    </label>
    <textarea
      :id="inputId"
      :value="modelValue"
      :placeholder="placeholder"
      :rows="rows"
      :aria-invalid="Boolean(error)"
      class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus-visible:outline-brand-500"
      :class="{ 'border-red-400': error }"
      @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
    <p v-if="error" class="mt-1 text-sm text-red-600">{{ error }}</p>
  </div>
</template>
