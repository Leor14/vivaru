import {
  type FirestoreError,
  Timestamp,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  deleteField,
  getDocs,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  type QueryConstraint,
} from "firebase/firestore";
import { getDownloadURL, ref } from "firebase/storage";
import { addDoc, deleteDoc, deleteObject, setDoc, updateDoc, uploadBytes, writeBatch } from "@/lib/firebase/guarded-writes";

import { db, storage } from "@/lib/firebase/client";
import type { UnitType } from "@/lib/units/tipos";
import { revokeResidentAccessCallable } from "@/lib/firebase/callables";
import { dominioDe, esDominioInerte, laPuertaExplicaElRechazo, MENSAJE_PUERTA } from "@/lib/buzones/admisibles";
import { ErrorParaElUsuario } from "@/lib/utils/error-handler";
import { isFeatureFlagEnabled } from "@/lib/feature-flags/resolve";
import type { FeatureFlagDoc, FeatureFlagOverridesDoc, GlobalFeatureFlagDoc } from "@/lib/feature-flags/resolve";
import { normalizeTower } from "@/utils/tower";
import { combineDateAndTime, isDateTimeValid, toDateInputValue } from "@/utils/datetimeValidation";
import type { FiscalProfile } from "@/types/domain";
import type { ModuleVariants } from "@/lib/config/module-variants";
import type { CategoriaDeVisitante, HorarioDeIngreso } from "@/features/visitors/frecuente";
import {
  contactosParaGuardar,
  normalizarContactos,
  type ContactoDeEmergencia,
} from "@/features/tenant/contactos-de-emergencia";

export type UnitItem = {
  id: string;
  tenantId: string;
  unitId: string;
  displayName: string;
  tower: string;
  type: UnitType;
  status: "active" | "inactive";
  ownerIds: string[];
  residentIds: string[];
  createdAt: string;
  updatedAt: string;
  reservationExempt?: boolean;
  // ── Copropiedad (PRD-V-PLAT-001 §7.1). Todos aditivos y opcionales: sin
  // coeficiente, el conjunto sigue cobrando plano como siempre. ──────────────
  /** Porcentaje de copropiedad, hasta 6 decimales (D1). Ausente = no participa del reparto. */
  coefficient?: number;
  /** Valor de expensa de la unidad, en la moneda del conjunto. */
  monthlyFeeAmount?: number;
  /** Valor de seguro, si el conjunto lo cobra aparte. */
  insuranceFeeAmount?: number;
  /** Área en m²: base alternativa de reparto y dato del certificado. */
  areaSqm?: number;
  /** A quién se emiten los cargos (id en `people`). Ausente = `ownerIds[0]` (R5). */
  billingResponsiblePersonId?: string;
};

export type PersonItem = {
  id: string;
  tenantId: string;
  fullName: string;
  email: string;
  phone: string;
  documentNumber?: string;
  roleType: "owner_occupant" | "tenant" | "investor" | "other";
  occupancyType: "owner_occupant" | "tenant" | "investor" | "other";
  unitId: string;
  tower: string;
  status: "active" | "inactive";
  /**
   * Uid de la cuenta de acceso, escrito por `provisionResidentTemporaryAccess`
   * cuando se le envía el correo para definir contraseña.
   *
   * **Su ausencia es el indicador de «existe en el padrón pero no puede
   * entrar».** Importar personas NO lo crea —decisión de producto: un archivo
   * puede traer datos viejos o gente que ya no vive ahí, y avisar a 180
   * personas por error no se deshace—. Invitar es un paso posterior y
   * deliberado.
   */
  authUid?: string;
  /**
   * `PRD-V-FEAT-005`. Marca de que este registro se fusionó en otro: **la persona se archiva,
   * no se borra**. Lleva la decisión encima —hacia quién, quién y por qué—, que es lo que hace
   * el archivador de huérfanos: archivar es registrar una decisión, no esconder un documento.
   */
  fusionadaEn?: unknown;
  fusionadaHaciaId?: string;
  fusionadaMotivo?: string;
  createdAt: string;
  updatedAt: string;
};

type PersonRole = PersonItem["roleType"];

function normalizeRoleType(role: unknown): PersonRole {
  if (role === "owner" || role === "resident") return "owner_occupant";
  if (role === "owner_occupant" || role === "tenant" || role === "investor" || role === "other") return role;
  return "other";
}

function shouldAttachToOwners(role: PersonRole) {
  return role === "owner_occupant" || role === "investor";
}

function shouldAttachToResidents(role: PersonRole) {
  return role === "tenant" || role === "other";
}

/** Adjunto de un comunicado (PDF o imagen). El residente lee {url, name}; el resto
 * habilita el repositorio (F2) y el render de imagen. */
export type CommunicationAttachment = {
  url: string;
  name: string;
  path?: string;
  contentType?: string;
  size?: number;
};

export type CommunicationItem = {
  id: string;
  tenantId: string;
  title: string;
  message: string;
  status: "published" | "draft" | "archived" | "scheduled" | "expired";
  /**
   * Lo que le llega al residente en la notificación, en una línea.
   *
   * Opcional a propósito: los comunicados anteriores a agosto de 2026 no lo
   * tienen y no se les inventa nada — `onCommunicationCreated` cae a la frase
   * genérica de siempre cuando falta.
   */
  notificationSummary?: string;
  startsAt?: string;
  endsAt?: string;
  /** Audiencia (VIV-401): "all" (default) o "towers" (segmentado por torre). */
  // "units": dirigido a unidades concretas, sin torre —el aviso de mora de Cartera (`D-1`)—. La
  // pantalla de Comunicaciones no lo elige, pero tiene que conservarlo al editar.
  audience?: "all" | "towers" | "units";
  /** Torres canónicas elegidas (solo display). */
  audienceTowers?: string[];
  /** Unidades resueltas al publicar — el residente filtra por su unitId. */
  audienceUnitIds?: string[];
  // Legacy (un solo PDF). El flujo nuevo usa `attachments`.
  attachmentUrl?: string;
  attachmentName?: string;
  attachments?: CommunicationAttachment[];
  createdBy: string;
  createdAt: string;
  publishedAt?: unknown; // `Timestamp` al leer (`mapDoc` no lo convierte); ver `fechaDePublicacion`.
  /** `L-14`: quién lo archivó y cuándo. Ausente en los anteriores al 20 sep 2026. */
  archivedAt?: unknown;
  archivedBy?: string;
  updatedAt: string;
};

