import { useCallback, useEffect, useRef } from "react";

/**
 * Señales contra envíos automáticos. Viajan en `payload` y las usa `motivoSpam`
 * (src/lib/spam.ts), en el servidor que manda los avisos y en el panel. No se
 * muestran ni en el correo ni en el panel.
 *
 * - `_trampa`: un campo que las personas no ven. Si llega lleno, fue un robot.
 * - `_segundos`: cuánto pasó desde que se abrió el formulario hasta el envío.
 */
export function useSenalesFormulario() {
  const abierto = useRef<number | null>(null);
  const trampa = useRef<HTMLInputElement>(null);

  useEffect(() => { abierto.current = performance.now(); }, []);

  const leerSenales = useCallback((): Record<string, unknown> => {
    const valor = trampa.current?.value.trim().slice(0, 100);
    return {
      ...(valor ? { _trampa: valor } : {}),
      ...(abierto.current === null ? {} : { _segundos: Math.round((performance.now() - abierto.current) / 100) / 10 }),
    };
  }, []);

  return { trampa, leerSenales };
}

/** Fuera de la vista, del teclado y de los lectores de pantalla. */
export function CampoTrampa({ inputRef }: { inputRef: React.RefObject<HTMLInputElement> }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        No llenar este campo
        <input ref={inputRef} type="text" name="asunto_2" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" defaultValue="" />
      </label>
    </div>
  );
}
