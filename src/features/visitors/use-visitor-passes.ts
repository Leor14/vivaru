"use client";

import { useEffect, useRef, useState } from "react";
import {
  arrayUnion,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  where,
  type DocumentData,
} from "firebase/firestore";
import { updateDoc } from "@/lib/firebase/guarded-writes";

import { createVisitorPassCallable, registerWalkInVisitCallable } from "@/lib/firebase/callables";
import { db } from "@/lib/firebase/client";
import { createTenantDocument } from "@/lib/firebase/realtime-helpers";
import type { VisitorPass } from "@/types/domain";
import { getVisitorSortTimestamp } from "@/features/visitors/guard-qr-validation";
import { esCategoriaDeVisitante, normalizarHorario } from "@/features/visitors/frecuente";
import { combineDateAndTime, isDateTimeValid } from "@/utils/datetimeValidation";
import { toDateKeyLocal } from "@/utils/date";

function splitTowerUnit(unitLabel: string) {
  const [tower, unit] = unitLabel.split("-");
  return {
    tower: tower?.trim() || "-",
    unit: unit?.trim() || unitLabel,
  };
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function asTimestampIso(value: unknown) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null && "toDate" in value && typeof (value as { toDate?: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === "object" && value !== null && "seconds" in value && typeof (value as { seconds?: number }).seconds === "number") {
    return new Date(((value as { seconds: number }).seconds) * 1000).toISOString();
  }
  return "";
}

const ESTADOS_DE_AUTORIZACION = ["pendiente", "autorizada", "rechazada", "expirada"] as const;

function asAuthorizationStatus(valor: unknown): VisitorPass["authorizationStatus"] {
  const v = typeof valor === "string" ? valor : "";
  return (ESTADOS_DE_AUTORIZACION as readonly string[]).includes(v)
    ? (v as VisitorPass["authorizationStatus"])
    : undefined;
}

function asStatus(value: unknown): VisitorPass["status"] {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";

  if (["inside", "dentro", "en_porteria", "en porteria", "checked_in"].includes(normalized)) {
    return "inside";
  }

  if (["completed", "finalizado", "finalizada", "salio", "salió", "expired"].includes(normalized)) {
    return "completed";
  }

  // `L-08b` (18 sep 2026): antes caía abajo, a `scheduled`, y un pase revocado se pintaba vigente.
  if (["cancelled", "cancelado", "cancelada", "revocado", "revocada"].includes(normalized)) {
    return "cancelled";
  }

  if (["scheduled", "programado", "programada", "pending", "activo", "activa"].includes(normalized)) {
    return "scheduled";
  }

  return "scheduled";
}

/**
 * **Los estados de pase que ven la portería y la bitácora de la administración.**
 *
 * `cancelled` nació el 18 de septiembre de 2026 con `L-08b`, y este filtro —anterior— no lo
 * conocía: un pase revocado **desaparecía de las dos pantallas**. Con eso, la píldora «Cancelado» y
 * el botón de entrada deshabilitado no se podían ver NUNCA, y la bitácora perdía el rastro de lo
 * que la administración acababa de revocar. El acceso sí quedaba cerrado —no estaba en la lista, no
 * se podía registrar su ingreso—, pero al escanear el QR la portería leía «no encontrado» en vez de
 * «revocado», que es peor información con la persona delante.
 *
 * **Lo cazó mirar la pantalla en staging, no el banco**: las pruebas ejercitaban la función que
 * resuelve el estado, no la lista que la alimenta.
 *
 * La lista es EXHAUSTIVA a propósito: la portería lo ve todo y la pantalla decide qué puede hacer
 * con cada estado. `tests/frecuente-bloque-1.test.ts` la compara contra el tipo `VisitorPass` y
 * enrojece si nace un estado nuevo que nadie enseñó aquí.
 */
export const ESTADOS_QUE_VE_LA_PORTERIA: ReadonlyArray<VisitorPass["status"]> = [
  "scheduled",
  "inside",
  "completed",
  "cancelled",
];

export function laPorteriaVeElPase(status: unknown): boolean {
  return ESTADOS_QUE_VE_LA_PORTERIA.includes(status as VisitorPass["status"]);
}

export function normalizeVisitorPass(id: string, raw: DocumentData): VisitorPass {
  const unitLabel = asString(raw.unitLabel);
  const parsedUnit = splitTowerUnit(unitLabel || "-");
  const date = asString(raw.date) || toDateKeyLocal(raw.visitDate);
  const scheduledTime = asString(raw.scheduledTime) || asString(raw.visitDate);
  // `PRD-V-FLOW-005`. El creador solo es un anfitrión plausible cuando es el residente que se
  // invita a sí mismo; en una visita de portería el creador es el GUARDIA, y caer a su nombre
  // pintaba «Visita a: <el guardia>» — nadie visita al guardia.
  const creadaEnPorteria = raw.origen === "porteria" || raw.registeredByGuard === true;
  const hostResidentName =
    asString(raw.hostResidentName) ||
    (creadaEnPorteria ? "" : asString(raw.createdByName) || asString(raw.residentName)) ||
    "Residente por confirmar";

  return {
    id,
    tenantId: asString(raw.tenantId),
    unitId: asString(raw.unitId),
    unitLabel,
    visitorName: asString(raw.visitorName),
    documentNumber: asString(raw.documentNumber) || asString(raw.visitorDocument) || asString(raw.visitorIdentification),
    qrCodeValue: asString(raw.qrCodeValue) || asString(raw.qrCode) || asString(raw.qrToken) || asString(raw.invitationCode),
    hostResidentName,
    tower: asString(raw.tower) || parsedUnit.tower,
    unit: asString(raw.unit) || parsedUnit.unit,
    date,
    scheduledTime,
    status: asStatus(raw.status),
    authorizationType: raw.authorizationType === "larga_duracion" ? "larga_duracion" : raw.authorizationType === "puntual" ? "puntual" : undefined,
    validFrom: asString(raw.validFrom) || undefined,
    validUntil: asString(raw.validUntil) || undefined,
    // `L-08b`/`L-10` (18 sep 2026). Mismo aviso que `checkInBy` más abajo: si no se nombran aquí, se
    // guardan y la portería no los ve.
    visitorCategory: esCategoriaDeVisitante(raw.visitorCategory) ? raw.visitorCategory : undefined,
    horario: normalizarHorario(raw.horario),
    alcance: raw.alcance === "conjunto" ? "conjunto" : undefined,
    cancelledAt: asTimestampIso(raw.cancelledAt) || undefined,
    cancelledBy: asString(raw.cancelledBy) || undefined,
    checkInAt: asTimestampIso(raw.checkInAt) || undefined,
    checkOutAt: asTimestampIso(raw.checkOutAt) || undefined,
    // `L-29`. **Este normalizador arma el pase campo por campo**, así que un campo que no se
    // nombra aquí NO llega a la pantalla aunque esté en la base: el autor se escribió y se guardó
    // bien, y el detalle del pase seguía sin decir nada. Lo cazó mirarlo en staging, no una prueba.
    checkInBy: asString(raw.checkInBy) || undefined,
    checkOutBy: asString(raw.checkOutBy) || undefined,
    registeredByGuard: raw.registeredByGuard === true,
    // `PRD-V-FLOW-005`. **La ausencia se conserva como `undefined` a propósito**: es lo que
    // distingue un pase del flujo de QR, y darle un valor por defecto haría que los 142 que ya
    // existen pareciesen visitas de portería sin autorizar.
    origen: raw.origen === "porteria" ? "porteria" : raw.origen === "qr" ? "qr" : undefined,
    authorizationStatus: asAuthorizationStatus(raw.authorizationStatus),
    authorizedBy: asString(raw.authorizedBy) || undefined,
    authorizedByName: asString(raw.authorizedByName) || undefined,
    authorizationMedium:
      raw.authorizationMedium === "app" ? "app" : raw.authorizationMedium === "llamada" ? "llamada" : undefined,
    authorizationRequestedAt: asTimestampIso(raw.authorizationRequestedAt) || undefined,
    authorizationResolvedAt: asTimestampIso(raw.authorizationResolvedAt) || undefined,
    visitDate: asString(raw.visitDate) || undefined,
    residentName: asString(raw.residentName) || undefined,
    createdBy: asString(raw.createdBy) || undefined,
    createdByName: asString(raw.createdByName) || undefined,
    guardNotes: Array.isArray(raw.guardNotes)
      ? (raw.guardNotes as Array<Record<string, unknown>>).map((n) => ({
          text: String(n.text ?? ""),
          createdAt: asTimestampIso(n.createdAt) || new Date().toISOString(),
          guardId: String(n.guardId ?? ""),
          guardName: n.guardName ? String(n.guardName) : undefined,
          imageUrl: n.imageUrl ? String(n.imageUrl) : undefined,
          storagePath: n.storagePath ? String(n.storagePath) : undefined,
        }))
      : undefined,
  };
}

export function useVisitorPasses(tenantId?: string, unitId?: string) {
  const [items, setItems] = useState<VisitorPass[]>([]);
  const [loading, setLoading] = useState(Boolean(tenantId));
  const [error, setError] = useState<string | null>(null);
  const hasSuccessfulSnapshotRef = useRef(false);
  const latestCountRef = useRef(0);
  const lastStateSourceRef = useRef("init");

  const setVisitorsFromSource = (source: string, nextItems: VisitorPass[]) => {
    lastStateSourceRef.current = source;
    latestCountRef.current = nextItems.length;
    console.debug("[guard:visitors] visitors:setState", {
      source,
      count: nextItems.length,
    });
    setItems(nextItems);
  };

  useEffect(() => {
    if (!tenantId || !db) {
      // Keep last good data while auth/tenant context settles to avoid flicker to empty/error.
      console.debug("[guard:visitors] visitors:setState source", {
        source: "missing-tenant-or-db",
        tenantId: tenantId ?? null,
        hasSuccessfulSnapshot: hasSuccessfulSnapshotRef.current,
        previousCount: latestCountRef.current,
      });
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    console.debug("[guard:visitors] subscribing", { tenantId, unitId: unitId ?? null });

    const constraints = [where("tenantId", "==", tenantId)];
    if (unitId) {
      constraints.push(where("unitId", "==", unitId));
    }
    const visitorsQuery = query(collection(db, "visitorPasses"), ...constraints);

    const unsub = onSnapshot(
      visitorsQuery,
      (snapshot) => {
        const snapshotDocs = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        console.debug("[guard:visitors] snapshot:rawCount", {
          tenantId,
          rawCount: snapshotDocs.length,
          snapshotDocs,
        });

        const mapped = snapshot.docs.map((item) => normalizeVisitorPass(item.id, item.data()));
        console.debug("[guard:visitors] snapshot:mappedCount", {
          tenantId,
          mappedCount: mapped.length,
        });

        const afterTenantFilter = mapped.filter((item) => item.tenantId === tenantId);
        console.debug("[guard:visitors] visitors:afterTenantFilter", {
          tenantId,
          count: afterTenantFilter.length,
        });

        const afterStatusFilter = afterTenantFilter.filter((item) => laPorteriaVeElPase(item.status));
        console.debug("[guard:visitors] visitors:afterStatusFilter", {
          tenantId,
          count: afterStatusFilter.length,
          statuses: afterStatusFilter.map((item) => ({ id: item.id, status: item.status })),
        });

        // Keep all valid records; date is logged for traceability but not used to exclude records.
        const afterDateFilter = afterStatusFilter;
        console.debug("[guard:visitors] visitors:afterDateFilter", {
          tenantId,
          count: afterDateFilter.length,
        });

        const finalItems = [...afterDateFilter].sort((a, b) => getVisitorSortTimestamp(b) - getVisitorSortTimestamp(a));
        console.debug("[guard:visitors] visitors:finalCount", {
          tenantId,
          count: finalItems.length,
          withoutDateField: finalItems.filter((item) => !item.date).map((item) => item.id),
        });

        console.debug("[guard:visitors] snapshot", {
          tenantId,
          total: finalItems.length,
          changes: snapshot.docChanges().map((change) => ({
            type: change.type,
            id: change.doc.id,
            status: change.doc.data().status,
          })),
        });

        hasSuccessfulSnapshotRef.current = true;
        setVisitorsFromSource("snapshot-success", finalItems);
        setError(null);
        setLoading(false);
      },
      (snapshotError) => {
        console.error("[guard:visitors] realtime error", { tenantId, message: snapshotError.message });

        if (hasSuccessfulSnapshotRef.current || latestCountRef.current > 0) {
          // Do not override good data with empty/error when issue is transient.
          console.debug("[guard:visitors] visitors:errorState", {
            tenantId,
            mode: "non-blocking",
            latestCount: latestCountRef.current,
            lastStateSource: lastStateSourceRef.current,
            message: snapshotError.message,
          });
          setError(null);
          setLoading(false);
          return;
        }

        console.debug("[guard:visitors] visitors:errorState", {
          tenantId,
          mode: "blocking",
          latestCount: latestCountRef.current,
          lastStateSource: lastStateSourceRef.current,
          message: snapshotError.message,
        });
        setError("No fue posible cargar visitantes en tiempo real.");
        setLoading(false);
      },
    );

    return () => {
      if (unsub) unsub();
    };
  }, [tenantId, unitId]);

  if (!db) return { items: [], loading: false, error: "Firebase no esta configurado." };

  return { items, loading, error };
}

export async function createVisitorPass(input: {
  tenantId: string;
  userId: string;
  createdByName?: string;
  unitId?: string;
  unitLabel: string;
  visitorName: string;
  documentNumber: string;
  qrCodeValue: string;
  date: string;
  scheduledTime: string;
  hostResidentName?: string;
}) {
  const selectedVisitDateTime = combineDateAndTime(input.date, input.scheduledTime);
  if (!selectedVisitDateTime) {
    throw new Error("Debes seleccionar una hora futura.");
  }

  if (!isDateTimeValid(selectedVisitDateTime, "visitor")) {
    throw new Error("La visita debe registrarse con al menos 15 minutos de anticipacion.");
  }

  const derivedUnitId =
    input.unitId ??
    `unit-${input.unitLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`;

  const isLocalHost =
    typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
  const allowClientFallback = process.env.NODE_ENV !== "production" && isLocalHost;

  try {
    await createVisitorPassCallable({
      tenantId: input.tenantId,
      unitId: derivedUnitId,
      unitLabel: input.unitLabel,
      visitorName: input.visitorName,
      documentNumber: input.documentNumber,
      qrCodeValue: input.qrCodeValue,
      date: input.date,
      scheduledTime: input.scheduledTime,
      hostResidentName: input.hostResidentName,
    });
    return;
  } catch (error) {
    if (error instanceof Error && /INVALID_DATETIME/i.test(error.message)) {
      throw new Error("La visita debe registrarse con al menos 15 minutos de anticipacion.");
    }

    if (!allowClientFallback) {
      throw new Error(
        "No fue posible crear el visitante desde el servicio seguro. Intenta nuevamente en unos minutos.",
      );
    }

    // Local-only fallback for environments without functions emulator.
  }

  await createTenantDocument("visitorPasses", input.tenantId, input.userId, {
    unitId: derivedUnitId,
    unitLabel: input.unitLabel,
    visitorName: input.visitorName,
    documentNumber: input.documentNumber,
    qrCodeValue: input.qrCodeValue,
    hostResidentName: input.hostResidentName || input.createdByName?.trim() || "",
    tower: splitTowerUnit(input.unitLabel).tower,
    unit: splitTowerUnit(input.unitLabel).unit,
    date: input.date,
    eventDate: input.date,
    scheduledTime: input.scheduledTime,
    status: "scheduled",
    checkInAt: null,
    checkOutAt: null,
    createdByName: input.createdByName?.trim() || "",
    residentName: input.createdByName?.trim() || "",
  });
}

/**
 * `PRD-V-FLOW-005` — la portería captura una visita que llegó sin avisar, en **cualquier** conjunto.
 *
 * Ya no es «registro simple»: esa variante ocultaba el QR y era excluyente con él, así que ningún
 * conjunto podía usar esto. **Y el pase ya no nace dentro**: nace `scheduled`, y solo entra cuando
 * está autorizado. Envía la fecha/hora local de la portería para evitar desfases de zona horaria.
 */
export async function registerWalkInVisit(input: {
  tenantId: string;
  unitId: string;
  unitLabel: string;
  visitorName: string;
  documentNumber: string;
  hostResidentName?: string;
  via?: "app" | "llamada";
}) {
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const scheduledTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return registerWalkInVisitCallable({ ...input, date, scheduledTime });
}

export async function markVisitorAsInside(input: {
  visitorId: string;
  tenantId: string;
  previousStatus: VisitorPass["status"];
  /**
   * `L-29`: quién registra el ingreso. Va explícito y no leído del SDK dentro de la función para
   * que la pantalla no pueda omitirlo sin que se note, y la regla exige que sea quien firma la
   * petición: un autor que el cliente elige a su antojo no sostendría nada.
   */
  guardiaUid: string;
}) {
  if (!db) throw new Error("Firebase no esta configurado.");
  if (input.previousStatus !== "scheduled") {
    throw new Error("Solo se puede registrar ingreso para visitantes programados.");
  }
  if (!input.guardiaUid) throw new Error("Falta la sesion de porteria para registrar el ingreso.");

  console.debug("[guard:visitors] update status", {
    tenantId: input.tenantId,
    visitorId: input.visitorId,
    from: input.previousStatus,
    to: "inside",
  });

  await updateDoc(doc(db, "visitorPasses", input.visitorId), {
    status: "inside",
    checkInAt: serverTimestamp(),
    checkInBy: input.guardiaUid,
  });
}

export async function markVisitorAsCompleted(input: {
  visitorId: string;
  tenantId: string;
  previousStatus: VisitorPass["status"];
  /** Si la autorización sigue vigente (larga duración), el pase vuelve a "scheduled"
   * para permitir ingresos repetidos en lugar de cerrarse. */
  reentrable?: boolean;
  /** `L-29`: quién registra la salida. Ver `markVisitorAsInside`. */
  guardiaUid: string;
}) {
  if (!db) throw new Error("Firebase no esta configurado.");
  if (input.previousStatus !== "inside") {
    throw new Error("Solo se puede registrar salida para visitantes en estado Dentro.");
  }
  if (!input.guardiaUid) throw new Error("Falta la sesion de porteria para registrar la salida.");

  const nextStatus = input.reentrable ? "scheduled" : "completed";
  console.debug("[guard:visitors] update status", {
    tenantId: input.tenantId,
    visitorId: input.visitorId,
    from: input.previousStatus,
    to: nextStatus,
  });

  await updateDoc(doc(db, "visitorPasses", input.visitorId), {
    status: nextStatus,
    checkOutAt: serverTimestamp(),
    checkOutBy: input.guardiaUid,
  });
}

export async function addGuardNote(
  passId: string,
  note: { text: string; guardId: string; guardName?: string; imageUrl?: string; storagePath?: string },
): Promise<void> {
  if (!db) throw new Error("Firebase no esta configurado.");
  await updateDoc(doc(db, "visitorPasses", passId), {
    guardNotes: arrayUnion({
      text: note.text,
      createdAt: Timestamp.now(),
      guardId: note.guardId,
      guardName: note.guardName ?? null,
      imageUrl: note.imageUrl ?? null,
      storagePath: note.storagePath ?? null,
    }),
  });
}