export type ServiceItem = {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  category: "resident_offer" | "third_party";
  serviceType: string;
  providerName: string;
  providerContact: string;
  unitId?: string;
  imageUrl?: string;
  imagePath?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentPath?: string;
  status: "active" | "inactive";
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type ReservationItem = {
  id: string;
  tenantId: string;
  amenityName: string;
  /** `PRD-V-FIX-001` entrega 1.1: el servidor cuenta aforo y cupo por este campo. */
  amenityId?: string;
  unitId: string;
  reservedBy: string;
  date: string;
  startTime: string;
  endTime: string;
  status: "pending" | "approved" | "cancelled";
  paymentConfirmed?: boolean;
  cancellationReason?: string;
  createdAt: string;
};

export type AmenityPhoto = {
  id: string;
  url: string;
  storagePath: string;
  order: number;
};

export type AmenityItem = {
  id: string;
  tenantId: string;
  name: string;
  category: "social" | "sports" | "wellness" | "business" | "other";
  status: "active" | "inactive";
  photos?: AmenityPhoto[];
  // Reservation config
  operatingHoursStart?: string;
  operatingHoursEnd?: string;
  slotDurationMinutes?: number;
  reservationSlots?: string[];
  availableWeekdays?: number[];
  maxReservationsPerSlot?: number;
  maxReservationDurationMinutes?: number;
  maxReservationsPerUnitPerMonth?: number;
  usageRules?: string;
  /** `PRD-V-FIX-001` entrega 2: política por área. `null` o ausente = hereda del conjunto. */
  blockOnDebt?: boolean | null;
  autoApprove?: boolean;
  minAdvanceMinutes?: number;
  createdAt: string;
  updatedAt: string;
};

export type VisitorItem = {
  id: string;
  tenantId: string;
  visitorName: string;
  visitorDocument: string;
  qrCode: string;
  authorizationType: "puntual" | "larga_duracion";
  visitorCategory: CategoriaDeVisitante;
  /** `L-10`: vacío cuando `alcance` es `"conjunto"`. */
  unitId: string;
  /** `L-10` (18 sep 2026): personal del conjunto, sin unidad. Ausente = de una unidad. */
  alcance?: "conjunto";
  /** `L-08b`/`L-10`: días y franja de un frecuente. */
  horario?: HorarioDeIngreso;
  authorizedBy: string;
  startDate: string;
  startTime: string;
  endDate?: string;
  endTime?: string;
  notes?: string;
  status: "active" | "expired" | "cancelled";
  createdAt: string;
};

export type DocumentItem = {
  id: string;
  tenantId: string;
  fileName: string;
  description: string;
  fileUrl: string;
  storagePath: string;
  uploadedBy: string;
  createdAt: string;
  // F0 (carpetas): clasificación y metadatos. Opcionales para compatibilidad con
  // documentos existentes.
  folderId?: string | null;
  category?: DocumentCategory;
  uploadedByName?: string;
  fileSize?: number;
  contentType?: string;
  /** Documento destacado (estrella, estilo Drive). */
  starred?: boolean;
};

/** Taxonomía de categorías de documento (ver plan-documentos-carpetas). */
export type DocumentCategory =
  | "asamblea"
  | "contrato"
  | "plano"
  | "memoria"
  | "financiero"
  | "legal"
  | "comunicado"
  /**
   * `D-2c` · el adjunto de un comunicado DIRIGIDO (a torres o a unidades). Solo-administración:
   * con `comunicado`, cualquier residente lo leía en Documentos aunque el comunicado no fuera
   * para él. Lo elige `categoriaDelAdjuntoDeComunicado`.
   */
  | "comunicado_dirigido"
  | "acuerdo"
  | "comprobante"
  | "reporte"
  /**
   * `PRD-V-FLOW-007` · el informe económico mensual emitido.
   *
   * **Categoría propia y no `financiero` ni `reporte`.** Esas dos llevan dentro
   * comprobantes, históricos de cartera y expedientes —detalle por unidad—, así
   * que abrirlas al residente para publicar el informe abriría también todo eso.
   * Una categoría nueva es la diferencia entre publicar un documento y abrir un
   * cajón.
   *
   * **Nace SOLO-ADMINISTRACIÓN.** La entrega 3 la abre al residente, y entonces
   * hay que moverla de lista **y** tocar la regla de Firestore **a la vez**:
   * separarlas hace que la consulta se rechace entera y la pantalla diga «sin
   * documentos» teniendo varios, que es un fallo que este producto ya tuvo.
   */
  | "informe_mensual"
  | "otro";

/** Colores disponibles para diferenciar carpetas (clave; el mapa hex vive en la UI). */
// "system" es un color reservado para carpetas del sistema; no es seleccionable.
export type DocumentFolderColor = "gray" | "blue" | "green" | "amber" | "purple" | "teal" | "system";

/** Carpeta del repositorio documental (estilo Drive). Solo admin. */
export type DocumentFolder = {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  /** Color para diferenciar la carpeta (default visual: gris si está ausente). */
  color?: DocumentFolderColor;
  /** null = carpeta madre (raíz del tenant). */
  parentId: string | null;
  /** Ruta materializada de ids, p. ej. "rootId/childId". Habilita breadcrumb/subárbol. */
  path: string;
  /** 0 = madre … máx 4 (madre + 4 niveles de subcarpetas). */
  depth: number;
  /** Carpeta gestionada por el sistema (p. ej. "Comunicados"): no se renombra/mueve/elimina. */
  system?: boolean;
  /** Clave estable de la carpeta de sistema (p. ej. "communications"). */
  systemKey?: string;
  createdBy: string;
  createdByName?: string;
  createdAt: string;
  updatedAt?: string;
};

export type ResidentModules = {
  reservations: boolean;
  services: boolean;
  surveys: boolean;
  regulations: boolean;
};

export const DEFAULT_RESIDENT_MODULES: ResidentModules = {
  reservations: true,
  services: true,
  surveys: true,
  regulations: true,
};

export type TenantSettingsItem = {
  tenantId: string;
  tenantName: string;
  tenantDisplayName?: string;
  logoUrl?: string;
  logoPath?: string;
  brandColor: string;
  updatedAt: string;
  reservationPolicy?: {
    blockOnDebt: boolean;
  };
  residentModules?: ResidentModules;
  moduleVariants?: Partial<ModuleVariants>;
  /** Lista canónica de agrupaciones (torres/bloques) del conjunto. */
  agrupaciones?: string[];
  fiscalProfile?: FiscalProfile;
  adminProfile?: {
    uid: string;
    fullName: string;
    avatarId: "avatar-a" | "avatar-b" | "avatar-c" | "avatar-d";
  };
  /** `L-32`: los números de emergencia del conjunto, que leen el residente y la portería. */
  contactosDeEmergencia?: ContactoDeEmergencia[];
};

function assertDb() {
  if (!db) {
    throw new Error("Firebase no esta configurado en este entorno.");
  }

  return db;
}

function assertStorage() {
  if (!storage) {
    throw new Error("Firebase Storage no esta configurado en este entorno.");
  }

  return storage;
}

function toIso(value: unknown) {
  if (!value) return "";
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null && "toDate" in value && typeof (value as { toDate?: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return "";
}

function mapDoc<T>(snapshotId: string, raw: Record<string, unknown>) {
  return {
    id: snapshotId,
    ...raw,
    createdAt: toIso(raw.createdAt),
    updatedAt: toIso(raw.updatedAt),
  } as T;
}

function isMissingIndexError(error: FirestoreError) {
  return error.code === "failed-precondition" && /requires an index/i.test(error.message);
}

function toRealtimeUserError(error: FirestoreError) {
  if (error.code === "permission-denied") {
    return "No tienes permisos para operar este modulo en el tenant actual.";
  }

  if (error.code === "unauthenticated") {
    return "Tu sesion expiro. Inicia sesion nuevamente.";
  }

  if (isMissingIndexError(error)) {
    return "Este listado requiere un indice de Firestore en despliegue. Intenta nuevamente en unos minutos.";
  }

  if (error.code === "invalid-argument") {
    return "Hay datos invalidos en la solicitud. Verifica la informacion ingresada.";
  }

  return "No fue posible cargar la informacion de este modulo. Intenta nuevamente.";
}

function toMutationUserError(error: unknown, fallbackMessage: string) {
  const firestoreError = error as FirestoreError;
  if (firestoreError?.code === "permission-denied") {
    return "No tienes permisos para ejecutar esta accion en el tenant actual.";
  }
  if (firestoreError?.code === "unauthenticated") {
    return "Tu sesion expiro. Inicia sesion nuevamente para continuar.";
  }
  if (firestoreError?.code === "invalid-argument") {
    return "No se pudo procesar la accion por datos invalidos.";
  }
  if (firestoreError?.code === "failed-precondition" && /requires an index/i.test(firestoreError.message)) {
    return "Esta accion depende de un indice de Firestore aun no desplegado.";
  }

  return fallbackMessage;
}

/**
 * `PRD-V-PLAT-006` `CA1` · convierte el `permission-denied` de la puerta en el motivo de `RN-3`.
 *
 * **Solo se llama cuando la escritura YA falló**, así que sus cuatro lecturas no cuestan nada en
 * el camino feliz. Lee lo que el `tenant_admin` sí puede ver —la marca del conjunto y los tres
 * documentos de la bandera— y **nunca** `config/correosDelEquipo`, que D2 le niega.
 *
 * Si algo de esto falla, devuelve `null` y el llamador deja su mensaje de siempre: explicar es un
 * extra, y un extra no puede convertir un error en otro error.
 */
async function motivoDeLaPuertaDeBuzones(tenantId: string | null | undefined, email: string | null | undefined) {
  if (!tenantId) return null;
  try {
    const firestore = assertDb();
    const [tenantSnap, flagSnap, globalSnap, overridesSnap] = await Promise.all([
      getDoc(doc(firestore, "tenants", tenantId)),
      getDoc(doc(firestore, "featureFlags", "producto-puerta-de-buzones")),
      getDoc(doc(firestore, "featureFlags", "_global")),
      getDoc(doc(firestore, "featureFlagOverrides", tenantId)),
    ]);

    const explica = laPuertaExplicaElRechazo({
      conjuntoMarcado: (tenantSnap.data() as { sinClienteDetras?: unknown } | undefined)?.sinClienteDetras === true,
      // La MISMA precedencia que el servidor y que la regla, resuelta por el
      // lector compartido en vez de a mano: kill switches, override, global, default.
      puertaEncendida: isFeatureFlagEnabled("producto-puerta-de-buzones", {
        flag: flagSnap.exists() ? (flagSnap.data() as FeatureFlagDoc) : null,
        global: globalSnap.exists() ? (globalSnap.data() as GlobalFeatureFlagDoc) : null,
        overrides: overridesSnap.exists() ? (overridesSnap.data() as FeatureFlagOverridesDoc) : null,
      }),
      email,
    });
    return explica ? MENSAJE_PUERTA : null;
  } catch {
    return null;
  }
}

/** Envuelve una escritura de `people` para que un rechazo de la puerta se explique. */
async function conMotivoDeLaPuerta<T>(
  operacion: () => Promise<T>,
  contexto: { tenantId: string | null | undefined; email: string | null | undefined },
): Promise<T> {
  try {
    return await operacion();
  } catch (error) {
    if ((error as FirestoreError)?.code !== "permission-denied") throw error;
    const motivo = await motivoDeLaPuertaDeBuzones(contexto.tenantId, contexto.email);
    if (!motivo) throw error;
    throw new ErrorParaElUsuario(motivo);
  }
}

function toDateTimeMutationError(error: unknown, fallbackMessage: string, bufferMinutes: number) {
  const firestoreError = error as FirestoreError;
  if (firestoreError?.code === "permission-denied" || firestoreError?.code === "failed-precondition") {
    return `Fecha y hora invalidas. Debe ser una programacion futura con al menos ${bufferMinutes} minutos de anticipacion.`;
  }

  return toMutationUserError(error, fallbackMessage);
}

function subscribeTenant<T>(
  collectionName: string,
  tenantId: string,
  onData: (items: T[]) => void,
  onError: (message: string) => void,
  orderByField = "createdAt",
) {
  const firestore = assertDb();
  const constraints: QueryConstraint[] = [where("tenantId", "==", tenantId), orderBy(orderByField, "desc")];

  return onSnapshot(
    query(collection(firestore, collectionName), ...constraints),
    (snapshot) => {
      const items = snapshot.docs.map((item) => mapDoc<T>(item.id, item.data() as Record<string, unknown>));
      onData(items);
    },
    (error) => {
      const firestoreError = error as FirestoreError;
      console.error("[firestore][subscribeTenant] query failed", {
        collectionName,
        tenantId,
        orderByField,
        code: firestoreError.code,
        message: firestoreError.message,
      });
      onError(toRealtimeUserError(firestoreError));
    },
  );
}

export function watchUnits(tenantId: string, onData: (items: UnitItem[]) => void, onError: (message: string) => void) {
  const firestore = assertDb();
  return onSnapshot(
    query(collection(firestore, "units"), where("tenantId", "==", tenantId)),
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => mapDoc<UnitItem>(item.id, item.data() as Record<string, unknown>))
        .sort((a, b) => a.displayName.localeCompare(b.displayName));
      onData(items);
    },
    (error) => {
      const firestoreError = error as FirestoreError;
      console.error("[firestore][watchUnits] query failed", {
        collectionName: "units",
        tenantId,
        where: "tenantId == <tenantId>",
        code: firestoreError.code,
        message: firestoreError.message,
      });
      onError(toRealtimeUserError(firestoreError));
    },
  );
}

export async function createUnit(
  tenantId: string,
  userId: string,
  payload: {
    displayName: string;
    tower: string;
    type: UnitItem["type"];
    status: UnitItem["status"];
    coefficient?: number;
    monthlyFeeAmount?: number;
    insuranceFeeAmount?: number;
    areaSqm?: number;
  },
): Promise<{ id: string; unitId: string; displayName: string }> {
  const firestore = assertDb();
  const unitId = payload.displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const created = await addDoc(collection(firestore, "units"), {
    tenantId,
    unitId,
    displayName: payload.displayName,
    // Normalización canónica en el punto de escritura: evita que variantes
    // ("torre 1"/"T1") fragmenten filtros y KPIs (ver src/utils/tower.ts).
    tower: normalizeTower(payload.tower) || payload.tower,
    type: payload.type,
    status: payload.status,
    // Copropiedad (PLAT-001): solo se escribe lo que viene. Un campo ausente
    // significa «no participa», no cero.
    ...(payload.coefficient !== undefined ? { coefficient: payload.coefficient } : {}),
    ...(payload.monthlyFeeAmount !== undefined ? { monthlyFeeAmount: payload.monthlyFeeAmount } : {}),
    ...(payload.insuranceFeeAmount !== undefined ? { insuranceFeeAmount: payload.insuranceFeeAmount } : {}),
    ...(payload.areaSqm !== undefined ? { areaSqm: payload.areaSqm } : {}),
    ownerIds: [],
    residentIds: [],
    createdBy: userId,
    updatedBy: userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { id: created.id, unitId, displayName: payload.displayName };
}

/**
 * Importación masiva de unidades desde CSV.
 * Escribe en lotes de 450 (límite Firestore: 500 ops/batch) para garantizar
 * atomicidad por lote. Si un lote falla, los anteriores ya fueron confirmados
 * — esto es aceptable para importaciones de datos iniciales.
 */
export async function bulkCreateUnits(
  tenantId: string,
  userId: string,
  rows: Array<{
    displayName: string;
    tower: string;
    type: UnitItem["type"];
    status: UnitItem["status"];
  }>,
): Promise<number> {
  const firestore = assertDb();
  const CHUNK = 450;
  let created = 0;

  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK);
    const batch = writeBatch(firestore);

    for (const row of chunk) {
      const unitId = row.displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const ref = doc(collection(firestore, "units"));
      batch.set(ref, {
        tenantId,
        unitId,
        displayName: row.displayName,
        tower: normalizeTower(row.tower) || row.tower,
        type: row.type,
        status: row.status,
        ownerIds: [],
        residentIds: [],
        createdBy: userId,
        updatedBy: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created++;
    }

    await batch.commit();
  }

  return created;
}

export async function bulkCreatePeople(
  tenantId: string,
  userId: string,
  rows: Array<{
    fullName: string;
    email: string;
    phone: string;
    documentNumber?: string;
    roleType: PersonItem["roleType"];
    occupancyType: PersonItem["occupancyType"];
    unitId: string; // doc id de la unidad
    tower: string;
  }>,
): Promise<number> {
  const firestore = assertDb();
  const CHUNK = 200; // cada fila = hasta 2 escrituras (persona + update de unidad)
  let created = 0;

  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK);
    const batch = writeBatch(firestore);

    for (const row of chunk) {
      const ref = doc(collection(firestore, "people"));
      batch.set(ref, {
        tenantId,
        fullName: row.fullName,
        email: row.email,
        phone: row.phone,
        ...(row.documentNumber ? { documentNumber: row.documentNumber } : {}),
        roleType: row.roleType,
        occupancyType: row.occupancyType,
        unitId: row.unitId,
        tower: row.tower,
        status: "active",
        createdBy: userId,
        updatedBy: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (shouldAttachToOwners(row.roleType)) {
        batch.update(doc(firestore, "units", row.unitId), { ownerIds: arrayUnion(ref.id), updatedAt: serverTimestamp(), updatedBy: userId });
      }
      if (shouldAttachToResidents(row.roleType)) {
        batch.update(doc(firestore, "units", row.unitId), { residentIds: arrayUnion(ref.id), updatedAt: serverTimestamp(), updatedBy: userId });
      }
      created++;
    }

    // `PLAT-006` `CA1`, la mitad de la IMPORTACIÓN. Un padrón entra por aquí en
    // lotes, y el lote falla ENTERO: decir «no tienes permiso» sobre doscientas
    // filas no le sirve a nadie. Cuando la puerta explica el rechazo, el mensaje
    // nombra las direcciones CANDIDATAS —las que no son de dominio inerte—, que
    // es lo más que se puede afirmar desde aquí: la lista del equipo no la puede
    // leer el administrador, así que alguna de las nombradas podría ser
    // admisible. Por eso dice «revisa estas» y no «estas están mal».
    try {
      await batch.commit();
    } catch (error) {
      if ((error as FirestoreError)?.code !== "permission-denied") throw error;
      const sospechosas = chunk.map((r) => r.email).filter((e) => !esDominioInerte(dominioDe(e)));
      const motivo = await motivoDeLaPuertaDeBuzones(tenantId, sospechosas[0]);
      if (!motivo) throw error;
      throw new ErrorParaElUsuario(
        `${motivo} Revisa estas ${sospechosas.length} del archivo: ${sospechosas.slice(0, 10).join(", ")}` +
          (sospechosas.length > 10 ? ` y ${sospechosas.length - 10} más.` : "."),
      );
    }
  }

  return created;
}

export async function updateUnit(
  id: string,
  userId: string,
  payload: {
    displayName: string;
    tower: string;
    type: UnitItem["type"];
    status: UnitItem["status"];
    coefficient?: number;
    monthlyFeeAmount?: number;
    insuranceFeeAmount?: number;
    areaSqm?: number;
  },
) {
  const firestore = assertDb();
  const { coefficient, monthlyFeeAmount, insuranceFeeAmount, areaSqm, ...rest } = payload;
  await updateDoc(doc(firestore, "units", id), {
    ...rest,
    tower: normalizeTower(payload.tower) || payload.tower,
    unitId: payload.displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    // Copropiedad (PLAT-001): el formulario siempre manda el juego completo,
    // así que aquí vacío = borrar el valor (deleteField), no ignorarlo. Si se
    // ignorara, un coeficiente mal cargado no se podría quitar nunca.
    coefficient: coefficient !== undefined ? coefficient : deleteField(),
    monthlyFeeAmount: monthlyFeeAmount !== undefined ? monthlyFeeAmount : deleteField(),
    insuranceFeeAmount: insuranceFeeAmount !== undefined ? insuranceFeeAmount : deleteField(),
    areaSqm: areaSqm !== undefined ? areaSqm : deleteField(),
    updatedBy: userId,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteUnit(id: string) {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, "units", id));
}

export function watchPeople(tenantId: string, onData: (items: PersonItem[]) => void, onError: (message: string) => void) {
  const firestore = assertDb();
  return onSnapshot(
    query(collection(firestore, "people"), where("tenantId", "==", tenantId)),
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => {
          const mapped = mapDoc<PersonItem>(item.id, item.data() as Record<string, unknown>);
          const roleType = normalizeRoleType(mapped.roleType);
          return {
            ...mapped,
            roleType,
            occupancyType: normalizeRoleType(mapped.occupancyType ?? mapped.roleType),
          };
        })
        // **Las fusionadas salen del padrón** (`PRD-V-FEAT-005`). Se filtra EN MEMORIA y no en la
        // consulta a propósito: un `where` sobre un campo que casi ningún documento tiene
        // descartaría el padrón entero, que es exactamente cómo la lista de documentos del
        // residente llegó a decir «Sin documentos» teniendo ocho.
        .filter((person) => !person.fusionadaEn)
        .sort((a, b) => a.fullName.localeCompare(b.fullName));
      onData(items);
    },
    (error) => {
      const firestoreError = error as FirestoreError;
      console.error("[firestore][watchPeople] query failed", {
        collectionName: "people",
        tenantId,
        where: "tenantId == <tenantId>",
        code: firestoreError.code,
        message: firestoreError.message,
      });
      onError(toRealtimeUserError(firestoreError));
    },
  );
}

export async function createPerson(
  tenantId: string,
  userId: string,
  payload: Omit<PersonItem, "id" | "tenantId" | "createdAt" | "updatedAt">,
) {
  const firestore = assertDb();
  const created = await conMotivoDeLaPuerta(
    () =>
      addDoc(collection(firestore, "people"), {
        ...payload,
        tenantId,
        createdBy: userId,
        updatedBy: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    { tenantId, email: payload.email },
  );

  if (shouldAttachToOwners(payload.roleType)) {
    await updateDoc(doc(firestore, "units", payload.unitId), {
      ownerIds: arrayUnion(created.id),
      updatedAt: serverTimestamp(),
      updatedBy: userId,
    });
  }

  if (shouldAttachToResidents(payload.roleType)) {
    await updateDoc(doc(firestore, "units", payload.unitId), {
      residentIds: arrayUnion(created.id),
      updatedAt: serverTimestamp(),
      updatedBy: userId,
    });
  }

  return created.id;
}

export async function updatePerson(id: string, userId: string, payload: Partial<PersonItem>) {
  const firestore = assertDb();
  const personRef = doc(firestore, "people", id);
  const previousSnap = await getDoc(personRef);
  const previous = previousSnap.exists() ? (previousSnap.data() as Partial<PersonItem>) : null;

  await conMotivoDeLaPuerta(
    () =>
      updateDoc(doc(firestore, "people", id), {
        ...payload,
        updatedBy: userId,
        updatedAt: serverTimestamp(),
      }),
    // El conjunto sale del documento previo: esta firma no lo recibe. Y el correo
    // que juzga la puerta es el NUEVO, que es el único que la regla mira cuando
    // cambia; si el `payload` no lo trae, la puerta no puede ser la causa.
    { tenantId: (previous as { tenantId?: string } | null)?.tenantId, email: payload.email },
  );

  const previousUnitId = previous?.unitId;
  const previousRole = normalizeRoleType(previous?.roleType);
  const nextUnitId = payload.unitId ?? previousUnitId;
  const nextRole = normalizeRoleType(payload.roleType ?? previousRole);

  if (previousUnitId) {
    const removePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
      updatedBy: userId,
    };
    if (shouldAttachToOwners(previousRole)) {
      removePayload.ownerIds = arrayRemove(id);
    }
    if (shouldAttachToResidents(previousRole)) {
      removePayload.residentIds = arrayRemove(id);
    }
    try {
      await updateDoc(doc(firestore, "units", previousUnitId), removePayload);
    } catch (unitUpdateError) {
      console.warn("[updatePerson] no se pudo desvincular de la unidad anterior", unitUpdateError);
    }
  }

  if (nextUnitId) {
    const addPayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
      updatedBy: userId,
    };
    if (shouldAttachToOwners(nextRole)) {
      addPayload.ownerIds = arrayUnion(id);
    }
    if (shouldAttachToResidents(nextRole)) {
      addPayload.residentIds = arrayUnion(id);
    }
    try {
      await updateDoc(doc(firestore, "units", nextUnitId), addPayload);
    } catch (unitUpdateError) {
      console.warn("[updatePerson] no se pudo vincular a la unidad nueva", unitUpdateError);
    }
  }
}

/**
 * Borra a una persona y, antes, **le cierra el acceso de verdad**.
 *
 * Hasta el 19 de agosto de 2026 esta función borraba un solo documento,
 * `people/{id}`. Pero dar acceso a un residente crea cinco cosas —cuenta de
 * Auth, claim con el `tenantId`, `users/{uid}`, `tenantUsers/{tenantId}_{uid}` y
 * el `authUid` de la ficha— y las cuatro primeras sobrevivían. Como las reglas
 * conceden pertenencia por la **existencia** del documento de membresía y nunca
 * miran su `status`, el residente borrado seguía entrando. Indefinidamente, y
 * con el diálogo de confirmación prometiéndole al administrador lo contrario.
 *
 * **El orden es deliberado: primero se cierra la puerta, después se borra la
 * ficha.** Si la revocación falla, esto lanza y la persona sigue listada —
 * molesto, pero cierto. Al revés dejaría el estado que este arreglo elimina.
 */
export async function deletePerson(id: string) {
  const firestore = assertDb();
  const personRef = doc(firestore, "people", id);
  const personSnap = await getDoc(personRef);
  const person = personSnap.exists() ? (personSnap.data() as Partial<PersonItem>) : null;

  const tenantId = typeof person?.tenantId === "string" ? person.tenantId.trim() : "";
  if (tenantId) {
    // El servidor decide qué hacer con la cuenta: puede no haberla, puede ser de
    // alguien que además pertenece a otro conjunto, o puede ser de un admin — y
    // en ese último caso rechaza, que es lo que queremos.
    await revokeResidentAccessCallable({ tenantId, personId: id });
  }

  if (person?.unitId && person.roleType) {
    const roleType = normalizeRoleType(person.roleType);
    const removePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (shouldAttachToOwners(roleType)) {
      removePayload.ownerIds = arrayRemove(id);
    }
    if (shouldAttachToResidents(roleType)) {
      removePayload.residentIds = arrayRemove(id);
    }
    // Best-effort: si la unidad referenciada no existe (p. ej. registros antiguos
    // cuyo unitId era un slug), no bloquear la eliminación de la persona.
    try {
      await updateDoc(doc(firestore, "units", person.unitId), removePayload);
    } catch (unitUpdateError) {
      console.warn("[deletePerson] no se pudo desvincular de la unidad (continuo con el borrado)", unitUpdateError);
    }
  }

  await deleteDoc(doc(firestore, "people", id));
}

export function watchCommunications(tenantId: string, onData: (items: CommunicationItem[]) => void, onError: (message: string) => void) {
  const firestore = assertDb();
  // Hotfix: avoid relying on composite index (tenantId + createdAt) for production consistency.
  return onSnapshot(
    query(collection(firestore, "communications"), where("tenantId", "==", tenantId)),
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => mapDoc<CommunicationItem>(item.id, item.data() as Record<string, unknown>))
        .sort((a, b) => {
          const aTime = a.createdAt || a.updatedAt || "";
          const bTime = b.createdAt || b.updatedAt || "";
          return bTime.localeCompare(aTime);
        });
      onData(items);
    },
    (error) => onError(error.message),
  );
}

