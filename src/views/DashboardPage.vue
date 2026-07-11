<script setup lang="ts">
import { onMounted, ref } from "vue";

import BaseCard from "@/components/ui/BaseCard.vue";
import Spinner from "@/components/ui/Spinner.vue";
import { getErrorMessage } from "@/composables/useApiError";
import { useToast } from "@/composables/useToast";
import { DashboardService } from "@/services/dashboard.service";
import type { DashboardSummary } from "@/types/api";

const summary = ref<DashboardSummary | null>(null);
const loading = ref(true);
const toast = useToast();

onMounted(async () => {
  try {
    summary.value = await DashboardService.getSummary();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div>
    <h1 class="mb-6 text-xl font-semibold text-slate-800">Dashboard</h1>

    <Spinner v-if="loading" label="Loading summary" />

    <div v-else-if="summary" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <BaseCard>
        <p class="text-sm text-slate-500">Total Items</p>
        <p class="mt-2 text-3xl font-semibold text-brand-700">{{ summary.totalItems }}</p>
      </BaseCard>
      <BaseCard>
        <p class="text-sm text-slate-500">Total Users</p>
        <p class="mt-2 text-3xl font-semibold text-brand-700">{{ summary.totalUsers }}</p>
      </BaseCard>
    </div>
  </div>
</template>
