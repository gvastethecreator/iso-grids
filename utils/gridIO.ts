import type { GridStateParseFailure, GridStateParseResult } from "./gridState";
import type { GridParams } from "../types";

export type ExportFormat = "svg" | "png";

const SVG_FILE_NAME = "isometric-grid.svg";
const PNG_FILE_NAME = "isometric-grid.png";
const JSON_FILE_NAME = "isometric-grid-state.json";
const FALLBACK_PAPER = "#111111";
const FALLBACK_INK = "#bbbbbb";

function readThemeColors() {
  const style = getComputedStyle(document.documentElement);
  return {
    paper: style.getPropertyValue("--paper").trim() || FALLBACK_PAPER,
    ink: style.getPropertyValue("--ink").trim() || FALLBACK_INK,
  };
}

function triggerDownload(href: string, fileName: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
}

function scheduleObjectUrlRevoke(url: string) {
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

/**
 * Serializes the rendered grid as a standalone SVG: preview and selection overlays are removed
 * and the theme variables are baked in so the file does not depend on page CSS.
 */
export function serializeGridSvg(svg: SVGSVGElement, container: HTMLElement): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  for (const selector of ["#preview-group", "#selection-highlight-group"]) {
    clone.querySelector(selector)?.remove();
  }

  clone.setAttribute("width", container.clientWidth.toString());
  clone.setAttribute("height", container.clientHeight.toString());

  const { paper, ink } = readThemeColors();
  clone.style.backgroundColor = paper;

  let source = new XMLSerializer().serializeToString(clone);
  source = source.replaceAll("var(--paper)", paper).replaceAll("var(--ink)", ink);

  if (!/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(source)) {
    source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  return `<?xml version="1.0" standalone="no"?>\r\n${source}`;
}

export function exportGridImage(
  svg: SVGSVGElement | null,
  container: HTMLElement | null,
  format: ExportFormat,
) {
  if (!svg || !container) {
    return;
  }

  const blob = new Blob([serializeGridSvg(svg, container)], {
    type: "image/svg+xml;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);

  if (format === "svg") {
    triggerDownload(url, SVG_FILE_NAME);
    scheduleObjectUrlRevoke(url);
    return;
  }

  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    const context = canvas.getContext("2d");
    if (context) {
      context.fillStyle = readThemeColors().paper;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      triggerDownload(canvas.toDataURL("image/png"), PNG_FILE_NAME);
    }

    URL.revokeObjectURL(url);
  };
  image.src = url;
}

export function saveGridJson(params: GridParams) {
  const blob = new Blob([JSON.stringify(params, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, JSON_FILE_NAME);
  scheduleObjectUrlRevoke(url);
}

/** Reads a JSON file and hands it to `replaceFromJson`; returns the parse result. */
export async function importGridJsonFile(
  file: File,
  replaceFromJson: (jsonText: string) => GridStateParseResult,
): Promise<GridStateParseResult> {
  const text = await file.text();
  return replaceFromJson(text);
}

export function formatImportError(result: GridStateParseFailure) {
  return [result.message, ...result.issues].join("\n");
}
