"use client";

import { useEffect, useRef, useState } from "react";
import { onIdTokenChanged } from "firebase/auth";

import { DEMO_READ_ONLY_EVENT, DEMO_READ_ONLY_MESSAGE } from "@/lib/demo/read-only";
import { auth } from "@/lib/firebase/client";

/**
 * Vitrina demo de solo lectura: insignia fija mientras la sesión es demo y una
 * alerta cada vez que se intenta guardar algo (ver `src/lib/demo/read-only.ts`).
 */
export function DemoReadOnlyNotice() {
  const [isDemo, setIsDemo] = useState(false);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!auth) return;
    return onIdTokenChanged(auth, async (user) => {
      if (!user) {
        setIsDemo(false);
        return;
      }
      const token = await user.getIdTokenResult();
      setIsDemo(token.claims.demoReadOnly === true);
    });
  }, []);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(DEMO_READ_ONLY_EVENT, show);
    return () => window.removeEventListener(DEMO_READ_ONLY_EVENT, show);
  }, []);

  useEffect(() => {
    if (!open) return;
    buttonRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!isDemo && !open) return null;

  return (
    <>
      {isDemo ? (
        <div
          className="pointer-events-none fixed left-1/2 top-1.5 z-[2147483000] -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--relleno-aviso)] px-2.5 py-1 text-[11px] font-semibold text-[var(--on-fill)] shadow-md"
          aria-live="polite"
        >
          Modo demo · solo lectura
        </div>
      ) : null}
      {open ? (
        <div
          className="fixed inset-0 z-[2147483001] flex items-center justify-center bg-[var(--overlay)] p-4"
          onClick={() => setOpen(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="vivaru-demo-ro-title"
            aria-describedby="vivaru-demo-ro-body"
            className="w-full max-w-sm rounded-2xl bg-[var(--surface-strong)] p-6 text-foreground shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--tono-pending-texto)]">Modo demo</p>
            <h2 id="vivaru-demo-ro-title" className="mt-1 text-lg font-bold">
              No se puede guardar
            </h2>
            <p id="vivaru-demo-ro-body" className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {DEMO_READ_ONLY_MESSAGE}
            </p>
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setOpen(false)}
              className="mt-5 w-full rounded-xl bg-[var(--relleno-marca)] px-4 py-2.5 text-sm font-semibold text-[var(--on-fill)] hover:bg-[var(--relleno-marca-hover)]"
            >
              Entendido
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
