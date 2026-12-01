"use client";

import { useEffect, useState } from "react";
import { normalizarConcepto } from "@/lib/finanzas/conceptos-de-cargo";
import { doc, increment, serverTimestamp } from "firebase/firestore";
import { updateDoc, writeBatch } from "@/lib/firebase/guarded-writes";

import { db } from "@/lib/firebase/client";
import { codigoDeConcepto } from "@/lib/finanzas/conceptos-de-cargo";
import { createTenantDocument, subscribeTenantCollection } from "@/lib/firebase/realtime-helpers";
import type { BillingCampaign, BillingConcept, BillingStatement } from "@/types/domain";
import { toDateInputValue } from "@/utils/datetimeValidation";

/** Conceptos de cobro (best practice PH). El primero es el default. */
export const BILLING_CONCEPTS: { value: BillingConcept; label: string }[] = [
  { value: "administracion", label: "Mantenimiento y Administración" },
  { value: "extraordinaria", label: "Cuota extraordinaria" },
  { value: "multa", label: "Multa / sanción" },
  { value: "reparacion", label: "Reparación / daño" },
  { value: "interes_mora", label: "Interés de mora" },
  { value: "parqueadero", label: "Parqueadero / amenidad" },
  { value: "vigilancia", label: "Vigilancia / seguridad" },
  { value: "otro", label: "Otro" },
];

/**
 * El rótulo de un concepto de cobro.
 *
 * **Antes caía EN SILENCIO a «Mantenimiento y Administración» ante cualquier clave desconocida**, y
 * en producción hay un cobro de parqueadero de $80.000 que lo disparaba: lleva
 * `concept: "Parqueadero"` —la etiqueta donde va la clave— y el catálogo la tiene como
 * `parqueadero`. **Fallaba por una letra**, y la pantalla afirmaba que un parqueadero era
 * administración. Un fallo que se disimula a sí mismo dura años: es el mismo modo en que diez
 * estados llegaron a acumularse sin traducir.
 *
 * Dos cambios, y los dos importan:
 *
 * 1. **Se busca con la clave normalizada**, así que «Parqueadero» encuentra su etiqueta de verdad.
 * 2. **Un concepto presente pero desconocido YA NO se disfraza de administración: se enseña tal
 *    cual.** Es lo que ya hace `getTicketTypeLabel` con los tipos de PQRS — feo a propósito, para
 *    que se vea y se corrija en vez de quedarse escondido durante meses.
 *
 * **Un cobro SIN concepto sigue siendo administración**, y eso no es una excepción: es el valor por
 * defecto documentado del campo, y hoy lo son 30 de los 221 cobros de producción.
 */
export function billingConceptLabel(concept?: string): string {
  const clave = normalizarConcepto(concept);
  if (!clave) return "Mantenimiento y Administración";
  return BILLING_CONCEPTS.find((c) => c.value === clave)?.label ?? concept!.trim();
}

export function useBillingStatements(tenantId?: string, unitId?: string) {
  const [items, setItems] = useState<BillingStatement[]>([]);
  const [loading, setLoading] = useState(Boolean(tenantId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tenantId || !db) {
      return;
    }

    if (process.env.NODE_ENV !== "production") {
      console.info("billing:query:refetch:start", { tenantId, unitId: unitId ?? null });
    }

    const unsub = subscribeTenantCollection<BillingStatement>(
      "billingStatements",
      tenantId,
      (data) => {
        if (process.env.NODE_ENV !== "production") {
          console.info("billing:query:refetch:success", { tenantId, count: data.length });
        }
        setItems(data);
        setError(null);
        setLoading(false);
      },
      (message) => {
        console.error("[admin-dashboard:billingStatements]", { tenantId, message });
        setError(message);
        setLoading(false);
      },
      {
        orderByField: "period",
        orderDirection: "desc",
        equals: unitId ? [{ field: "unitId", value: unitId }] : undefined,
      },
    );

    return () => {
      if (unsub) unsub();
    };
  }, [tenantId, unitId]);

  if (!tenantId) {
    return { items: [], loading: false, error: null };
  }

  if (!db) return { items: [], loading: false, error: "Firebase no esta configurado." };

  return { items, loading, error };
}

