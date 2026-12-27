<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";

import BaseBadge from "@/components/ui/BaseBadge.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import BaseCard from "@/components/ui/BaseCard.vue";
import BaseInput from "@/components/ui/BaseInput.vue";
import Spinner from "@/components/ui/Spinner.vue";
import { getErrorMessage } from "@/composables/useApiError";
import { useToast } from "@/composables/useToast";
import { PermissionService } from "@/services/permission.service";
import { RoleService } from "@/services/role.service";
import type { Permission, RoleWithPermissions } from "@/types/api";

const props = defineProps<{ id: number }>();

const router = useRouter();
const toast = useToast();

const role = ref<RoleWithPermissions | null>(null);
const allPermissions = ref<Permission[]>([]);
const loading = ref(true);
const busyPermissionId = ref<number | null>(null);

const userId = ref("");
const userActionLoading = ref(false);

const assignedIds = computed(() => new Set(role.value?.permissions.map((p) => p.id) ?? []));
const availablePermissions = computed(() => allPermissions.value.filter((p) => !assignedIds.value.has(p.id)));

async function load() {
  loading.value = true;
  try {
    const [roleData, permissionsData] = await Promise.all([RoleService.getById(props.id), PermissionService.list()]);
    role.value = roleData;
    allPermissions.value = permissionsData;
  } catch (err) {
    toast.error(getErrorMessage(err));
    router.push({ name: "roles" });
  } finally {
    loading.value = false;
  }
}

async function togglePermission(
  action: (roleId: number, permissionId: number) => Promise<void>,
  permissionId: number,
  successMessage: string,
) {
  if (!role.value) return;
  busyPermissionId.value = permissionId;
  try {
    await action(role.value.id, permissionId);
    toast.success(successMessage);
    await load();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    busyPermissionId.value = null;
  }
}

function assignPermission(permissionId: number) {
  return togglePermission(RoleService.assignPermission, permissionId, "Permission assigned");
}

function revokePermission(permissionId: number) {
  return togglePermission(RoleService.revokePermission, permissionId, "Permission revoked");
}

async function toggleUserRole(action: (roleId: number, userId: number) => Promise<void>, successMessage: string) {
  if (!role.value || !userId.value) return;
  userActionLoading.value = true;
  try {
    await action(role.value.id, Number(userId.value));
    toast.success(successMessage);
    userId.value = "";
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    userActionLoading.value = false;
  }
}

function assignToUser() {
  return toggleUserRole(RoleService.assignToUser, `Role assigned to user #${userId.value}`);
}

function revokeFromUser() {
  return toggleUserRole(RoleService.revokeFromUser, `Role revoked from user #${userId.value}`);
}

onMounted(load);
</script>

<template>
  <div>
    <router-link :to="{ name: 'roles' }" class="mb-4 inline-block text-sm text-brand-700 hover:underline">
      &larr; Back to roles
    </router-link>

    <Spinner v-if="loading" label="Loading role" />

    <template v-else-if="role">
      <h1 class="mb-1 text-xl font-semibold text-slate-800">{{ role.name }}</h1>
      <p class="mb-6 text-sm text-slate-500">{{ role.description || "No description" }}</p>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <BaseCard>
          <h2 class="mb-3 text-sm font-semibold text-slate-700">Assigned permissions</h2>
          <ul v-if="role.permissions.length" class="space-y-2">
            <li v-for="permission in role.permissions" :key="permission.id" class="flex items-center justify-between">
              <BaseBadge variant="brand">{{ permission.name }}</BaseBadge>
              <BaseButton
                size="sm"
                variant="danger"
                :loading="busyPermissionId === permission.id"
                @click="revokePermission(permission.id)"
              >
                Revoke
              </BaseButton>
            </li>
          </ul>
          <p v-else class="text-sm text-slate-500">No permissions assigned yet.</p>
        </BaseCard>

        <BaseCard>
          <h2 class="mb-3 text-sm font-semibold text-slate-700">Available permissions</h2>
          <ul v-if="availablePermissions.length" class="space-y-2">
            <li
              v-for="permission in availablePermissions"
              :key="permission.id"
              class="flex items-center justify-between"
            >
              <BaseBadge>{{ permission.name }}</BaseBadge>
              <BaseButton
                size="sm"
                variant="secondary"
                :loading="busyPermissionId === permission.id"
                @click="assignPermission(permission.id)"
              >
                Assign
              </BaseButton>
            </li>
          </ul>
          <p v-else class="text-sm text-slate-500">All permissions are already assigned.</p>
        </BaseCard>
      </div>

      <BaseCard class="mt-6">
        <h2 class="mb-1 text-sm font-semibold text-slate-700">Assign role to a user</h2>
        <p class="mb-3 text-sm text-slate-500">
          The API manages user-role links by user id (there is no user-listing endpoint in this boilerplate).
        </p>
        <div class="flex items-end gap-3">
          <div class="w-40">
            <BaseInput v-model="userId" type="number" label="User ID" placeholder="1" />
          </div>
          <BaseButton variant="secondary" :loading="userActionLoading" @click="assignToUser">Assign</BaseButton>
          <BaseButton variant="danger" :loading="userActionLoading" @click="revokeFromUser">Revoke</BaseButton>
        </div>
      </BaseCard>
    </template>
  </div>
</template>
