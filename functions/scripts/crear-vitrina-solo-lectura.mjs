// Vitrina de solo lectura: un conjunto de demostración que cualquiera puede recorrer con cuentas
// por perfil (administración, residente al corriente, residente moroso, consejo y portería) sin
// poder guardar nada. Lleva la MISMA historia que Lomas de Sayilbedra, en su propio conjunto, con
// correos de un subdominio inerte (`vitrina.ejemplo.vivaru.app`) para no cruzarse con Lomas.
//
// El bloqueo lo hacen el claim `demoReadOnly` de cada cuenta y la marca `readOnlyDemo` del conjunto
// (firestore.rules, storage.rules, `functions/src/demo-read-only.ts`, `assertTenantOperable`).
//
// Tres pasos, en este orden:
//   1. preparar  → el conjunto (como `createTenantWorkspace` + `isExample` + `sinClienteDetras`), sus
//                  banderas como Lomas, el plan de cuentas y la cuenta de administración.
//   2. la historia, con el script de siempre y la variante de correos:
//        HISTORIA_VARIANTE=vitrina node functions/scripts/sembrar-historia-demo.mjs <proyecto> <tenantId> --admin=<uid> --escribir [--si-produccion]
//   3. cerrar    → claim `demoReadOnly` a TODAS las cuentas del conjunto, contraseña a las cinco con
//                  acceso y `readOnlyDemo: true` en el conjunto. Las credenciales se escriben SOLO en
//                  el archivo `--out` (nunca en pantalla).
//
// SEGURIDAD (igual que sembrar-historia-demo.mjs): el proyecto va siempre como argumento; con
// FIRESTORE_EMULATOR_HOST solo acepta `demo-*`; en producción exige `--si-produccion` y el sí de David.
// Simula si no se dice `--escribir`.
//
// Uso:
//   node functions/scripts/crear-vitrina-solo-lectura.mjs <proyecto> <tenantId> preparar [--desde=<tenantIdLomas>] [--escribir] [--si-produccion]
//   node functions/scripts/crear-vitrina-solo-lectura.mjs <proyecto> <tenantId> cerrar --out=<archivo.json> [--escribir] [--si-produccion]

import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";

const require = createRequire(import.meta.url);

const PROYECTOS = ["hogaru-1", "vivaru-staging-02"];
const EMULADOR = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const DOMINIO = "vitrina.ejemplo.vivaru.app";
const NOMBRE = "Vitrina Vivaru (solo lectura)";

/** Como resuelven en Lomas (sembrar-historia-demo.mjs). */
const BANDERAS = {
  "producto-plan-de-cuentas": true, "producto-concepto-al-libro": true, "producto-anticipos": true,
  "producto-pago-multiple": true, "producto-cobro-por-coeficiente": true, "producto-prorrateo-de-gastos": true,
  "producto-egresos-en-cuotas": true, "producto-registro-proveedores": true, "producto-estado-de-cuenta": true,
  "producto-informe-mensual": true, "producto-reservas-servidor": true, "producto-presupuesto-anual": true,
  "producto-medicion-de-consumos": true, "producto-tesoreria": true, "producto-rol-consejo": true,
  "producto-puerta-de-buzones": true, "producto-notificaciones-push": false,
};

/** Las cinco cuentas con acceso: la de administración (la crea `preparar`) y las cuatro de la historia. */
const CON_ACCESO = [
  { clave: "admin", perfil: "Administración del conjunto", email: `administracion@${DOMINIO}` },
  { clave: "resCorriente", perfil: "Residente al corriente", email: `residente.corriente@${DOMINIO}` },
  { clave: "resMoroso", perfil: "Residente con saldo pendiente", email: `residente.moroso@${DOMINIO}` },
  { clave: "consejero", perfil: "Consejo de administración", email: `consejo@${DOMINIO}` },
  { clave: "porteria", perfil: "Portería", email: `porteria@${DOMINIO}` },
];

const args = process.argv.slice(2);
const [proyecto, tenantId, paso] = args.filter((a) => !a.startsWith("--"));
const tiene = (n) => args.includes(`--${n}`);
const opcion = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const escribir = tiene("escribir");

