<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import BaseButton from "@/components/ui/BaseButton.vue";
import BaseInput from "@/components/ui/BaseInput.vue";
import { getErrorMessage } from "@/composables/useApiError";
import { loginSchema } from "@/schemas/auth.schema";
import { useAuthStore } from "@/stores/auth.store";

const error = ref("");
const loading = ref(false);

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const form = useForm({
  defaultValues: { email: "", password: "" },
  validators: { onChange: loginSchema },
  onSubmit: async ({ value }) => {
    error.value = "";
    loading.value = true;
    try {
      await auth.login(value);
      const redirect = typeof route.query.redirect === "string" ? route.query.redirect : "/";
      router.push(redirect);
    } catch (err) {
      error.value = getErrorMessage(err);
    } finally {
      loading.value = false;
    }
  },
});
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-slate-50 px-4">
    <div class="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 class="mb-1 text-xl font-semibold text-slate-800">Sign in</h1>
      <p class="mb-6 text-sm text-slate-500">Log in with your account to continue.</p>

      <form class="space-y-4" novalidate @submit.prevent="form.handleSubmit()">
        <form.Field v-slot="{ field }" name="email">
          <BaseInput
            :model-value="field.state.value"
            type="email"
            label="Email"
            autocomplete="email"
            placeholder="admin@example.com"
            required
            :error="field.state.meta.isTouched ? field.state.meta.errors[0]?.message : undefined"
            @update:model-value="field.handleChange"
          />
        </form.Field>
        <form.Field v-slot="{ field }" name="password">
          <BaseInput
            :model-value="field.state.value"
            type="password"
            label="Password"
            autocomplete="current-password"
            required
            :error="field.state.meta.isTouched ? field.state.meta.errors[0]?.message : undefined"
            @update:model-value="field.handleChange"
          />
        </form.Field>

        <p v-if="error" role="alert" class="text-sm text-red-600">{{ error }}</p>

        <BaseButton type="submit" class="w-full" :loading="loading">Sign in</BaseButton>
      </form>
    </div>
  </main>
</template>
