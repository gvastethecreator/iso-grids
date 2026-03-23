import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useDebouncedCallback } from "../hooks/useDebouncedCallback";

describe("useDebouncedCallback", () => {
  it("ejecuta solo la última invocación después del delay", () => {
    vi.useFakeTimers();
    const spy = vi.fn();

    const { result } = renderHook(() => useDebouncedCallback(spy, 100));

    act(() => {
      result.current("a");
      result.current("b");
      result.current("c");
      vi.advanceTimersByTime(99);
    });

    expect(spy).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith("c");

    vi.useRealTimers();
  });
});