export async function listCommunicationsOnce(tenantId: string) {
  const firestore = assertDb();
  const snapshot = await getDocs(query(collection(firestore, "communications"), where("tenantId", "==", tenantId)));
  return snapshot.docs
    .map((item) => mapDoc<CommunicationItem>(item.id, item.data() as Record<string, unknown>))
    .sort((a, b) => {
      const aTime = a.createdAt || a.updatedAt || "";
      const bTime = b.createdAt || b.updatedAt || "";
      return bTime.localeCompare(aTime);
    });
}

export async function createCommunication(
  tenantId: string,
  userId: string,
  payload: Pick<
    CommunicationItem,
    | "title"
    | "message"
    | "notificationSummary"
    | "status"
    | "startsAt"
    | "endsAt"
    | "attachmentUrl"
    | "attachmentName"
    | "attachments"
    | "audience"
    | "audienceTowers"
    | "audienceUnitIds"
  >,
) {
  const firestore = assertDb();
  // Sin vigencia, `startsAt`/`endsAt` llegan como `undefined` y Firestore rechaza el
  // documento entero: un comunicado sin fechas no se podía crear. Ver `stripUndefined`.
  const ref = await addDoc(collection(firestore, "communications"), {
    // **Todo comunicado nace con audiencia** (`D-2b`, 15 sep 2026). La regla solo deja al
    // residente leer los de `audience: "all"` o los dirigidos a su unidad, y su consulta
    // filtra por esos campos: un comunicado sin `audience` quedaría invisible para todos.
    // Lo que traiga el payload manda; esto solo cubre al que no lo trae.
    audience: "all",
    audienceTowers: [],
    audienceUnitIds: [],
    ...stripUndefined(payload),
    tenantId,
    createdBy: userId,
    publishedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCommunication(id: string, userId: string, payload: Partial<CommunicationItem>) {
  const firestore = assertDb();
  await updateDoc(doc(firestore, "communications", id), {
    ...stripUndefined(payload),
    updatedBy: userId,
    updatedAt: serverTimestamp(),
  });
}

/**
 * **Archiva un comunicado: ya no se borra** (`L-14`, decisión de David del 18 sep 2026 — «se
 * conserva todo»).
 *
 * La administradora pidió que quede registro de lo que se retira. Antes esto era un `deleteDoc`:
 * el comunicado desaparecía con sus adjuntos, sus lecturas (`communicationReads`) quedaban
 * huérfanas y **no quedaba rastro de que hubiera existido** — ni en la pantalla ni en ningún
 * registro que la administración pueda leer.
 *
 * Archivado, el residente deja de verlo (`isStatusVisible` ya excluye `archived`) y la
 * administración conserva el texto, los adjuntos, las lecturas y **quién lo archivó y cuándo**.
 * La regla de Firestore le quitó el `delete` a la administración el mismo día: el único borrado
 * posible es el del superadministrador.
 */
export async function archiveCommunication(id: string, userId: string) {
  const firestore = assertDb();
  await updateDoc(doc(firestore, "communications", id), {
    status: "archived",
    archivedAt: serverTimestamp(),
    archivedBy: userId,
    updatedBy: userId,
    updatedAt: serverTimestamp(),
  });
}

export async function uploadCommunicationAttachment(input: { tenantId: string; file: File }) {
  const appStorage = assertStorage();
  const cleanName = input.file.name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-");
  const storagePath = `tenants/${input.tenantId}/communications/${Date.now()}-${cleanName}`;
  const storageRef = ref(appStorage, storagePath);
  await uploadBytes(storageRef, input.file, { contentType: input.file.type || "application/pdf" });
  const fileUrl = await getDownloadURL(storageRef);
  return { fileUrl, fileName: input.file.name, storagePath };
}

export function watchServices(tenantId: string, onData: (items: ServiceItem[]) => void, onError: (message: string) => void) {
  const firestore = assertDb();
  return onSnapshot(
    query(collection(firestore, "services"), where("tenantId", "==", tenantId)),
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => mapDoc<ServiceItem>(item.id, item.data() as Record<string, unknown>))
        .sort((a, b) => {
          const aTime = a.createdAt || a.updatedAt || "";
          const bTime = b.createdAt || b.updatedAt || "";
          return bTime.localeCompare(aTime);
        });
      onData(items);
    },
    (error) => onError(error.message),
  );
}

/** Resident-safe query — only returns active services (matches Firestore rule for 'resident' role). */
export function watchActiveServices(tenantId: string, onData: (items: ServiceItem[]) => void, onError: (message: string) => void) {
  const firestore = assertDb();
  return onSnapshot(
    query(
      collection(firestore, "services"),
      where("tenantId", "==", tenantId),
      where("status", "==", "active"),
    ),
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => mapDoc<ServiceItem>(item.id, item.data() as Record<string, unknown>))
        .sort((a, b) => {
          const aTime = a.createdAt || a.updatedAt || "";
          const bTime = b.createdAt || b.updatedAt || "";
          return bTime.localeCompare(aTime);
        });
      onData(items);
    },
    (error) => onError(error.message),
  );
}

