import { describe, expect, it } from "vitest";

import { isTypingTarget } from "../utils/dom";

describe("isTypingTarget", () => {
  it("retorna true para inputs de escritura", () => {
    const input = document.createElement("input");
    const textarea = document.createElement("textarea");
    const select = document.createElement("select");

    expect(isTypingTarget(input)).toBe(true);
    expect(isTypingTarget(textarea)).toBe(true);
    expect(isTypingTarget(select)).toBe(true);
  });

  it("retorna true para contenteditable", () => {
    const div = document.createElement("div");
    div.contentEditable = "true";

    expect(isTypingTarget(div)).toBe(true);
  });

  it("retorna false para target no editable", () => {
    const button = document.createElement("button");

    expect(isTypingTarget(button)).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});
