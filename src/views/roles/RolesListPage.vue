<script setup lang="ts">
import { onMounted, ref } from "vue";

import BaseButton from "@/components/ui/BaseButton.vue";
import ConfirmDialog from "@/components/ui/ConfirmDialog.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import ResourceFormModal from "@/components/ui/ResourceFormModal.vue";
import Spinner from "@/components/ui/Spinner.vue";
import { getErrorMessage } from "@/composables/useApiError";
import { useToast } from "@/composables/useToast";
import { RoleService } from "@/services/role.service";
import type { Role } from "@/types/api";

const roles = ref<Role[]>([]);
const loading = ref(true);
const toast = useToast();

const formOpen = ref(false);
const editingRole = ref<Role | null>(null);
const saving = ref(false);

const deleteTarget = ref<Role | null>(null);
const deleting = ref(false);

async function loadRoles() {
  loading.value = true;
  try {
    roles.value = await RoleService.list();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    loading.value = false;
  }
}

function openCreateForm() {
  editingRole.value = null;
  formOpen.value = true;
}

function openEditForm(role: Role) {
  editingRole.value = role;
  formOpen.value = true;
}

async function handleFormSubmit(payload: { name: string; description: string }) {
  saving.value = true;
  try {
    if (editingRole.value) {
      // Send "" as is: the API keeps the old value for omitted fields.
      await RoleService.update(editingRole.value.id, payload);
      toast.success("Role updated");
    } else {
      await RoleService.create({ name: payload.name, description: payload.description || undefined });
      toast.success("Role created");
    }
    formOpen.value = false;
    await loadRoles();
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
    await RoleService.remove(deleteTarget.value.id);
    toast.success("Role deleted");
    deleteTarget.value = null;
    await loadRoles();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    deleting.value = false;
  }
}

onMounted(loadRoles);
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-xl font-semibold text-slate-800">Roles</h1>
      <BaseButton @click="openCreateForm">New role</BaseButton>
    </div>

    <Spinner v-if="loading" label="Loading roles" />

    <EmptyState
      v-else-if="roles.length === 0"
      title="No roles yet"
      description="Create a role to assign permissions to users."
    >
      <template #action>
        <BaseButton @click="openCreateForm">New role</BaseButton>
      </template>
    </EmptyState>

    <ul v-else class="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <li
        v-for="role in roles"
        :key="role.id"
        class="flex items-center justify-between px-4 py-3 text-sm hover:bg-slate-50"
      >
        <router-link :to="{ name: 'role-detail', params: { id: role.id } }" class="flex-1">
          <p class="font-medium text-slate-800">{{ role.name }}</p>
          <p class="text-slate-500">{{ role.description || "No description" }}</p>
        </router-link>
        <div class="flex gap-2">
          <BaseButton size="sm" variant="secondary" @click="openEditForm(role)">Edit</BaseButton>
          <BaseButton size="sm" variant="danger" @click="deleteTarget = role">Delete</BaseButton>
        </div>
      </li>
    </ul>

    <ResourceFormModal
      :open="formOpen"
      :title="editingRole ? 'Edit role' : 'New role'"
      name-placeholder="editor"
      :initial-name="editingRole?.name"
      :initial-description="editingRole?.description ?? ''"
      :saving="saving"
      @close="formOpen = false"
      @submit="handleFormSubmit"
    />

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Delete role"
      :message="`Are you sure you want to delete '${deleteTarget?.name}'? This cannot be undone.`"
      :loading="deleting"
      @close="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
