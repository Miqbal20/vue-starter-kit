<script setup lang="ts">
import { reactive, watch } from "vue";

import BaseButton from "./BaseButton.vue";
import BaseInput from "./BaseInput.vue";
import BaseModal from "./BaseModal.vue";
import BaseTextarea from "./BaseTextarea.vue";

interface Props {
  open: boolean;
  title: string;
  namePlaceholder: string;
  initialName?: string;
  initialDescription?: string;
  saving?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  initialName: "",
  initialDescription: "",
  saving: false,
});
const emit = defineEmits<{
  close: [];
  submit: [payload: { name: string; description: string }];
}>();

const form = reactive({ name: "", description: "" });

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      form.name = props.initialName;
      form.description = props.initialDescription;
    }
  },
);

function handleSubmit() {
  emit("submit", { name: form.name, description: form.description });
}
</script>

<template>
  <BaseModal :open="open" :title="title" @close="emit('close')">
    <form class="space-y-4" @submit.prevent="handleSubmit">
      <BaseInput v-model="form.name" label="Name" :placeholder="namePlaceholder" required />
      <BaseTextarea v-model="form.description" label="Description" placeholder="Optional description" />

      <div class="flex justify-end gap-3 pt-2">
        <BaseButton type="button" variant="secondary" @click="emit('close')">Cancel</BaseButton>
        <BaseButton type="submit" :loading="saving">Save</BaseButton>
      </div>
    </form>
  </BaseModal>
</template>