function fallar(m) {
  console.error(`\n✗ ${m}\n`);
  process.exit(1);
}
if (!proyecto || !tenantId || !["preparar", "cerrar"].includes(paso)) {
  fallar("Uso: crear-vitrina-solo-lectura.mjs <proyecto> <tenantId> preparar|cerrar [--desde=<id>] [--out=<json>] [--escribir] [--si-produccion]");
}
if (EMULADOR) {
  if (!proyecto.startsWith("demo-")) fallar(`Con el emulador el proyecto tiene que ser demo-*; «${proyecto}» parece real.`);
} else {
  if (!PROYECTOS.includes(proyecto)) fallar(`Proyecto desconocido: «${proyecto}».`);
  if (proyecto === "hogaru-1" && escribir && !tiene("si-produccion")) {
    fallar("Esto es PRODUCCIÓN. Añade --si-produccion, y solo con el sí de David.");
  }
}
if (!/^[a-z0-9-]{3,60}$/.test(tenantId)) fallar("El tenantId de la vitrina va en minúsculas, números y guiones.");

initializeApp(EMULADOR ? { projectId: proyecto } : { credential: applicationDefault(), projectId: proyecto });
const db = getFirestore();
const auth = getAuth();
const ahora = Timestamp.now();
const firma = "script:crear-vitrina-solo-lectura";
const nota = (m) => console.log(`  ${escribir ? "✓" : "·"} ${m}${escribir ? "" : " (simulado)"}`);

console.log(`\nVitrina de solo lectura · ${proyecto} · ${tenantId} · ${paso}${escribir ? "" : " · SIMULACIÓN"}\n`);

if (paso === "preparar") {
  const ref = db.collection("tenants").doc(tenantId);
  const ya = await ref.get();
  if (ya.exists && ya.get("isExample") !== true) fallar(`tenants/${tenantId} existe y no es de ejemplo: no se toca.`);

  // Base de `createTenantWorkspace` + `convertTenantToCustomer`; con --desde, los mismos ajustes de Lomas.
  let base = { city: "Puebla", country: "MX", currency: "MXN", planId: "completo", onboardingStatus: "completed", onboardingTrack: "cliente" };
  let ajustes = {};
  const desde = opcion("desde");
  if (desde) {
    const fuente = await db.collection("tenants").doc(desde).get();
    if (!fuente.exists || fuente.get("isExample") !== true) fallar(`--desde=${desde} no existe o no es de ejemplo.`);
    const f = fuente.data();
    const QUITAR = ["name", "createdAt", "createdBy", "updatedAt", "updatedBy", "leadId", "managementCompanyId", "readOnlyDemo"];
    base = Object.fromEntries(Object.entries(f).filter(([k]) => !QUITAR.includes(k)));
    const aj = (await db.collection("tenantSettings").doc(desde).get()).data() ?? {};
    const QUITAR_AJ = ["tenantId", "tenantName", "updatedAt", "updatedBy", "createdAt"];
    ajustes = Object.fromEntries(Object.entries(aj).filter(([k]) => !QUITAR_AJ.includes(k)));
    nota(`base copiada de ${desde} (${Object.keys(base).length} campos de conjunto, ${Object.keys(ajustes).length} de ajustes)`);
  }

  const conjunto = {
    ...base,
    name: NOMBRE,
    status: "active",
    isExample: true,
    sinClienteDetras: true,
    createdAt: ya.exists ? ya.get("createdAt") : ahora,
    createdBy: firma,
    updatedAt: ahora,
    updatedBy: firma,
  };
  if (escribir) {
    await ref.set(conjunto, { merge: true });
    await db.collection("tenantSettings").doc(tenantId).set({ ...ajustes, tenantId, tenantName: NOMBRE, updatedAt: ahora }, { merge: true });
  }
  nota(`conjunto «${NOMBRE}» activo, de ejemplo y sin cliente detrás`);

  if (escribir) {
    await db.collection("featureFlagOverrides").doc(tenantId).set({ tenantId, flags: BANDERAS, updatedAt: ahora, updatedBy: firma }, { merge: true });
  }
  nota(`${Object.keys(BANDERAS).length} banderas como en Lomas`);

  if (escribir) {
    const { sembrarPlanDeCuentas } = require("../lib/plan-de-cuentas-siembra.js");
    const r = await sembrarPlanDeCuentas(db, tenantId, firma);
    nota(`plan de cuentas (${r?.creadas ?? "?"} cuentas nuevas)`);
  } else nota("plan de cuentas");

  // La cuenta de administración (la historia necesita un --admin).
  const adm = CON_ACCESO[0];
  let usuario = await auth.getUserByEmail(adm.email).catch(() => null);
  if (!usuario && escribir) {
    usuario = await auth.createUser({ email: adm.email, displayName: "Administración Vitrina", emailVerified: true });
  }
  const uid = usuario?.uid ?? "(nuevo)";
  if (escribir && usuario) {
    await auth.setCustomUserClaims(uid, { role: "tenant_admin", tenantId });
    const perfil = { uid, email: adm.email, fullName: "Administración Vitrina", role: "tenant_admin", tenantId, status: "active", mustChangePassword: false, passwordStatus: "updated", createdAt: ahora, updatedAt: ahora };
    await db.collection("users").doc(uid).set(perfil, { merge: true });
    await db.collection("tenantUsers").doc(`${tenantId}_${uid}`).set(perfil, { merge: true });
  }
  nota(`cuenta de administración ${adm.email} → uid ${uid}`);
  console.log(`\nSiguiente: HISTORIA_VARIANTE=vitrina node functions/scripts/sembrar-historia-demo.mjs ${proyecto} ${tenantId} --admin=${uid} --escribir${proyecto === "hogaru-1" ? " --si-produccion" : ""}\n`);
}

