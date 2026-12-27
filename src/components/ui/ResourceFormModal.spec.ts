import { DOMWrapper, flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";

import ResourceFormModal from "./ResourceFormModal.vue";

// The form is teleported to <body>, outside the wrapper's subtree.
const body = () => new DOMWrapper(document.body);

async function openModal(initialName = "") {
  const wrapper = mount(ResourceFormModal, {
    props: { open: false, title: "Edit", namePlaceholder: "Name", initialName },
    attachTo: document.body,
  });
  await wrapper.setProps({ open: true });
  return wrapper;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("ResourceFormModal", () => {
  it("blocks submission and explains why when the name is empty", async () => {
    const wrapper = await openModal();

    await body().find("form").trigger("submit");
    await flushPromises();

    expect(document.body.textContent).toContain("Name is required");
    expect(wrapper.emitted("submit")).toBeUndefined();
  });

  it("prefills the initial values and submits them", async () => {
    const wrapper = await openModal("Editor");

    await body().find("form").trigger("submit");
    await flushPromises();

    expect(wrapper.emitted("submit")).toEqual([[{ name: "Editor", description: "" }]]);
  });
});
