import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import Pagination from "./Pagination.vue";

describe("Pagination", () => {
  it("disables Previous on the first page and enables Next when more pages remain", () => {
    const wrapper = mount(Pagination, { props: { page: 1, pageSize: 10, total: 25 } });

    const [previous, next] = wrapper.findAll("button");
    expect(previous.attributes("disabled")).toBeDefined();
    expect(next.attributes("disabled")).toBeUndefined();
    expect(wrapper.text()).toContain("Page 1 of 3");
  });

  it("disables Next on the last page and enables Previous", () => {
    const wrapper = mount(Pagination, { props: { page: 3, pageSize: 10, total: 25 } });

    const [previous, next] = wrapper.findAll("button");
    expect(previous.attributes("disabled")).toBeUndefined();
    expect(next.attributes("disabled")).toBeDefined();
  });

  it("treats a single, exact-multiple page count correctly (no dangling empty page)", () => {
    const wrapper = mount(Pagination, { props: { page: 1, pageSize: 10, total: 10 } });

    expect(wrapper.text()).toContain("Page 1 of 1");
    const [, next] = wrapper.findAll("button");
    expect(next.attributes("disabled")).toBeDefined();
  });

  it("emits update:page with the next page number when Next is clicked", async () => {
    const wrapper = mount(Pagination, { props: { page: 2, pageSize: 10, total: 50 } });

    const [, next] = wrapper.findAll("button");
    await next.trigger("click");

    expect(wrapper.emitted("update:page")).toEqual([[3]]);
  });

  it("emits update:page with the previous page number when Previous is clicked", async () => {
    const wrapper = mount(Pagination, { props: { page: 2, pageSize: 10, total: 50 } });

    const [previous] = wrapper.findAll("button");
    await previous.trigger("click");

    expect(wrapper.emitted("update:page")).toEqual([[1]]);
  });
});