export async function createBillingStatement(input: {
  tenantId: string;
  userId: string;
  unitId: string;
  unitLabel: string;
  period: string;
  amount: number;
  paymentAmount: number;
  balance: number;
  dueDate?: string;
  concept?: BillingConcept;
  campaignId?: string | null;
  /** "import" agrupa el aviso al residente (lote); "manual" notifica individual. */
  source?: "manual" | "import";
}) {
  if (!input.unitId || !input.unitId.trim()) {
    throw new Error("unitId es obligatorio en createBillingStatement. No se permite derivar unitId desde unitLabel.");
  }

  await createTenantDocument("billingStatements", input.tenantId, input.userId, {
    unitId: input.unitId,
    unitLabel: input.unitLabel,
    period: input.period,
    concept: input.concept ?? "administracion",
    // §7.2 — la cuenta se resuelve desde el concepto AL GENERAR el cargo, no al
    // cobrarlo. El cobro ya escribe la suya en el asiento (1b-ii); esta es la
    // del documento del cargo, y es la que permitirá agrupar cartera por cuenta
    // sin tener que volver a resolver el concepto en cada pantalla que la lea.
    accountCode: codigoDeConcepto(input.concept),
    campaignId: input.campaignId ?? null,
    amount: input.amount,
    paymentAmount: input.paymentAmount,
    balance: input.balance,
    dueDate: input.dueDate ?? null,
    source: input.source ?? "manual",
    status: input.balance <= 0 ? "paid" : input.dueDate && input.dueDate < toDateInputValue(new Date()) ? "overdue" : "pending",
    lastPaymentAt: input.paymentAmount > 0 ? toDateInputValue(new Date()) : null,
  });
}

export async function updateBillingStatement(
  id: string,
  input: {
    unitId?: string;
    unitLabel: string;
    period: string;
    amount: number;
    paymentAmount: number;
    balance: number;
    dueDate?: string;
    userId: string;
  },
) {
  if (!db) {
    throw new Error("Firebase no esta configurado en este entorno.");
  }

  const today = toDateInputValue(new Date());
  const status = input.balance <= 0 ? "paid" : input.dueDate && input.dueDate < today ? "overdue" : "pending";

  await updateDoc(doc(db, "billingStatements", id), {
    ...(input.unitId ? { unitId: input.unitId } : {}),
    unitLabel: input.unitLabel,
    period: input.period,
    amount: input.amount,
    paymentAmount: input.paymentAmount,
    balance: input.balance,
    dueDate: input.dueDate ?? null,
    status,
    lastPaymentAt: input.paymentAmount > 0 ? today : null,
    updatedBy: input.userId,
    updatedAt: serverTimestamp(),
  });
}

// ─── Cobros programados (F3) ──────────────────────────────────────────────────

export interface BillingScheduleTarget {
  unitId: string;
  unitLabel: string;
}

export interface BillingSchedule {
  id: string;
  tenantId: string;
  concept?: BillingConcept;
  amount: number;
  period: string;
  dueDate?: string | null;
  scheduledFor: string;
  isBatch: boolean;
  targets: BillingScheduleTarget[];
  status: "scheduled" | "published" | "cancelled";
}

export function useBillingSchedules(tenantId?: string) {
  const [items, setItems] = useState<BillingSchedule[]>([]);
  const [loading, setLoading] = useState(Boolean(tenantId));

  useEffect(() => {
    if (!tenantId || !db) return;
    const unsub = subscribeTenantCollection<BillingSchedule>(
      "billingSchedules",
      tenantId,
      (data) => {
        setItems(data);
        setLoading(false);
      },
      () => setLoading(false),
      {
        orderByField: "scheduledFor",
        orderDirection: "asc",
        equals: [{ field: "status", value: "scheduled" }],
      },
    );
    return () => {
      if (unsub) unsub();
    };
  }, [tenantId]);

  if (!tenantId || !db) return { items: [], loading: false };
  return { items, loading };
}

export async function createBillingSchedule(input: {
  tenantId: string;
  userId: string;
  concept?: BillingConcept;
  amount: number;
  period: string;
  dueDate?: string;
  scheduledFor: string;
  isBatch: boolean;
  targets: BillingScheduleTarget[];
}) {
  if (!input.targets.length) throw new Error("Selecciona al menos una unidad.");
  await createTenantDocument("billingSchedules", input.tenantId, input.userId, {
    concept: input.concept ?? "administracion",
    amount: input.amount,
    period: input.period,
    dueDate: input.dueDate ?? null,
    scheduledFor: input.scheduledFor,
    isBatch: input.isBatch,
    targets: input.targets,
    status: "scheduled",
  });
}

export async function cancelBillingSchedule(id: string) {
  if (!db) return;
  await updateDoc(doc(db, "billingSchedules", id), { status: "cancelled", updatedAt: serverTimestamp() });
}