export async function createService(
  tenantId: string,
  userId: string,
  payload: Pick<ServiceItem, "title" | "description" | "category" | "serviceType" | "providerName" | "providerContact" | "status"> &
    Partial<Pick<ServiceItem, "unitId" | "imageUrl" | "imagePath" | "attachmentUrl" | "attachmentName" | "attachmentPath">>,
) {
  const firestore = assertDb();
  // Strip undefined optional fields — Firestore rejects undefined values
  const clean = Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== undefined));
  await addDoc(collection(firestore, "services"), {
    ...clean,
    tenantId,
    createdBy: userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateService(id: string, userId: string, payload: Partial<ServiceItem>) {
  const firestore = assertDb();
  // Strip undefined optional fields — Firestore rejects undefined values
  const clean = Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== undefined));
  await updateDoc(doc(firestore, "services", id), {
    ...clean,
    updatedBy: userId,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteService(id: string) {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, "services", id));
}

export async function uploadServiceImage(input: { tenantId: string; serviceId: string; file: File }) {
  const appStorage = assertStorage();
  const cleanName = input.file.name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-");
  const storagePath = `tenants/${input.tenantId}/services/${input.serviceId}/cover-${cleanName}`;
  const storageRef = ref(appStorage, storagePath);
  await uploadBytes(storageRef, input.file, { contentType: input.file.type || "image/jpeg" });
  const imageUrl = await getDownloadURL(storageRef);
  return { imageUrl, storagePath };
}

export async function uploadServiceAttachment(input: { tenantId: string; serviceId: string; file: File }) {
  const appStorage = assertStorage();
  const cleanName = input.file.name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-");
  const storagePath = `tenants/${input.tenantId}/services/${input.serviceId}/attachment-${cleanName}`;
  const storageRef = ref(appStorage, storagePath);
  await uploadBytes(storageRef, input.file, { contentType: input.file.type || "application/octet-stream" });
  const attachmentUrl = await getDownloadURL(storageRef);
  return { attachmentUrl, attachmentName: input.file.name, storagePath };
}

export function watchReservations(tenantId: string, onData: (items: ReservationItem[]) => void, onError: (message: string) => void) {
  return subscribeTenant<ReservationItem>("reservations", tenantId, onData, onError, "date");
}

export async function createReservation(
  tenantId: string,
  userId: string,
  payload: Omit<ReservationItem, "id" | "tenantId" | "createdAt">,
) {
  const reservationDateTime = combineDateAndTime(payload.date, payload.startTime);
  if (!reservationDateTime) {
    throw new Error("Debes seleccionar una hora futura.");
  }

  if (!isDateTimeValid(reservationDateTime, "reservation")) {
    throw new Error("La reserva requiere al menos 30 minutos de anticipacion.");
  }

  // `PRD-V-FIX-001` entrega 1.1: sin `amenityId` el servidor no ve esta reserva al
  // contar aforo y cupo, y un residente podía reservar encima.
  if (!payload.amenityId?.trim()) {
    throw new Error("No fue posible identificar el área de la reserva.");
  }

  const firestore = assertDb();
  await addDoc(collection(firestore, "reservations"), {
    ...payload,
    tenantId,
    createdBy: userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateReservation(id: string, userId: string, payload: Partial<ReservationItem>) {
  const firestore = assertDb();
  await updateDoc(doc(firestore, "reservations", id), {
    ...payload,
    updatedBy: userId,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteReservation(id: string) {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, "reservations", id));
}

export function watchAmenities(tenantId: string, onData: (items: AmenityItem[]) => void, onError: (message: string) => void) {
  return subscribeTenant<AmenityItem>("amenities", tenantId, onData, onError);
}

export function generateReservationSlots(start: string, end: string, durationMinutes: number): string[] {
  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);
  const startTotal = (startH ?? 0) * 60 + (startM ?? 0);
  const endTotal = (endH ?? 0) * 60 + (endM ?? 0);
  const slots: string[] = [];
  for (let t = startTotal; t + durationMinutes <= endTotal; t += durationMinutes) {
    const fromH = String(Math.floor(t / 60)).padStart(2, "0");
    const fromM = String(t % 60).padStart(2, "0");
    const toH = String(Math.floor((t + durationMinutes) / 60)).padStart(2, "0");
    const toM = String((t + durationMinutes) % 60).padStart(2, "0");
    slots.push(`${fromH}:${fromM} - ${toH}:${toM}`);
  }
  return slots;
}

export async function createAmenity(
  tenantId: string,
  userId: string,
  payload: Pick<AmenityItem, "name" | "category" | "status"> & Partial<Pick<AmenityItem,
    "operatingHoursStart" | "operatingHoursEnd" | "slotDurationMinutes" |
    "availableWeekdays" | "maxReservationsPerSlot" | "maxReservationDurationMinutes" |
    "maxReservationsPerUnitPerMonth" | "usageRules" | "blockOnDebt" | "autoApprove" | "minAdvanceMinutes">>,
) {
  if (!tenantId?.trim()) {
    throw new Error("No se pudo identificar el tenant para crear la amenidad.");
  }

  const firestore = assertDb();
  const { operatingHoursStart, operatingHoursEnd, slotDurationMinutes, ...rest } = payload;
  const reservationSlots =
    operatingHoursStart && operatingHoursEnd && slotDurationMinutes
      ? generateReservationSlots(operatingHoursStart, operatingHoursEnd, slotDurationMinutes)
      : undefined;
  try {
    const docRef = await addDoc(collection(firestore, "amenities"), {
      ...rest,
      ...(operatingHoursStart !== undefined && { operatingHoursStart }),
      ...(operatingHoursEnd !== undefined && { operatingHoursEnd }),
      ...(slotDurationMinutes !== undefined && { slotDurationMinutes }),
      ...(reservationSlots !== undefined && { reservationSlots }),
      tenantId,
      createdBy: userId,
      updatedBy: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    throw new Error(toMutationUserError(error, "No fue posible crear la amenidad."));
  }
}

export async function updateAmenity(id: string, userId: string, payload: Partial<AmenityItem>) {
  const firestore = assertDb();
  try {
    const { operatingHoursStart, operatingHoursEnd, slotDurationMinutes, ...rest } = payload;
    const reservationSlots =
      operatingHoursStart && operatingHoursEnd && slotDurationMinutes
        ? generateReservationSlots(operatingHoursStart, operatingHoursEnd, slotDurationMinutes)
        : undefined;
    // Firestore rechaza `undefined`. Un campo en undefined significa "limpiarlo":
    // se convierte a deleteField() para no romper el guardado (p. ej. usageRules vacío).
    const sanitizedRest: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(rest)) {
      sanitizedRest[key] = value === undefined ? deleteField() : value;
    }
    await updateDoc(doc(firestore, "amenities", id), {
      ...sanitizedRest,
      ...(operatingHoursStart !== undefined && { operatingHoursStart }),
      ...(operatingHoursEnd !== undefined && { operatingHoursEnd }),
      ...(slotDurationMinutes !== undefined && { slotDurationMinutes }),
      reservationSlots: reservationSlots ?? deleteField(),
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    throw new Error(toMutationUserError(error, "No fue posible actualizar la amenidad."));
  }
}

export async function deleteAmenity(id: string) {
  const firestore = assertDb();
  try {
    await deleteDoc(doc(firestore, "amenities", id));
  } catch (error) {
    throw new Error(toMutationUserError(error, "No fue posible eliminar la amenidad."));
  }
}

// ─── Helpers (private) ───────────────────────────────────────────────────────

function genId(): string {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

async function compressImageFile(file: File, maxWidth = 800, quality = 0.8): Promise<Blob> {
  if (typeof window === "undefined") return file;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { resolve(file); return; }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((blob) => { resolve(blob ?? file); }, "image/jpeg", quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

// ─── Amenity photos ───────────────────────────────────────────────────────────

export async function uploadAmenityPhoto(
  tenantId: string,
  amenityId: string,
  file: File,
): Promise<AmenityPhoto> {
  const appStorage = assertStorage();
  const compressed = await compressImageFile(file);
  const cleanName = file.name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-");
  const storagePath = `tenants/${tenantId}/amenity-photos/${amenityId}/${Date.now()}-${cleanName}`;
  const storageRef = ref(appStorage, storagePath);
  await uploadBytes(storageRef, compressed, { contentType: "image/jpeg" });
  const url = await getDownloadURL(storageRef);
  return { id: genId(), url, storagePath, order: 0 };
}

export async function deleteAmenityPhoto(
  amenityId: string,
  photo: AmenityPhoto,
  remainingPhotos: AmenityPhoto[],
): Promise<void> {
  const firestore = assertDb();
  const appStorage = assertStorage();
  try {
    await deleteObject(ref(appStorage, photo.storagePath));
  } catch {
    // If file was already deleted in Storage, continue to clean Firestore
  }
  const renumbered = remainingPhotos.map((p, i) => ({ ...p, order: i }));
  await updateDoc(doc(firestore, "amenities", amenityId), {
    photos: renumbered,
    updatedAt: serverTimestamp(),
  });
}

export async function reorderAmenityPhotos(
  amenityId: string,
  photos: AmenityPhoto[],
): Promise<void> {
  const firestore = assertDb();
  await updateDoc(doc(firestore, "amenities", amenityId), {
    photos,
    updatedAt: serverTimestamp(),
  });
}

export async function disableAmenityAndCancelFutureReservations(input: {
  amenityName: string;
  amenityId: string;
  tenantId: string;
  userId: string;
}) {
  const firestore = assertDb();
  const today = toDateInputValue(new Date());

  await updateAmenity(input.amenityId, input.userId, { status: "inactive" });

  const futureReservations = await getDocs(
    query(
      collection(firestore, "reservations"),
      where("tenantId", "==", input.tenantId),
      where("amenityName", "==", input.amenityName),
      where("date", ">=", today),
    ),
  );

  const batch = writeBatch(firestore);
  futureReservations.docs.forEach((reservationDoc) => {
    batch.update(reservationDoc.ref, {
      status: "cancelled",
      cancellationReason: "Amenidad deshabilitada por administración",
      updatedBy: input.userId,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();

  return { affectedReservations: futureReservations.size };
}

export function watchVisitors(tenantId: string, onData: (items: VisitorItem[]) => void, onError: (message: string) => void) {
  return subscribeTenant<VisitorItem>("visitorAuthorizations", tenantId, onData, onError);
}

// Firestore rechaza `undefined` (getFirestore sin ignoreUndefinedProperties).
// Quita los campos undefined antes de escribir (p. ej. endTime/notes vacíos en
// autorizaciones "puntual").
function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>;
}

export async function createVisitor(
  tenantId: string,
  userId: string,
  payload: Omit<VisitorItem, "id" | "tenantId" | "createdAt">,
  unitInfo?: { unitLabel: string; tower: string; unit: string },
) {
  const visitorDateTime = combineDateAndTime(payload.startDate, payload.startTime);
  if (!visitorDateTime) {
    throw new Error("Debes seleccionar una hora futura.");
  }

  if (!isDateTimeValid(visitorDateTime, "visitor")) {
    throw new Error("La visita debe registrarse con al menos 15 minutos de anticipacion.");
  }

  try {
    const firestore = assertDb();
    const createdAuthorization = await addDoc(collection(firestore, "visitorAuthorizations"), {
      ...stripUndefined(payload),
      tenantId,
      createdBy: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Label/torre/unidad reales de la unidad (no derivados del doc id). **El personal del conjunto
    // no tiene unidad** (`L-10`): `unitId` vacío, que la migración de claves trata como «sin clave»
    // (`planificarDocumento`), y nada de fabricar una etiqueta.
    const delConjunto = payload.alcance === "conjunto";
    const unitLabel = delConjunto ? "" : unitInfo?.unitLabel || payload.unitId;
    await addDoc(collection(firestore, "visitorPasses"), {
      tenantId,
      unitId: delConjunto ? "" : payload.unitId,
      unitLabel,
      visitorName: payload.visitorName,
      documentNumber: payload.visitorDocument,
      qrCodeValue: payload.qrCode,
      hostResidentName: payload.authorizedBy,
      tower: delConjunto ? "-" : unitInfo?.tower || "-",
      unit: delConjunto ? "-" : unitInfo?.unit || unitLabel,
      date: payload.startDate,
      scheduledTime: `${payload.startDate}T${payload.startTime}:00`,
      status: "scheduled",
      authorizationType: payload.authorizationType,
      validFrom: payload.startDate,
      validUntil: payload.authorizationType === "larga_duracion" ? payload.endDate || payload.startDate : payload.startDate,
      // `L-10`: la categoría y el horario se guardaban en la autorización y NO llegaban al pase,
      // que es lo único que lee la portería.
      visitorCategory: payload.visitorCategory,
      ...(payload.horario ? { horario: payload.horario } : {}),
      ...(delConjunto ? { alcance: "conjunto" } : {}),
      checkInAt: null,
      checkOutAt: null,
      sourceAuthorizationId: createdAuthorization.id,
      createdBy: userId,
      createdByName: payload.authorizedBy,
      residentName: payload.authorizedBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    throw new Error(toDateTimeMutationError(error, "No fue posible crear el visitante.", 15));
  }
}

export async function updateVisitor(
  id: string,
  userId: string,
  payload: Partial<VisitorItem>,
  unitInfo?: { unitLabel: string; tower: string; unit: string },
) {
  const firestore = assertDb();
  await updateDoc(doc(firestore, "visitorAuthorizations", id), {
    ...stripUndefined(payload),
    // `stripUndefined` quitaría estos dos, y pasar de «conjunto» a «unidad» o quitar el horario
    // dejaría el valor viejo en la autorización.
    ...("horario" in payload ? { horario: payload.horario ?? deleteField() } : {}),
    ...("alcance" in payload ? { alcance: payload.alcance ?? deleteField() } : {}),
    updatedBy: userId,
    updatedAt: serverTimestamp(),
  });

  // Re-sincroniza el pase operativo vinculado (datos descriptivos y de vigencia),
  // preservando el estado operativo (status / checkInAt / checkOutAt).
  const passesSnap = await getDocs(
    query(collection(firestore, "visitorPasses"), where("sourceAuthorizationId", "==", id)),
  );
  if (passesSnap.empty) return;

  const passUpdate: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (payload.visitorName !== undefined) passUpdate.visitorName = payload.visitorName;
  if (payload.visitorDocument !== undefined) passUpdate.documentNumber = payload.visitorDocument;
  if (payload.qrCode !== undefined) passUpdate.qrCodeValue = payload.qrCode;
  if (payload.authorizedBy !== undefined) {
    passUpdate.hostResidentName = payload.authorizedBy;
    passUpdate.residentName = payload.authorizedBy;
    passUpdate.createdByName = payload.authorizedBy;
  }
  if (payload.unitId !== undefined) passUpdate.unitId = payload.unitId;
  // `L-10`: los tres campos nuevos del pase se resincronizan como los demás.
  if (payload.visitorCategory !== undefined) passUpdate.visitorCategory = payload.visitorCategory;
  if ("horario" in payload) passUpdate.horario = payload.horario ?? deleteField();
  if ("alcance" in payload) {
    passUpdate.alcance = payload.alcance ?? deleteField();
    if (payload.alcance === "conjunto") {
      passUpdate.unitId = "";
      passUpdate.unitLabel = "";
      passUpdate.tower = "-";
      passUpdate.unit = "-";
    }
  }
  // `L-08b`: cancelar la autorización revoca el pase. Antes el estado de la autorización no bajaba
  // al pase, y la portería seguía dejando entrar a quien la administración había cancelado.
  const revocar = payload.status === "cancelled";
  if (unitInfo && payload.alcance !== "conjunto") {
    passUpdate.unitLabel = unitInfo.unitLabel;
    passUpdate.tower = unitInfo.tower;
    passUpdate.unit = unitInfo.unit;
  }
  if (payload.authorizationType !== undefined) {
    passUpdate.authorizationType = payload.authorizationType;
    passUpdate.validUntil =
      payload.authorizationType === "larga_duracion"
        ? payload.endDate || payload.startDate || null
        : payload.startDate || null;
  }
  if (payload.startDate !== undefined) {
    passUpdate.date = payload.startDate;
    passUpdate.validFrom = payload.startDate;
    if (payload.startTime !== undefined) {
      passUpdate.scheduledTime = `${payload.startDate}T${payload.startTime}:00`;
    }
  }

  await Promise.all(
    passesSnap.docs.map((d) => updateDoc(d.ref, revocar ? { ...passUpdate, ...camposDeRevocacion(d.data().status, userId) } : passUpdate)),
  );
}

/**
 * Lo que se escribe en un pase al revocarlo (`L-08b`, 18 sep 2026). Si la persona está DENTRO no
 * cambia de estado —la portería tiene que poder registrar su salida—, pero queda `cancelledAt` y
 * al salir ya no vuelve a quedar habilitado. Uno terminado o ya revocado no se toca.
 */
function camposDeRevocacion(estadoActual: unknown, userId: string): Record<string, unknown> {
  if (estadoActual === "completed" || estadoActual === "cancelled") return {};
  return {
    ...(estadoActual === "inside" ? {} : { status: "cancelled" }),
    cancelledAt: serverTimestamp(),
    cancelledBy: userId,
  };
}

/** `L-08b`: la administración revoca un pase —el de un frecuente del residente, p. ej.— sin borrarlo. */
export async function revocarPase(passId: string, estadoActual: string, userId: string) {
  const campos = camposDeRevocacion(estadoActual, userId);
  if (Object.keys(campos).length === 0) return;
  const firestore = assertDb();
  await updateDoc(doc(firestore, "visitorPasses", passId), { ...campos, updatedAt: serverTimestamp() });
}

/**
 * Borra la autorización **y revoca sus pases** (`L-08b`, 18 sep 2026). Solo borraba la
 * autorización, y la portería —que lee `visitorPasses`— seguía dejando entrar al visitante. El pase
 * se conserva revocado: es el registro de que existió.
 */
export async function deleteVisitor(id: string, userId: string) {
  const firestore = assertDb();
  const passesSnap = await getDocs(
    query(collection(firestore, "visitorPasses"), where("sourceAuthorizationId", "==", id)),
  );
  await Promise.all(
    passesSnap.docs.map((d) => {
      const campos = camposDeRevocacion(d.data().status, userId);
      return Object.keys(campos).length ? updateDoc(d.ref, { ...campos, updatedAt: serverTimestamp() }) : null;
    }),
  );
  await deleteDoc(doc(firestore, "visitorAuthorizations", id));
}

export function watchDocuments(tenantId: string, onData: (items: DocumentItem[]) => void, onError: (message: string) => void) {
  const firestore = assertDb();
  return onSnapshot(
    query(collection(firestore, "documents"), where("tenantId", "==", tenantId)),
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => mapDoc<DocumentItem>(item.id, item.data() as Record<string, unknown>))
        .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
      onData(items);
    },
    (error) => {
      const firestoreError = error as FirestoreError;
      onError(toRealtimeUserError(firestoreError));
    },
  );
}

export async function uploadDocumentForTenant(input: {
  tenantId: string;
  userId: string;
  userName?: string;
  file: File;
  description: string;
  category: DocumentCategory;
  folderId?: string | null;
}) {
  const firestore = assertDb();
  const appStorage = assertStorage();

  const cleanName = input.file.name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-");
  const storagePath = `tenants/${input.tenantId}/documents/${Date.now()}-${cleanName}`;
  const storageRef = ref(appStorage, storagePath);

  await uploadBytes(storageRef, input.file);
  const fileUrl = await getDownloadURL(storageRef);

  await addDoc(collection(firestore, "documents"), {
    tenantId: input.tenantId,
    fileName: input.file.name,
    description: input.description,
    fileUrl,
    storagePath,
    uploadedBy: input.userId,
    uploadedByName: input.userName ?? "",
    category: input.category,
    folderId: input.folderId ?? null,
    fileSize: input.file.size,
    contentType: input.file.type || "",
    createdBy: input.userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/** Crea un registro en `documents` referenciando un archivo YA subido (sin volver a
 * subirlo). Lo usa el repositorio de adjuntos de comunicaciones. */
export async function createDocumentRecord(input: {
  tenantId: string;
  userId: string;
  userName?: string;
  fileName: string;
  fileUrl: string;
  storagePath: string;
  contentType?: string;
  fileSize?: number;
  category: DocumentCategory;
  description?: string;
  source?: string;
  sourceId?: string;
  folderId?: string | null;
}) {
  const firestore = assertDb();
  await addDoc(collection(firestore, "documents"), {
    tenantId: input.tenantId,
    fileName: input.fileName,
    description: input.description ?? "",
    fileUrl: input.fileUrl,
    storagePath: input.storagePath,
    uploadedBy: input.userId,
    uploadedByName: input.userName ?? "",
    category: input.category,
    folderId: input.folderId ?? null,
    fileSize: input.fileSize ?? 0,
    contentType: input.contentType ?? "",
    source: input.source ?? null,
    sourceId: input.sourceId ?? null,
    createdBy: input.userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDocumentItem(input: { documentId: string; storagePath: string }) {
  const firestore = assertDb();
  const appStorage = assertStorage();

  await deleteDoc(doc(firestore, "documents", input.documentId));
  if (input.storagePath) {
    await deleteObject(ref(appStorage, input.storagePath));
  }
}

/** Carpetas del repositorio (realtime). Solo lectura; la creación va por Cloud Function. */
export function watchDocumentFolders(
  tenantId: string,
  onData: (items: DocumentFolder[]) => void,
  onError: (message: string) => void,
) {
  const firestore = assertDb();
  return onSnapshot(
    query(collection(firestore, "documentFolders"), where("tenantId", "==", tenantId)),
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => mapDoc<DocumentFolder>(item.id, item.data() as Record<string, unknown>))
        .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      onData(items);
    },
    (error) => {
      const firestoreError = error as FirestoreError;
      onError(toRealtimeUserError(firestoreError));
    },
  );
}

/** Asigna (o quita, con null) la carpeta de un documento. */
export async function setDocumentFolder(input: { documentId: string; folderId: string | null }) {
  const firestore = assertDb();
  await updateDoc(doc(firestore, "documents", input.documentId), {
    folderId: input.folderId,
    updatedAt: serverTimestamp(),
  });
}

/** Marca o desmarca un documento como destacado (estrella). */
export async function setDocumentStarred(input: { documentId: string; starred: boolean }) {
  const firestore = assertDb();
  await updateDoc(doc(firestore, "documents", input.documentId), {
    starred: input.starred,
    updatedAt: serverTimestamp(),
  });
}

export function watchTenantSettings(
  tenantId: string,
  onData: (item: TenantSettingsItem | null) => void,
  onError: (message: string) => void,
) {
  const firestore = assertDb();
  return onSnapshot(
    doc(firestore, "tenantSettings", tenantId),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data() as Record<string, unknown>;
      const rawModules = typeof data.residentModules === "object" && data.residentModules
        ? (data.residentModules as Record<string, unknown>)
        : null;
      onData({
        tenantId,
        tenantName: typeof data.tenantName === "string" ? data.tenantName : "",
        tenantDisplayName: typeof data.tenantDisplayName === "string" ? data.tenantDisplayName : undefined,
        logoUrl: typeof data.logoUrl === "string" ? data.logoUrl : undefined,
        logoPath: typeof data.logoPath === "string" ? data.logoPath : undefined,
        brandColor: typeof data.brandColor === "string" ? data.brandColor : "#0b3c5d",
        updatedAt: toIso(data.updatedAt),
        residentModules: rawModules
          ? {
              reservations: rawModules.reservations !== false,
              services: rawModules.services !== false,
              surveys: rawModules.surveys !== false,
              regulations: rawModules.regulations !== false,
            }
          : undefined,
        // `L-32`. **Este normalizador arma el objeto campo por campo**, como el de los pases: un
        // campo que no se nombre aquí se guarda en la base y NO llega a ninguna pantalla.
        contactosDeEmergencia: normalizarContactos(data.contactosDeEmergencia),
        agrupaciones: Array.isArray(data.agrupaciones)
          ? (data.agrupaciones as unknown[]).filter((v): v is string => typeof v === "string" && v.trim().length > 0)
          : undefined,
        fiscalProfile:
          typeof data.fiscalProfile === "object" && data.fiscalProfile
            ? (() => {
                const fp = data.fiscalProfile as Record<string, unknown>;
                const country = fp.country;
                return {
                  taxId: typeof fp.taxId === "string" ? fp.taxId : undefined,
                  legalName: typeof fp.legalName === "string" ? fp.legalName : undefined,
                  address: typeof fp.address === "string" ? fp.address : undefined,
                  country:
                    country === "EC" || country === "CO" || country === "MX" ? country : undefined,
                  voucherSeriesPrefix:
                    typeof fp.voucherSeriesPrefix === "string" ? fp.voucherSeriesPrefix : undefined,
                  dataRetentionMonths:
                    typeof fp.dataRetentionMonths === "number" ? fp.dataRetentionMonths : undefined,
                };
              })()
            : undefined,
        adminProfile:
          typeof data.adminProfile === "object" && data.adminProfile
            ? {
                uid: String((data.adminProfile as Record<string, unknown>).uid ?? ""),
                fullName: String((data.adminProfile as Record<string, unknown>).fullName ?? ""),
                avatarId:
                  ((data.adminProfile as Record<string, unknown>).avatarId as
                    | "avatar-a"
                    | "avatar-b"
                    | "avatar-c"
                    | "avatar-d") ?? "avatar-a",
              }
            : undefined,
      });
    },
    (error) => onError(error.message),
  );
}

export async function uploadTenantLogo(input: { tenantId: string; file: File }) {
  const appStorage = assertStorage();
  const ext = input.file.name.split(".").pop()?.toLowerCase() ?? "png";
  const storagePath = `tenants/${input.tenantId}/branding/logo.${ext}`;
  const storageRef = ref(appStorage, storagePath);
  await uploadBytes(storageRef, input.file);
  const fileUrl = await getDownloadURL(storageRef);
  return { fileUrl, storagePath };
}

export function validateTenantLogoFile(file: File) {
  const allowedMimeTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
  const maxBytes = 1_200_000;

  if (!allowedMimeTypes.includes(file.type)) {
    return "Formato invalido. Usa PNG, JPG, JPEG o WEBP.";
  }

  if (file.size > maxBytes) {
    return "El archivo supera 1.2MB. Elige un logo mas liviano.";
  }

  return null;
}

export async function deleteTenantLogoByPath(storagePath: string) {
  const appStorage = assertStorage();
  await deleteObject(ref(appStorage, storagePath));
}

export async function saveTenantSettings(
  tenantId: string,
  userId: string,
  payload: {
    tenantName: string;
    tenantDisplayName?: string;
    logoUrl?: string | null;
    logoPath?: string | null;
    brandColor: string;
  },
) {
  const firestore = assertDb();
  await setDoc(
    doc(firestore, "tenantSettings", tenantId),
    {
      tenantId,
      ...payload,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true },
  );
}

/**
 * Guarda los números de emergencia del conjunto (`L-32`).
 *
 * Merge, como los demás escritores de `tenantSettings`, y **con `tenantId` dentro**: la regla exige
 * que el documento resultante lo lleve. La lista llega ya validada de la pantalla; aquí solo se
 * limpia lo que quedó a medias (`contactosParaGuardar`).
 */
export async function saveContactosDeEmergencia(
  tenantId: string,
  userId: string,
  contactos: ReadonlyArray<Partial<ContactoDeEmergencia>>,
) {
  const firestore = assertDb();
  await setDoc(
    doc(firestore, "tenantSettings", tenantId),
    {
      tenantId,
      contactosDeEmergencia: contactosParaGuardar(contactos),
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

/**
 * Guarda la lista canónica de agrupaciones (torres/bloques) del conjunto.
 * La lista llega ya normalizada con `normalizeTower` — aquí solo se persiste.
 */
export async function saveAgrupaciones(tenantId: string, userId: string, agrupaciones: string[]) {
  const firestore = assertDb();
  await setDoc(
    doc(firestore, "tenantSettings", tenantId),
    {
      tenantId,
      agrupaciones,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function saveFiscalProfile(
  tenantId: string,
  userId: string,
  profile: FiscalProfile,
) {
  const firestore = assertDb();
  await setDoc(
    doc(firestore, "tenantSettings", tenantId),
    {
      tenantId,
      fiscalProfile: {
        taxId: profile.taxId?.trim() || null,
        legalName: profile.legalName?.trim() || null,
        address: profile.address?.trim() || null,
        country: profile.country ?? null,
        voucherSeriesPrefix: profile.voucherSeriesPrefix?.trim() || null,
        dataRetentionMonths:
          typeof profile.dataRetentionMonths === "number" ? profile.dataRetentionMonths : null,
      },
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function seedTenantOperationalData(tenantId: string, userId: string) {
  const firestore = assertDb();
  const batch = writeBatch(firestore);

  const units = [
    { id: "u-t1-101", displayName: "T1-101", tower: "T1", type: "apartment" as const },
    { id: "u-t1-102", displayName: "T1-102", tower: "T1", type: "apartment" as const },
    { id: "u-t2-503", displayName: "T2-503", tower: "T2", type: "apartment" as const },
  ];

  for (const unit of units) {
    batch.set(
      doc(firestore, "units", unit.id),
      {
        tenantId,
        unitId: unit.id,
        displayName: unit.displayName,
        tower: unit.tower,
        type: unit.type,
        status: "active",
        ownerIds: [],
        residentIds: [],
        createdBy: userId,
        updatedBy: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }

  const people = [
    {
      id: "p-owner-1",
      fullName: "Marta Velasquez",
      email: "marta.owner@demo.co",
      phone: "3001112233",
      roleType: "owner_occupant",
      occupancyType: "owner_occupant",
      unitId: "u-t1-101",
      tower: "T1",
    },
    {
      id: "p-resident-1",
      fullName: "Jorge Pardo",
      email: "jorge.resident@demo.co",
      phone: "3002223344",
      roleType: "other",
      occupancyType: "other",
      unitId: "u-t1-101",
      tower: "T1",
    },
    {
      id: "p-tenant-1",
      fullName: "Laura Melo",
      email: "laura.tenant@demo.co",
      phone: "3003334455",
      roleType: "tenant",
      occupancyType: "tenant",
      unitId: "u-t2-503",
      tower: "T2",
    },
  ] as const;

  for (const person of people) {
    batch.set(
      doc(firestore, "people", person.id),
      {
        tenantId,
        fullName: person.fullName,
        email: person.email,
        phone: person.phone,
        roleType: person.roleType,
        unitId: person.unitId,
        tower: person.tower,
        status: "active",
        createdBy: userId,
        updatedBy: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }

  batch.set(
    doc(firestore, "communications", "com-seed-1"),
    {
      tenantId,
      title: "Inspeccion de red hidraulica",
      message: "El viernes de 8:00 a.m. a 12:00 m. habra inspeccion en torres T1 y T2.",
      status: "published",
      createdBy: userId,
      publishedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  batch.set(
    doc(firestore, "reservations", "res-seed-1"),
    {
      tenantId,
      amenityName: "Salon social",
      unitId: "u-t1-101",
      reservedBy: "Jorge Pardo",
      date: "2026-03-25",
      startTime: "18:00",
      endTime: "21:00",
      status: "approved",
      createdBy: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  batch.set(
    doc(firestore, "visitorAuthorizations", "vis-seed-1"),
    {
      tenantId,
      visitorName: "Carlos Ortega",
      authorizationType: "puntual",
      visitorCategory: "familiar",
      unitId: "u-t1-101",
      authorizedBy: "Jorge Pardo",
      startDate: "2026-03-13",
      endDate: "2026-03-13",
      status: "active",
      notes: "Ingreso por porteria 1",
      createdBy: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  batch.set(
    doc(firestore, "documents", "doc-seed-1"),
    {
      tenantId,
      fileName: "Reglamento-Convivencia-2026.pdf",
      description: "Version actualizada aprobada en consejo de administración.",
      fileUrl: "https://example.com/reglamento-convivencia.pdf",
      storagePath: "",
      uploadedBy: userId,
      createdBy: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  batch.set(
    doc(firestore, "tenantSettings", tenantId),
    {
      tenantId,
      tenantName: "Conjunto Residencial Santa Maria",
      tenantDisplayName: "Santa Maria",
      brandColor: "#0b3c5d",
      updatedBy: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  await batch.commit();
}
