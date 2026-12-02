/**
 * Vitrina demo de solo lectura (capa de interfaz).
 *
 * Las cuentas de la vitrina llevan el claim `demoReadOnly: true` y viven en un
 * conjunto con `readOnlyDemo: true`. Recorren el portal completo de su perfil
 * pero nada se guarda. El bloqueo real está en firestore.rules, storage.rules y
 * en las Cloud Functions (`functions/src/demo-read-only.ts`); esto solo corta
 * la escritura antes de enviarla y avisa con una alerta.
 */
export const DEMO_READ_ONLY_EVENT = "vivaru:demo-read-only";

export const DEMO_READ_ONLY_MESSAGE =
  "Modo demo: esta cuenta es solo de lectura. Puedes explorar todo, pero los cambios no se guardan.";

export class DemoReadOnlyError extends Error {
  readonly code = "demo-read-only";

  constructor() {
    super(DEMO_READ_ONLY_MESSAGE);
    this.name = "DemoReadOnlyError";
  }
}

export async function isReadOnlyDemoSession(): Promise<boolean> {
  // Import perezoso y tolerante: muchos tests mockean "@/lib/firebase/client"
  // sin `auth`, y leerlo al cargar el módulo los rompería sin motivo.
  let user: { getIdTokenResult: () => Promise<{ claims: Record<string, unknown> }> } | null | undefined;
  try {
    const client = await import("@/lib/firebase/client");
    user = client.auth?.currentUser;
  } catch {
    return false;
  }
  if (!user) return false;
  const token = await user.getIdTokenResult();
  return token.claims.demoReadOnly === true;
}

export function announceDemoReadOnly(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(DEMO_READ_ONLY_EVENT));
  }
}

/** Lanza DemoReadOnlyError (y muestra la alerta) si la sesión es de la vitrina demo. */
export async function assertCanWrite(): Promise<void> {
  if (await isReadOnlyDemoSession()) {
    announceDemoReadOnly();
    throw new DemoReadOnlyError();
  }
}