/** Marca/desmarca como archivados los cobros indicados (C4a). No borra datos. */
export async function setStatementsArchived(ids: string[], archived: boolean, userId?: string) {
  if (!db || ids.length === 0) return;
  const firestore = db;
  for (let i = 0; i < ids.length; i += 400) {
    const batch = writeBatch(firestore);
    for (const id of ids.slice(i, i + 400)) {
      batch.update(doc(firestore, "billingStatements", id), {
        archived,
        ...(userId ? { updatedBy: userId } : {}),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  }
}

/** Cambia el estado de las campañas indicadas (vigente/cerrada). */
export async function setCampaignStatus(ids: string[], status: "vigente" | "cerrada") {
  if (!db || ids.length === 0) return;
  const firestore = db;
  for (let i = 0; i < ids.length; i += 400) {
    const batch = writeBatch(firestore);
    for (const id of ids.slice(i, i + 400)) {
      batch.update(doc(firestore, "billingCampaigns", id), { status, updatedAt: serverTimestamp() });
    }
    await batch.commit();
  }
}

/** Suma 1 al contador de recordatorios de los cobros indicados (trazabilidad CRM, C2). */
export async function incrementReminderCount(ids: string[]) {
  if (!db || ids.length === 0) return;
  const firestore = db;
  const batch = writeBatch(firestore);
  for (const id of ids) batch.update(doc(firestore, "billingStatements", id), { reminderCount: increment(1) });
  await batch.commit();
}

// ─── Campañas de cobro (C1) ───────────────────────────────────────────────────

export function useBillingCampaigns(tenantId?: string) {
  const [items, setItems] = useState<BillingCampaign[]>([]);
  const [loading, setLoading] = useState(Boolean(tenantId));

  useEffect(() => {
    if (!tenantId || !db) return;
    const unsub = subscribeTenantCollection<BillingCampaign>(
      "billingCampaigns",
      tenantId,
      (data) => {
        setItems(data);
        setLoading(false);
      },
      () => setLoading(false),
      { orderByField: "sentAt", orderDirection: "desc" },
    );
    return () => {
      if (unsub) unsub();
    };
  }, [tenantId]);

  if (!tenantId || !db) return { items: [], loading: false };
  return { items, loading };
}

/** Crea la campaña (lote) y devuelve su id para ligar los statements. */
export async function createBillingCampaign(input: {
  tenantId: string;
  userId: string;
  concept?: BillingConcept;
  period: string;
  unitAmount: number;
  dueDate?: string;
  unitCount: number;
  source: "immediate" | "scheduled";
}): Promise<string> {
  const ref = await createTenantDocument("billingCampaigns", input.tenantId, input.userId, {
    concept: input.concept ?? "administracion",
    period: input.period,
    unitAmount: input.unitAmount,
    dueDate: input.dueDate ?? null,
    unitCount: input.unitCount,
    source: input.source,
    status: "vigente",
    sentAt: serverTimestamp(),
  });
  return ref.id;
}

// ─── Recordatorios programados (2º lote) ──────────────────────────────────────

export interface BillingReminderJob {
  id: string;
  tenantId: string;
  campaignId?: string | null;
  scheduledFor: string;
  status: "scheduled" | "sent" | "cancelled";
}

export function useReminderJobs(tenantId?: string) {
  const [items, setItems] = useState<BillingReminderJob[]>([]);
  useEffect(() => {
    if (!tenantId || !db) return;
    const unsub = subscribeTenantCollection<BillingReminderJob>(
      "billingReminderJobs",
      tenantId,
      (data) => setItems(data),
      () => {},
      { orderByField: "scheduledFor", orderDirection: "asc", equals: [{ field: "status", value: "scheduled" }] },
    );
    return () => {
      if (unsub) unsub();
    };
  }, [tenantId]);
  if (!tenantId || !db) return { items: [] };
  return { items };
}

export async function createReminderJob(input: {
  tenantId: string;
  userId: string;
  campaignId: string;
  scheduledFor: string;
}) {
  await createTenantDocument("billingReminderJobs", input.tenantId, input.userId, {
    campaignId: input.campaignId,
    scheduledFor: input.scheduledFor,
    status: "scheduled",
  });
}

export async function cancelReminderJob(id: string) {
  if (!db) return;
  await updateDoc(doc(db, "billingReminderJobs", id), { status: "cancelled", updatedAt: serverTimestamp() });
}
