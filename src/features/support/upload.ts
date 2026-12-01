"use client";

import { getDownloadURL, ref } from "firebase/storage";
import { uploadBytes } from "@/lib/firebase/guarded-writes";

import { auth, storage } from "@/lib/firebase/client";
import { rutaDeAdjunto } from "@/features/support/ruta-de-adjunto";
import { SUPPORT_LIMITS, isAllowedAttachment, type SupportAttachment } from "@/features/support/types";

/**
 * Sube la evidencia de un ticket a `tenants/{tenantId}/support/{uid}/…` —o a
 * `support/equipo/…` cuando sube el equipo de Vivaru (`comoEquipo`, `PRD-V-FIX-005` · H3c)—.
 *
 * Esa ruta no es cosmética: es lo que la callable comprueba antes de meter el
 * archivo en el hilo. Un adjunto fuera de ella se rechaza, precisamente para
 * que nadie pueda inyectar en una conversación un enlace a otro conjunto o a
 * un sitio externo que el equipo va a abrir.
 *
 * El segmento `{uid}` sale del usuario autenticado, no de un parámetro: la
 * regla de Storage solo deja escribir bajo el uid propio, y la callable exige
 * que el adjunto esté bajo el uid de quien la llama. Pasarlo por parámetro
 * abriría la puerta a que ruta y firmante no coincidan. **El equipo es la
 * excepción**: su ruta viaja en el hilo que lee el conjunto, así que no lleva
 * su uid; `storage.rules` le deja escribir ahí porque `admin()` incluye al
 * superadmin, y la callable exige esa carpeta a las respuestas del equipo.
 *
 * La validación de aquí es **para el usuario, no para la seguridad**: evita que
 * suba 20 MB y se entere al enviar. La que cuenta ocurre en el servidor, que
 * lee el tamaño y el tipo reales del archivo ya subido.
 */
export async function uploadSupportAttachments(
  tenantId: string,
  files: File[],
  opciones: { comoEquipo?: boolean } = {},
): Promise<Pick<SupportAttachment, "name" | "path" | "url">[]> {
  if (files.length === 0) return [];
  if (!storage) throw new Error("El almacenamiento no está disponible en este entorno.");
  const uid = auth?.currentUser?.uid;
  if (!uid) throw new Error("Debes iniciar sesión para adjuntar archivos.");
  if (files.length > SUPPORT_LIMITS.maxAttachmentsPerMessage) {
    throw new Error(`Máximo ${SUPPORT_LIMITS.maxAttachmentsPerMessage} archivos por mensaje.`);
  }

  const subidos: Pick<SupportAttachment, "name" | "path" | "url">[] = [];
  for (const file of files) {
    const problema = isAllowedAttachment(file);
    if (problema) throw new Error(problema);

    const path = rutaDeAdjunto(tenantId, uid, opciones.comoEquipo === true, file.name, Date.now());
    const destino = ref(storage, path);
    await uploadBytes(destino, file, { contentType: file.type });
    subidos.push({ name: file.name, path, url: await getDownloadURL(destino) });
  }
  return subidos;
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
