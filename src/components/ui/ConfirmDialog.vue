<script setup lang="ts">
import BaseButton from "./BaseButton.vue";
import BaseModal from "./BaseModal.vue";

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
}

withDefaults(defineProps<Props>(), { confirmLabel: "Delete", loading: false });
const emit = defineEmits<{ confirm: []; close: [] }>();
</script>

<template>
  <BaseModal :open="open" :title="title" @close="emit('close')">
    <p class="text-sm text-slate-600">{{ message }}</p>
    <div class="mt-6 flex justify-end gap-3">
      <BaseButton variant="secondary" @click="emit('close')">Cancel</BaseButton>
      <BaseButton variant="danger" :loading="loading" @click="emit('confirm')">{{ confirmLabel }}</BaseButton>
    </div>
  </BaseModal>
</template>
