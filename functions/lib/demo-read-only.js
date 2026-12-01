"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.onCallLectura = exports.onCall = exports.DEMO_READ_ONLY_MESSAGE = void 0;
exports.esCuentaDemo = esCuentaDemo;
exports.rechazarDemo = rechazarDemo;
const https_1 = require("firebase-functions/v2/https");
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
exports.DEMO_READ_ONLY_MESSAGE = "Modo demo: esta cuenta es solo de lectura y no puede guardar cambios.";
function esCuentaDemo(token) {
    return token?.["demoReadOnly"] === true;
}
function rechazarDemo() {
    throw new https_1.HttpsError("permission-denied", exports.DEMO_READ_ONLY_MESSAGE, { reason: "demo_read_only" });
}
/** `onCall` de firebase-functions, con el bloqueo de las cuentas demo por delante. */
exports.onCall = ((...args) => {
    const handler = args[args.length - 1];
    args[args.length - 1] = (request, response) => {
        if (esCuentaDemo(request.auth?.token))
            rechazarDemo();
        return handler(request, response);
    };
    return https_1.onCall(...args);
});
/** Para callables que solo consultan: también abiertas a las cuentas demo. */
exports.onCallLectura = https_1.onCall;
