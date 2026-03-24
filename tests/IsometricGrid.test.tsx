// @vitest-environment jsdom

import { fireEvent, render, waitFor } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import IsometricGrid from "../components/IsometricGrid";
import { DEFAULT_GRID_PARAMS } from "../utils/gridState";
import type { GridParams, ViewState } from "../types";

vi.mock("gsap", () => {
    const applyVars = (target: unknown, vars: Record<string, unknown>) => {
        if (!(target instanceof Element)) {
            return;
        }

        const attr = vars.attr as Record<string, unknown> | undefined;
        if (attr) {
            for (const [key, value] of Object.entries(attr)) {
                target.setAttribute(key, String(value));
            }
        }

        if ("backgroundColor" in vars && target instanceof SVGElement) {
            target.style.backgroundColor = String(vars.backgroundColor);
        }
    };

    return {
        gsap: {
            set: vi.fn((target: unknown, vars: Record<string, unknown>) => applyVars(target, vars)),
            to: vi.fn((target: unknown, vars: Record<string, unknown>) => applyVars(target, vars)),
        },
    };
});

beforeAll(() => {
    const matrix = {
        multiply: () => matrix,
        inverse: () => matrix,
    };

    Object.defineProperty(globalThis, "ResizeObserver", {
        configurable: true,
        writable: true,
        value: class {
            private readonly callback: ResizeObserverCallback;

            constructor(callback: ResizeObserverCallback) {
                this.callback = callback;
            }

            observe(target: Element) {
                this.callback(
                    [
                        {
                            target,
                            contentRect: {
                                width: 400,
                                height: 400,
                            },
                        } as ResizeObserverEntry,
                    ],
                    this as unknown as ResizeObserver,
                );
            }

            disconnect() { }
            unobserve() { }
        },
    });

    Object.defineProperty(globalThis, "requestAnimationFrame", {
        configurable: true,
        writable: true,
        value: (callback: FrameRequestCallback) => {
            callback(0);
            return 1;
        },
    });

    Object.defineProperty(globalThis, "cancelAnimationFrame", {
        configurable: true,
        writable: true,
        value: vi.fn(),
    });

    Object.defineProperty(SVGElement.prototype, "getScreenCTM", {
        configurable: true,
        value: () => matrix,
    });

    Object.defineProperty(SVGSVGElement.prototype, "createSVGPoint", {
        configurable: true,
        value: () => ({
            x: 0,
            y: 0,
            matrixTransform() {
                return { x: this.x, y: this.y };
            },
        }),
    });
});

beforeEach(() => {
    vi.clearAllMocks();
});

function createProps(
    overrides: Partial<GridParams> & Partial<React.ComponentProps<typeof IsometricGrid>> = {},
) {
    const viewStateRef = { current: { offset: { x: 0, y: 0 }, zoom: 1 } as ViewState };

    return {
        ...DEFAULT_GRID_PARAMS,
        width: 4,
        depth: 4,
        padding: 0,
        labels: [],
        coloredCells: [],
        activeTool: "select" as const,
        paintColor: "#4ade80",
        onParamsChange: vi.fn(),
        onCommitParamsChange: vi.fn(),
        onInteractionStart: vi.fn(),
        onGridInteraction: vi.fn(),
        onCellDoubleClick: vi.fn(),
        onLabelUpdate: vi.fn(),
        onLabelDoubleClick: vi.fn(),
        onLabelSelect: vi.fn(),
        onViewChange: vi.fn(),
        viewStateRefExternal: viewStateRef,
        ...overrides,
    };
}

describe("IsometricGrid", () => {
    it("dispara paint click y drag entre celdas distintas", async () => {
        const props = createProps({ activeTool: "paint" });
        const { container } = render(<IsometricGrid {...props} />);

        const gridCanvas = container.querySelector('div[aria-label="Isometric grid canvas"]');
        expect(gridCanvas).not.toBeNull();
        if (!gridCanvas) {
            throw new Error("No se encontró el canvas del grid");
        }

        fireEvent.mouseDown(gridCanvas, { clientX: 0, clientY: 50 });
        fireEvent.mouseMove(gridCanvas, { clientX: 50, clientY: 75 });

        await waitFor(() => {
            expect(props.onGridInteraction).toHaveBeenCalledWith(1, 1, "click");
            expect(props.onGridInteraction).toHaveBeenCalledWith(2, 1, "drag");
        });
    });

    it("notifica cambios de vista al hacer zoom con la rueda", async () => {
        const props = createProps();
        const { container } = render(<IsometricGrid {...props} />);

        const gridCanvas = container.querySelector('div[aria-label="Isometric grid canvas"]');
        expect(gridCanvas).not.toBeNull();
        if (!gridCanvas) {
            throw new Error("No se encontró el canvas del grid");
        }

        Object.defineProperty(gridCanvas, "getBoundingClientRect", {
            configurable: true,
            value: () => ({
                left: 0,
                top: 0,
                right: 400,
                bottom: 400,
                width: 400,
                height: 400,
                x: 0,
                y: 0,
                toJSON: () => ({}),
            }),
        });

        fireEvent.wheel(gridCanvas, { clientX: 200, clientY: 200, deltaY: -100 });

        await waitFor(() => {
            expect(props.onViewChange).toHaveBeenCalled();
        });

        const lastView = (props.onViewChange as ReturnType<typeof vi.fn>).mock.calls.at(
            -1,
        )?.[0] as ViewState;
        expect(lastView.zoom).toBeGreaterThan(1);
    });

    it("confirma el drag de una celda al soltar el mouse", async () => {
        const props = createProps({
            coloredCells: [{ id: "cell-1", x: 0, y: 0, color: "#4ade80" }],
        });
        const { container } = render(<IsometricGrid {...props} />);

        const cell = container.querySelector('path[data-id="cell-1"]');
        expect(cell).not.toBeNull();
        if (!cell) {
            throw new Error("No se encontró la celda coloreada");
        }

        fireEvent.mouseDown(cell, { clientX: 0, clientY: 0 });
        fireEvent.mouseMove(window, { clientX: 50, clientY: 75 });
        fireEvent.mouseUp(window);

        await waitFor(() => {
            expect(props.onCommitParamsChange).toHaveBeenCalledWith({
                coloredCells: [{ id: "cell-1", x: 2, y: 1, color: "#4ade80" }],
            });
        });
    });
});
