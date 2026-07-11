<script setup lang="ts">
import { RouterLink } from "vue-router";
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-4 text-center">
    <h1 class="text-4xl font-semibold text-brand-700">404</h1>
    <p class="text-slate-600">This page doesn't exist.</p>
    <RouterLink to="/" class="text-sm font-medium text-brand-700 hover:underline">Go back home</RouterLink>
  </main>
</template>
