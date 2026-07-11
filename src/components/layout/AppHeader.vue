<script setup lang="ts">
import { useRouter } from "vue-router";

import BaseButton from "@/components/ui/BaseButton.vue";
import { useAuthStore } from "@/stores/auth.store";

const auth = useAuthStore();
const router = useRouter();

function handleLogout() {
  auth.logout();
  router.push({ name: "login" });
}
</script>

<template>
  <header class="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
    <div />
    <div class="flex items-center gap-4">
      <span class="text-sm text-slate-600">{{ auth.user?.name }}</span>
      <BaseButton variant="ghost" size="sm" @click="handleLogout">Log out</BaseButton>
    </div>
  </header>
</template>
