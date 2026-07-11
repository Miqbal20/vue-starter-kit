import { createRouter, createWebHistory } from "vue-router";

import { useAuthStore } from "@/stores/auth.store";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/login",
      name: "login",
      component: () => import("@/views/LoginPage.vue"),
      meta: { public: true },
    },
    {
      path: "/",
      component: () => import("@/components/layout/AppShell.vue"),
      meta: { requiresAuth: true },
      children: [
        {
          path: "",
          redirect: { name: "dashboard" },
        },
        {
          path: "dashboard",
          name: "dashboard",
          component: () => import("@/views/DashboardPage.vue"),
        },
        {
          path: "items",
          name: "items",
          component: () => import("@/views/items/ItemsListPage.vue"),
        },
        {
          path: "roles",
          name: "roles",
          component: () => import("@/views/roles/RolesListPage.vue"),
        },
        {
          path: "roles/:id",
          name: "role-detail",
          component: () => import("@/views/roles/RoleDetailPage.vue"),
          props: (route) => ({ id: Number(route.params.id) }),
        },
        {
          path: "permissions",
          name: "permissions",
          component: () => import("@/views/permissions/PermissionsListPage.vue"),
        },
      ],
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("@/views/NotFoundPage.vue"),
      meta: { public: true },
    },
  ],
});

router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: "login", query: { redirect: to.fullPath } };
  }

  if (to.name === "login" && auth.isAuthenticated) {
    return { name: "dashboard" };
  }

  return true;
});

export default router;
