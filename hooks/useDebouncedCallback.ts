import { useRef, useEffect, useCallback } from "react";

/**
 * Hook personalizado que crea una versión "debounced" de un callback.
 * El callback envuelto solo se ejecutará después de que haya pasado un
 * cierto tiempo `delay` sin que se le llame.
 * Garantiza que el callback ejecutado sea siempre la última versión
 * pasada al hook, evitando problemas con closures obsoletas.
 *
 * @template A - Un array que representa los tipos de los argumentos del callback.
 * @param {(...args: A) => void} callback - La función a "debouncear".
 * @param {number} delay - El tiempo de espera en milisegundos.
 * @returns {(...args: A) => void} La nueva función "debounced".
 */
export function useDebouncedCallback<A extends unknown[]>(
  callback: (...args: A) => void,
  delay: number,
): (...args: A) => void {
  const callbackRef = useRef(callback);
  const timeoutRef = useRef<number | undefined>(undefined);

  // Mantiene la referencia del callback actualizada en cada renderizado.
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // Limpia el temporizador cuando el componente se desmonta.
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return useCallback(
    (...args: A) => {
      // Limpia el temporizador anterior si la función es llamada de nuevo.
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      // Establece un nuevo temporizador.
      timeoutRef.current = window.setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    [delay],
  );
}
