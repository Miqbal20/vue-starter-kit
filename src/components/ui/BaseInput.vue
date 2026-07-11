<script setup lang="ts">
import { useId } from "vue";

interface Props {
  modelValue: string;
  label?: string;
  type?: string;
  placeholder?: string;
  error?: string;
  autocomplete?: string;
  required?: boolean;
}

withDefaults(defineProps<Props>(), {
  type: "text",
  label: undefined,
  placeholder: undefined,
  error: undefined,
  autocomplete: undefined,
  required: false,
});

defineEmits<{ "update:modelValue": [value: string] }>();

const inputId = useId();
</script>

<template>
  <div>
    <label v-if="label" :for="inputId" class="mb-1.5 block text-sm font-medium text-slate-700">
      {{ label }}
    </label>
    <input
      :id="inputId"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :required="required"
      :aria-invalid="Boolean(error)"
      :aria-describedby="error ? `${inputId}-error` : undefined"
      class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus-visible:outline-brand-500"
      :class="{ 'border-red-400': error }"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <p v-if="error" :id="`${inputId}-error`" class="mt-1 text-sm text-red-600">{{ error }}</p>
  </div>
</template>
