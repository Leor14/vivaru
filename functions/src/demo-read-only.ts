import { HttpsError, onCall as onCallBase } from "firebase-functions/v2/https";

/**
 * Vitrina demo de solo lectura.
 *
 * Las cuentas de la vitrina llevan el claim `demoReadOnly: true` y viven en un
 * conjunto con `readOnlyDemo: true`. Recorren el portal completo de su perfil
 * (administración, residente, consejo, portería) pero nada se guarda.
 *
 * Se cierra por dos lados independientes:
 *   · **la cuenta**: este `onCall` rechaza cualquier callable de una cuenta demo.
 *     Todas las callables del proyecto se declaran con él; las que solo
 *     consultan usan `onCallLectura` a propósito.
 *   · **el conjunto**: `assertTenantOperable` (tenant-status.ts) y
 *     `tenantOperable()` de las reglas tratan `readOnlyDemo` como un conjunto
 *     que no se opera, aunque la cuenta perdiera el claim.
 * Las reglas de Firestore y Storage repiten el bloqueo por claim.
 */
export const DEMO_READ_ONLY_MESSAGE =
  "Modo demo: esta cuenta es solo de lectura y no puede guardar cambios.";

export function esCuentaDemo(token: Record<string, unknown> | undefined): boolean {
  return token?.["demoReadOnly"] === true;
}

export function rechazarDemo(): never {
  throw new HttpsError("permission-denied", DEMO_READ_ONLY_MESSAGE, { reason: "demo_read_only" });
}

type Handler = (request: { auth?: { token?: Record<string, unknown> } }, response?: unknown) => unknown;

/** `onCall` de firebase-functions, con el bloqueo de las cuentas demo por delante. */
export const onCall = ((...args: unknown[]) => {
  const handler = args[args.length - 1] as Handler;
  args[args.length - 1] = (request: Parameters<Handler>[0], response?: unknown) => {
    if (esCuentaDemo(request.auth?.token)) rechazarDemo();
    return handler(request, response);
  };
  return (onCallBase as (...a: unknown[]) => unknown)(...args);
}) as typeof onCallBase;

/** Para callables que solo consultan: también abiertas a las cuentas demo. */
export const onCallLectura = onCallBase;
