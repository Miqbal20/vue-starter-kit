import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import BaseInput from "./BaseInput.vue";

describe("BaseInput", () => {
  it("emits update:modelValue with the typed value", async () => {
    const wrapper = mount(BaseInput, { props: { modelValue: "" } });

    await wrapper.find("input").setValue("hello@example.com");

    expect(wrapper.emitted("update:modelValue")).toEqual([["hello@example.com"]]);
  });

  it("associates the label with the input via matching for/id", () => {
    const wrapper = mount(BaseInput, { props: { modelValue: "", label: "Email" } });

    const input = wrapper.find("input");
    const label = wrapper.find("label");
    expect(label.attributes("for")).toBe(input.attributes("id"));
  });

  it("marks the input aria-invalid and renders the message when an error is passed", () => {
    const wrapper = mount(BaseInput, { props: { modelValue: "", error: "Email is required" } });

    const input = wrapper.find("input");
    expect(input.attributes("aria-invalid")).toBe("true");
    expect(wrapper.text()).toContain("Email is required");
  });

  it("does not mark aria-invalid when there is no error", () => {
    const wrapper = mount(BaseInput, { props: { modelValue: "" } });

    expect(wrapper.find("input").attributes("aria-invalid")).toBe("false");
  });
});
