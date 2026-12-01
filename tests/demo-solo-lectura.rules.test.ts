import fs from "node:fs";
import path from "node:path";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

/**
 * Vitrina demo de solo lectura, **contra el emulador**.
 *
 * Las cuentas con el claim `demoReadOnly` recorren su portal completo pero no
 * escriben nada, y un conjunto con `readOnlyDemo: true` no se opera aunque la
 * cuenta perdiera el claim. Cada denegación va con su pareja POSITIVA en un
 * conjunto normal: una denegación sola pasa igual con el deny por defecto.
 */

let testEnv: RulesTestEnvironment;

const VITRINA = "tenant-vitrina";
const NORMAL = "tenant-normal";

const adminDemo = () =>
  testEnv.authenticatedContext("admin-vitrina", { role: "tenant_admin", tenantId: VITRINA, demoReadOnly: true }).firestore();
/** La misma cuenta sin el claim: la frena la marca del conjunto. */
const adminVitrinaSinClaim = () =>
  testEnv.authenticatedContext("admin-vitrina", { role: "tenant_admin", tenantId: VITRINA }).firestore();
const residenteDemo = () =>
  testEnv.authenticatedContext("residente-vitrina", { role: "resident", tenantId: VITRINA, demoReadOnly: true }).firestore();
const adminNormal = () =>
  testEnv.authenticatedContext("admin-normal", { role: "tenant_admin", tenantId: NORMAL }).firestore();
const residenteNormal = () =>
  testEnv.authenticatedContext("residente-normal", { role: "resident", tenantId: NORMAL }).firestore();

async function sembrar() {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "tenants", VITRINA), { status: "active", readOnlyDemo: true });
    await setDoc(doc(db, "tenants", NORMAL), { status: "active" });
    const miembros = [
      { uid: "admin-vitrina", tenantId: VITRINA, role: "tenant_admin" },
      { uid: "residente-vitrina", tenantId: VITRINA, role: "resident" },
      { uid: "admin-normal", tenantId: NORMAL, role: "tenant_admin" },
      { uid: "residente-normal", tenantId: NORMAL, role: "resident" },
    ];
    for (const m of miembros) {
      await setDoc(doc(db, "tenantUsers", `${m.tenantId}_${m.uid}`), {
        status: "active",
        fullName: "Nombre Sembrado",
        email: `${m.uid}@ejemplo.vivaru.app`,
        unitId: "u-1",
        unitLabel: "APTO 101",
        ...m,
      });
      await setDoc(doc(db, "users", m.uid), { uid: m.uid, role: m.role, tenantId: m.tenantId, fullName: "Nombre" });
    }
    await setDoc(doc(db, "units", `${VITRINA}--u-1`), { tenantId: VITRINA, displayName: "Casa 1" });
    await setDoc(doc(db, "units", `${NORMAL}--u-1`), { tenantId: NORMAL, displayName: "Casa 1" });
  });
}

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "hogaru-1-test",
    firestore: {
      rules: fs.readFileSync(path.resolve(__dirname, "../firestore.rules"), "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

beforeEach(sembrar);

afterAll(async () => {
  await testEnv?.cleanup();
});

describe("vitrina demo · la administración", () => {
  it("lee las unidades de su conjunto", async () => {
    await assertSucceeds(getDoc(doc(adminDemo(), "units", `${VITRINA}--u-1`)));
  });
  it("no crea ni edita unidades (el admin normal sí)", async () => {
    await assertFails(setDoc(doc(adminDemo(), "units", `${VITRINA}--u-2`), { tenantId: VITRINA, displayName: "Casa 2" }));
    await assertFails(updateDoc(doc(adminDemo(), "units", `${VITRINA}--u-1`), { displayName: "Otra" }));
    await assertSucceeds(setDoc(doc(adminNormal(), "units", `${NORMAL}--u-2`), { tenantId: NORMAL, displayName: "Casa 2" }));
    await assertSucceeds(updateDoc(doc(adminNormal(), "units", `${NORMAL}--u-1`), { displayName: "Otra" }));
  });
  it("sin el claim, la marca del conjunto igual impide operar", async () => {
    await assertFails(setDoc(doc(adminVitrinaSinClaim(), "units", `${VITRINA}--u-3`), { tenantId: VITRINA, displayName: "Casa 3" }));
  });
  it("no edita su propio perfil (el normal sí)", async () => {
    await assertFails(updateDoc(doc(adminDemo(), "users", "admin-vitrina"), { tema: "oscuro" }));
    await assertSucceeds(updateDoc(doc(adminNormal(), "users", "admin-normal"), { tema: "oscuro" }));
  });
});

describe("vitrina demo · el residente", () => {
  it("lee su perfil", async () => {
    await assertSucceeds(getDoc(doc(residenteDemo(), "users", "residente-vitrina")));
  });
  it("no registra dispositivos para avisos push (el normal sí)", async () => {
    await assertFails(
      setDoc(doc(residenteDemo(), "pushTokens", "token-demo"), { userId: "residente-vitrina", tenantId: VITRINA, token: "token-demo" }),
    );
    await assertSucceeds(
      setDoc(doc(residenteNormal(), "pushTokens", "token-normal"), { userId: "residente-normal", tenantId: NORMAL, token: "token-normal" }),
    );
  });
});