if (paso === "cerrar") {
  const out = opcion("out");
  if (escribir && !out) fallar("cerrar necesita --out=<archivo.json> para dejar las credenciales (no se imprimen).");
  const ref = db.collection("tenants").doc(tenantId);
  const conjunto = await ref.get();
  if (!conjunto.exists || conjunto.get("isExample") !== true) fallar(`tenants/${tenantId} no existe o no es de ejemplo.`);

  // 1. Claim de solo lectura a TODAS las cuentas del conjunto (también las sin acceso).
  const miembros = await db.collection("tenantUsers").where("tenantId", "==", tenantId).get();
  let marcadas = 0;
  for (const m of miembros.docs) {
    const uid = m.get("uid") ?? m.id.slice(tenantId.length + 1);
    const u = await auth.getUser(uid).catch(() => null);
    if (!u) continue;
    if (escribir) await auth.setCustomUserClaims(uid, { ...(u.customClaims ?? {}), role: m.get("role"), tenantId, demoReadOnly: true });
    marcadas++;
  }
  nota(`claim demoReadOnly en ${marcadas} cuentas del conjunto`);

  // 2. Contraseña a las cinco con acceso (al azar; solo va al archivo --out).
  const credenciales = [];
  for (const c of CON_ACCESO) {
    const u = await auth.getUserByEmail(c.email).catch(() => null);
    if (!u) fallar(`Falta la cuenta ${c.email}: ¿se sembró la historia con HISTORIA_VARIANTE=vitrina?`);
    const clave = randomBytes(12).toString("base64url") + "!Aa1";
    if (escribir) {
      await auth.updateUser(u.uid, { password: clave, disabled: false });
      await auth.revokeRefreshTokens(u.uid);
    }
    credenciales.push({ perfil: c.perfil, usuario: c.email, clave });
  }
  nota(`contraseña nueva a ${credenciales.length} cuentas con acceso`);

  // 3. La marca del conjunto, al final: la historia se sembró antes con el Admin SDK.
  if (escribir) await ref.set({ readOnlyDemo: true, updatedAt: FieldValue.serverTimestamp(), updatedBy: firma }, { merge: true });
  nota("readOnlyDemo: true en el conjunto");

  if (escribir) {
    writeFileSync(out, JSON.stringify({ proyecto, tenantId, url: proyecto === "hogaru-1" ? "https://www.grupovivaru.com/login" : null, credenciales }, null, 2));
    console.log(`\nCredenciales en ${out} (no se imprimen).\n`);
  }
}
