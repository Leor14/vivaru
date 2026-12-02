/**
 * Escrituras de Firebase con el freno de la vitrina demo de solo lectura.
 *
 * El código de la app importa estas funciones en lugar de las de
 * "firebase/firestore", "firebase/functions", "firebase/storage" y
 * "firebase/auth": así cualquier «Guardar» de una cuenta demo muestra la alerta
 * de modo demo en vez de escribir. Ver `src/lib/demo/read-only.ts`.
 */
import {
  addDoc as firestoreAddDoc,
  deleteDoc as firestoreDeleteDoc,
  runTransaction as firestoreRunTransaction,
  setDoc as firestoreSetDoc,
  updateDoc as firestoreUpdateDoc,
  writeBatch as firestoreWriteBatch,
  type Firestore,
} from "firebase/firestore";
import { httpsCallable as functionsHttpsCallable, type HttpsCallable } from "firebase/functions";
import {
  deleteObject as storageDeleteObject,
  uploadBytes as storageUploadBytes,
  uploadBytesResumable as storageUploadBytesResumable,
} from "firebase/storage";
import { updatePassword as authUpdatePassword, updateProfile as authUpdateProfile } from "firebase/auth";

import { announceDemoReadOnly, assertCanWrite, isReadOnlyDemoSession } from "@/lib/demo/read-only";

type AsyncFn = (...args: never[]) => Promise<unknown>;

// La función original se resuelve al llamar (no al cargar el módulo): así los
// tests que mockean "firebase/*" solo con algunas exportaciones siguen andando.
function guard<T extends AsyncFn>(getFn: () => T): T {
  const guarded = async (...args: unknown[]) => {
    await assertCanWrite();
    return (getFn() as unknown as (...a: unknown[]) => Promise<unknown>)(...args);
  };
  return guarded as unknown as T;
}

export const setDoc = guard(() => firestoreSetDoc);
export const addDoc = guard(() => firestoreAddDoc);
export const updateDoc = guard(() => firestoreUpdateDoc);
export const deleteDoc = guard(() => firestoreDeleteDoc);
export const runTransaction = guard(() => firestoreRunTransaction);
export const uploadBytes = guard(() => storageUploadBytes);
export const deleteObject = guard(() => storageDeleteObject);
export const updatePassword = guard(() => authUpdatePassword);
export const updateProfile = guard(() => authUpdateProfile);

export const writeBatch = ((firestore: Firestore) => {
  const batch = firestoreWriteBatch(firestore);
  const commit = batch.commit.bind(batch);
  batch.commit = async () => {
    await assertCanWrite();
    return commit();
  };
  return batch;
}) as typeof firestoreWriteBatch;

/** La subida reanudable es síncrona: se cancela en cuanto se confirma que la sesión es demo. */
export const uploadBytesResumable: typeof storageUploadBytesResumable = (...args) => {
  const task = storageUploadBytesResumable(...args);
  void isReadOnlyDemoSession().then((demo) => {
    if (demo) {
      task.cancel();
      announceDemoReadOnly();
    }
  });
  return task;
};

// Callables que solo consultan (o de inicio de sesión): no se frenan.
// Espejo de las declaradas con `onCallLectura` en functions/src/index.ts.
const CALLABLES_DE_CONSULTA = new Set([
  "getDocumentDownloadUrl",
  "previewPaymentAllocation",
  "getAiUsage",
  "getAccountInvite",
  "logClientError",
]);

export const httpsCallable = ((functions, name, options) => {
  const callable = functionsHttpsCallable(functions, name, options);
  if (CALLABLES_DE_CONSULTA.has(name)) return callable;
  const guarded = (async (data?: unknown) => {
    await assertCanWrite();
    return callable(data as never);
  }) as HttpsCallable<unknown, unknown>;
  if ("stream" in callable) Object.assign(guarded, { stream: callable.stream });
  return guarded;
}) as typeof functionsHttpsCallable;
