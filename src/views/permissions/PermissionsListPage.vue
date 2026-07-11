<script setup lang="ts">
import { onMounted, ref } from "vue";

import BaseButton from "@/components/ui/BaseButton.vue";
import ConfirmDialog from "@/components/ui/ConfirmDialog.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import ResourceFormModal from "@/components/ui/ResourceFormModal.vue";
import Spinner from "@/components/ui/Spinner.vue";
import { getErrorMessage } from "@/composables/useApiError";
import { useToast } from "@/composables/useToast";
import { PermissionService } from "@/services/permission.service";
import type { Permission } from "@/types/api";

const permissions = ref<Permission[]>([]);
const loading = ref(true);
const toast = useToast();

const formOpen = ref(false);
const saving = ref(false);

const deleteTarget = ref<Permission | null>(null);
const deleting = ref(false);

async function loadPermissions() {
  loading.value = true;
  try {
    permissions.value = await PermissionService.list();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    loading.value = false;
  }
}

async function handleFormSubmit(payload: { name: string; description: string }) {
  saving.value = true;
  try {
    await PermissionService.create({ name: payload.name, description: payload.description || undefined });
    toast.success("Permission created");
    formOpen.value = false;
    await loadPermissions();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    saving.value = false;
  }
}

async function confirmDelete() {
  if (!deleteTarget.value) return;
  deleting.value = true;
  try {
    await PermissionService.remove(deleteTarget.value.id);
    toast.success("Permission deleted");
    deleteTarget.value = null;
    await loadPermissions();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    deleting.value = false;
  }
}

onMounted(loadPermissions);
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-xl font-semibold text-slate-800">Permissions</h1>
      <BaseButton @click="formOpen = true">New permission</BaseButton>
    </div>

    <Spinner v-if="loading" label="Loading permissions" />

    <EmptyState
      v-else-if="permissions.length === 0"
      title="No permissions yet"
      description="Create a permission to attach to roles."
    >
      <template #action>
        <BaseButton @click="formOpen = true">New permission</BaseButton>
      </template>
    </EmptyState>

    <div v-else class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" class="px-4 py-3">Name</th>
            <th scope="col" class="px-4 py-3">Description</th>
            <th scope="col" class="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="permission in permissions" :key="permission.id">
            <td class="px-4 py-3 font-medium text-slate-800">{{ permission.name }}</td>
            <td class="px-4 py-3 text-slate-500">{{ permission.description || "—" }}</td>
            <td class="px-4 py-3 text-right">
              <BaseButton size="sm" variant="danger" @click="deleteTarget = permission">Delete</BaseButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ResourceFormModal
      :open="formOpen"
      title="New permission"
      name-placeholder="items:read"
      :saving="saving"
      @close="formOpen = false"
      @submit="handleFormSubmit"
    />

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Delete permission"
      :message="`Are you sure you want to delete '${deleteTarget?.name}'? This cannot be undone.`"
      :loading="deleting"
      @close="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
