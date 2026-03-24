import { useCallback, useEffect, useRef } from "react";

export function useRafThrottledCallback<A extends unknown[]>(
  callback: (...args: A) => void,
): (...args: A) => void {
  const callbackRef = useRef(callback);
  const frameRef = useRef<number | null>(null);
  const lastArgsRef = useRef<A | null>(null);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  return useCallback((...args: A) => {
    lastArgsRef.current = args;

    if (frameRef.current !== null) {
      return;
    }

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;

      if (lastArgsRef.current) {
        callbackRef.current(...lastArgsRef.current);
      }
    });
  }, []);
}
