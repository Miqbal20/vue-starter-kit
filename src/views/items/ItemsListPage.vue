<script setup lang="ts">
import { onMounted, ref } from "vue";

import BaseButton from "@/components/ui/BaseButton.vue";
import ConfirmDialog from "@/components/ui/ConfirmDialog.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import Pagination from "@/components/ui/Pagination.vue";
import ResourceFormModal from "@/components/ui/ResourceFormModal.vue";
import Spinner from "@/components/ui/Spinner.vue";
import { getErrorMessage } from "@/composables/useApiError";
import { useToast } from "@/composables/useToast";
import { ItemService } from "@/services/item.service";
import type { Item } from "@/types/api";

const items = ref<Item[]>([]);
const page = ref(1);
const pageSize = ref(10);
const total = ref(0);
const loading = ref(true);
const toast = useToast();

const formOpen = ref(false);
const editingItem = ref<Item | null>(null);
const saving = ref(false);

const deleteTarget = ref<Item | null>(null);
const deleting = ref(false);

async function loadItems() {
  loading.value = true;
  try {
    const result = await ItemService.list({ page: page.value, pageSize: pageSize.value });
    total.value = result.meta.pagination.total;
    // Deleting the last row of the last page leaves `page` out of range.
    const lastPage = Math.max(1, Math.ceil(total.value / pageSize.value));
    if (page.value > lastPage) {
      page.value = lastPage;
      return await loadItems();
    }
    items.value = result.data;
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    loading.value = false;
  }
}

function handlePageChange(nextPage: number) {
  page.value = nextPage;
  loadItems();
}

function openCreateForm() {
  editingItem.value = null;
  formOpen.value = true;
}

function openEditForm(item: Item) {
  editingItem.value = item;
  formOpen.value = true;
}

async function handleFormSubmit(payload: { name: string; description: string }) {
  saving.value = true;
  try {
    if (editingItem.value) {
      // Send "" as is: the API keeps the old value for omitted fields.
      await ItemService.update(editingItem.value.id, payload);
      toast.success("Item updated");
    } else {
      await ItemService.create({ name: payload.name, description: payload.description || undefined });
      toast.success("Item created");
    }
    formOpen.value = false;
    await loadItems();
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
    await ItemService.remove(deleteTarget.value.id);
    toast.success("Item deleted");
    deleteTarget.value = null;
    await loadItems();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    deleting.value = false;
  }
}

onMounted(loadItems);
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-xl font-semibold text-slate-800">Items</h1>
      <BaseButton @click="openCreateForm">New item</BaseButton>
    </div>

    <Spinner v-if="loading" label="Loading items" />

    <EmptyState
      v-else-if="items.length === 0"
      title="No items yet"
      description="Create your first item to get started."
    >
      <template #action>
        <BaseButton @click="openCreateForm">New item</BaseButton>
      </template>
    </EmptyState>

    <div v-else class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" class="px-4 py-3">Name</th>
            <th scope="col" class="px-4 py-3">Description</th>
            <th scope="col" class="px-4 py-3">Updated</th>
            <th scope="col" class="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="item in items" :key="item.id">
            <td class="px-4 py-3 font-medium text-slate-800">{{ item.name }}</td>
            <td class="px-4 py-3 text-slate-500">{{ item.description || "—" }}</td>
            <td class="px-4 py-3 text-slate-500">{{ new Date(item.updatedAt).toLocaleDateString() }}</td>
            <td class="px-4 py-3 text-right">
              <div class="flex justify-end gap-2">
                <BaseButton size="sm" variant="secondary" @click="openEditForm(item)">Edit</BaseButton>
                <BaseButton size="sm" variant="danger" @click="deleteTarget = item">Delete</BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <Pagination :page="page" :page-size="pageSize" :total="total" @update:page="handlePageChange" />
    </div>

    <ResourceFormModal
      :open="formOpen"
      :title="editingItem ? 'Edit item' : 'New item'"
      name-placeholder="Item name"
      :name-max-length="255"
      :initial-name="editingItem?.name"
      :initial-description="editingItem?.description ?? ''"
      :saving="saving"
      @close="formOpen = false"
      @submit="handleFormSubmit"
    />

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Delete item"
      :message="`Are you sure you want to delete '${deleteTarget?.name}'? This cannot be undone.`"
      :loading="deleting"
      @close="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
