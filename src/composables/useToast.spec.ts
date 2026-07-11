import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useToast } from "./useToast";

// `useToast` backs onto a single module-level `toasts` array shared by every
// caller (that's how the real ToastContainer sees pushes from anywhere in the
// app) - so tests must clear it themselves or state leaks between tests.
beforeEach(() => {
  vi.useFakeTimers();
  useToast().toasts.splice(0);
});
afterEach(() => vi.useRealTimers());

describe("useToast", () => {
  it("push adds a toast with the given message and variant", () => {
    const toast = useToast();

    toast.success("Item created");

    expect(toast.toasts).toHaveLength(1);
    expect(toast.toasts[0]).toMatchObject({ message: "Item created", variant: "success" });
  });

  it("auto-dismisses a toast after its duration elapses", () => {
    const toast = useToast();

    toast.error("Something failed");
    expect(toast.toasts).toHaveLength(1);

    vi.advanceTimersByTime(4000);

    expect(toast.toasts).toHaveLength(0);
  });

  it("dismiss removes only the targeted toast, leaving others intact", () => {
    const toast = useToast();

    toast.info("First");
    toast.info("Second");
    const [first, second] = toast.toasts;

    toast.dismiss(first.id);

    expect(toast.toasts).toHaveLength(1);
    expect(toast.toasts[0].id).toBe(second.id);
  });
});
