import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";

import BaseModal from "./BaseModal.vue";

// BaseModal teleports to <body>, so its content lives outside the mounted
// wrapper's own DOM subtree - query document.body directly instead of
// wrapper.find(), and clean up teleported nodes between tests.
function getDialog() {
  return document.body.querySelector('[role="dialog"]');
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("BaseModal", () => {
  it("renders nothing in the DOM when closed", () => {
    mount(BaseModal, { props: { open: false, title: "Confirm" }, attachTo: document.body });

    expect(getDialog()).toBeNull();
  });

  it("renders the title and slot content when open", () => {
    mount(BaseModal, {
      props: { open: true, title: "Confirm" },
      slots: { default: "<p>Are you sure?</p>" },
      attachTo: document.body,
    });

    expect(getDialog()?.textContent).toContain("Confirm");
    expect(getDialog()?.textContent).toContain("Are you sure?");
  });

  it("emits close when the Escape key is pressed while open", async () => {
    const wrapper = mount(BaseModal, { props: { open: true, title: "Confirm" }, attachTo: document.body });

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await wrapper.vm.$nextTick();

    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it("does not emit close on Escape when already closed", async () => {
    const wrapper = mount(BaseModal, { props: { open: false, title: "Confirm" }, attachTo: document.body });

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await wrapper.vm.$nextTick();

    expect(wrapper.emitted("close")).toBeUndefined();
  });

  it("emits close when the backdrop is clicked", async () => {
    const wrapper = mount(BaseModal, { props: { open: true, title: "Confirm" }, attachTo: document.body });

    const backdrop = document.body.querySelector(".absolute.inset-0") as HTMLElement;
    backdrop.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await wrapper.vm.$nextTick();

    expect(wrapper.emitted("close")).toHaveLength(1);
  });
});
