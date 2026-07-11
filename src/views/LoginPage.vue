<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import BaseButton from "@/components/ui/BaseButton.vue";
import BaseInput from "@/components/ui/BaseInput.vue";
import { getErrorMessage } from "@/composables/useApiError";
import { useAuthStore } from "@/stores/auth.store";

const email = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

async function handleSubmit() {
  error.value = "";
  loading.value = true;
  try {
    await auth.login({ email: email.value, password: password.value });
    const redirect = typeof route.query.redirect === "string" ? route.query.redirect : "/";
    router.push(redirect);
  } catch (err) {
    error.value = getErrorMessage(err);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-slate-50 px-4">
    <div class="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 class="mb-1 text-xl font-semibold text-slate-800">Sign in</h1>
      <p class="mb-6 text-sm text-slate-500">Log in with your account to continue.</p>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <BaseInput
          v-model="email"
          type="email"
          label="Email"
          autocomplete="email"
          placeholder="admin@example.com"
          required
        />
        <BaseInput
          v-model="password"
          type="password"
          label="Password"
          autocomplete="current-password"
          required
        />

        <p v-if="error" role="alert" class="text-sm text-red-600">{{ error }}</p>

        <BaseButton type="submit" class="w-full" :loading="loading">Sign in</BaseButton>
      </form>
    </div>
  </main>
</template>
