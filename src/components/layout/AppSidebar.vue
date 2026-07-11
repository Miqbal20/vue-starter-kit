<script setup lang="ts">
const navItems = [
  { name: "dashboard", label: "Dashboard" },
  { name: "items", label: "Items" },
  { name: "roles", label: "Roles" },
  { name: "permissions", label: "Permissions" },
];
</script>

<template>
  <aside class="flex w-64 shrink-0 flex-col bg-brand-900 text-brand-100">
    <div class="px-6 py-5 text-lg font-semibold text-white">Vue Boilerplate</div>
    <nav class="flex-1 space-y-1 px-3">
      <router-link
        v-for="item in navItems"
        :key="item.name"
        :to="{ name: item.name }"
        class="block rounded-lg px-3 py-2 text-sm font-medium text-brand-100/80 transition-colors hover:bg-brand-800 hover:text-white"
        active-class="bg-brand-700 text-white"
      >
        {{ item.label }}
      </router-link>
    </nav>
  </aside>
</template>
