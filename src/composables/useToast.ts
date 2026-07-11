import { reactive } from "vue";

export type ToastVariant = "success" | "error" | "info";

export interface Toast {
  id: number;
  message: string;
  variant: ToastVariant;
}

const toasts = reactive<Toast[]>([]);
let nextId = 1;

function push(message: string, variant: ToastVariant = "info", duration = 4000) {
  const id = nextId++;
  toasts.push({ id, message, variant });
  setTimeout(() => dismiss(id), duration);
}

function dismiss(id: number) {
  const index = toasts.findIndex((toast) => toast.id === id);
  if (index !== -1) toasts.splice(index, 1);
}

export function useToast() {
  return {
    toasts,
    success: (message: string) => push(message, "success"),
    error: (message: string) => push(message, "error"),
    info: (message: string) => push(message, "info"),
    dismiss,
  };
}
