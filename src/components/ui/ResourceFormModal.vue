<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";
import { watch } from "vue";

import { createResourceSchema } from "@/schemas/resource.schema";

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
  nameMaxLength?: number;
  saving?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  initialName: "",
  initialDescription: "",
  nameMaxLength: 100,
  saving: false,
});
const emit = defineEmits<{
  close: [];
  submit: [payload: { name: string; description: string }];
}>();

const form = useForm({
  defaultValues: { name: "", description: "" },
  validators: { onChange: createResourceSchema(props.nameMaxLength) },
  onSubmit: ({ value }) => emit("submit", { ...value }),
});

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) form.reset({ name: props.initialName, description: props.initialDescription });
  },
);
</script>

<template>
  <BaseModal :open="open" :title="title" @close="emit('close')">
    <form class="space-y-4" novalidate @submit.prevent="form.handleSubmit()">
      <form.Field v-slot="{ field }" name="name">
        <BaseInput
          :model-value="field.state.value"
          label="Name"
          :placeholder="namePlaceholder"
          required
          :error="field.state.meta.isTouched ? field.state.meta.errors[0]?.message : undefined"
          @update:model-value="field.handleChange"
        />
      </form.Field>
      <form.Field v-slot="{ field }" name="description">
        <BaseTextarea
          :model-value="field.state.value"
          label="Description"
          placeholder="Optional description"
          :error="field.state.meta.isTouched ? field.state.meta.errors[0]?.message : undefined"
          @update:model-value="field.handleChange"
        />
      </form.Field>

      <div class="flex justify-end gap-3 pt-2">
        <BaseButton type="button" variant="secondary" @click="emit('close')">Cancel</BaseButton>
        <BaseButton type="submit" :loading="saving">Save</BaseButton>
      </div>
    </form>
  </BaseModal>
</template>
