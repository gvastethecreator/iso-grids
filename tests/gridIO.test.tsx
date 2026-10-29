// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import Notice from "../components/Notice";
import { formatImportError, importGridJsonFile, serializeGridSvg } from "../utils/gridIO";
import { DEFAULT_GRID_PARAMS, parseGridStateJson } from "../utils/gridState";

const SVG_NS = "http://www.w3.org/2000/svg";

function buildSvg() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.innerHTML = `
    <g id="preview-group"></g>
    <g id="selection-highlight-group"></g>
    <path id="cell" stroke="var(--ink)" fill="var(--paper)"></path>`;
  return svg;
}

describe("serializeGridSvg", () => {
  it("quita los overlays y fija los colores del tema", () => {
    document.documentElement.style.setProperty("--paper", "#222222");
    document.documentElement.style.setProperty("--ink", "#dddddd");

    const output = serializeGridSvg(buildSvg(), document.createElement("div"));

    expect(output.startsWith('<?xml version="1.0" standalone="no"?>\r\n<svg')).toBe(true);
    expect(output).toContain(`xmlns="${SVG_NS}"`);
    expect(output).not.toContain("preview-group");
    expect(output).not.toContain("selection-highlight-group");
    expect(output).not.toContain("var(--");
    expect(output).toContain('stroke="#dddddd"');
    expect(output).toContain('fill="#222222"');
  });
});

describe("importGridJsonFile", () => {
  it("lee el archivo y devuelve el resultado del reemplazo", async () => {
    const file = new File([JSON.stringify({ ...DEFAULT_GRID_PARAMS, width: 9 })], "grid.json", {
      type: "application/json",
    });
    const replace = vi.fn(parseGridStateJson);

    const result = await importGridJsonFile(file, replace);

    expect(replace).toHaveBeenCalledOnce();
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.width).toBe(9);
    }
  });

  it("devuelve el fallo con mensaje e incidencias legibles", async () => {
    const result = await importGridJsonFile(new File(["{ roto"], "grid.json"), parseGridStateJson);

    expect(result.success).toBe(false);
    if (!result.success) {
      const text = formatImportError(result);
      expect(text).toContain(result.message);
      expect(text).toContain(result.issues[0]);
    }
  });
});

describe("Notice", () => {
  it("se anuncia como alerta y se puede descartar", () => {
    const onDismiss = vi.fn();
    render(<Notice message={"Error de importación\nwidth: inválido"} onDismiss={onDismiss} />);

    expect(screen.getByRole("alert").textContent).toContain("width: inválido");

    fireEvent.click(screen.getByRole("button", { name: /dismiss message/i }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
