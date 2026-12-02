"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.monthlyFinancialArchive = exports.onSurveyUpdated = exports.onRegulationDocumentCreated = exports.onPaymentVoucherCreated = exports.updateOverdueStatements = exports.publishScheduledCharges = exports.notifyResidentReceipt = exports.mergeUnits = exports.sendScheduledReminders = exports.sendBillingReminder = exports.notifyBillingBatch = exports.remindPackagePickup = exports.onBillingStatementCreated = exports.onTicketUpdated = exports.onTicketCreated = exports.onVisitorPassCreated = exports.onCommitteeAgreementUpdated = exports.onReservationUpdated = exports.onReservationCreated = exports.onPackageCreated = exports.onCommunicationCreated = exports.confirmPackageReceipt = exports.resolveVisitAuthorization = exports.registerWalkInVisit = exports.createVisitorPass = exports.seedDemoData = exports.completeResidentPasswordChange = exports.provisionResidentTemporaryAccess = exports.getDocumentDownloadUrl = exports.moveDocumentFolder = exports.deleteDocumentFolder = exports.renameDocumentFolder = exports.ensureCommunicationsFolder = exports.ensureSystemFolder = exports.createDocumentFolder = exports.revokeResidentAccess = exports.deleteOperationalUser = exports.billConsumptionPeriod = exports.reopenMeterPeriod = exports.closeMeterPeriod = exports.registerMeterReading = exports.setCommitteeMembership = exports.updateOperationalUser = exports.setOperationalUserStatus = exports.createTenantOperationalUser = exports.setTenantAdminAccess = exports.updateTenantAdmin = exports.createTenantAdmin = exports.createTenantWorkspace = exports.createTenant = void 0;
exports.registrarFeedbackIa = exports.aiInvoke = exports.addSupportNote = exports.closeSupportTicketCallable = exports.reopenSupportTicketCallable = exports.updateSupportTicketStatus = exports.replyToSupportTicket = exports.ensureReconciliationCases = exports.releaseReconciliation = exports.reopenReconciliationCase = exports.rejectReconciliationCase = exports.reconcileCase = exports.dismissDuplicatePeopleGroup = exports.mergePeople = exports.revertPayment = exports.applyPayment = exports.previewPaymentAllocation = exports.cancelAdvance = exports.undoAdvanceApplication = exports.applyAdvance = exports.cancelDistribution = exports.distributeExpense = exports.saveExpensePlan = exports.voidExpenseWithInstallments = exports.voidExpenseInstallment = exports.payExpenseInstallment = exports.voidMonthlyReport = exports.signMonthlyReport = exports.issueMonthlyReport = exports.regenerateMonthlyReport = exports.cancelClearanceCertificate = exports.emitClearanceCertificate = exports.generateCoefficientCampaign = exports.createMudanzaRequest = exports.createReservationRequest = exports.createSupportTicket = exports.requestAdvisorContact = exports.createTenantFromLead = exports.enviarLeadAAlbert = exports.suprimirInteresado = exports.registrarSenalesDeAlbert = exports.trialLifecycleDaily = exports.createTrialWorkspace = exports.notifyPendingVisitorExits = exports.resendAccountInvite = exports.activateAccount = exports.getAccountInvite = exports.logClientError = exports.resendWebhook = exports.anonymizeExpiredVouchersDaily = void 0;
exports.getAiUsage = exports.sombraPqrsAlActualizarTicket = exports.sombraPqrsAlCrearTicket = exports.registrarImportacion = exports.asistirTicketPqrs = exports.setTenantManagementCompany = exports.saveManagementCompany = exports.switchActiveTenant = void 0;
const app_1 = require("firebase-admin/app");
const auth_1 = require("firebase-admin/auth");
const firestore_1 = require("firebase-admin/firestore");
const storage_1 = require("firebase-admin/storage");
const https_1 = require("firebase-functions/v2/https");
const demo_read_only_1 = require("./demo-read-only");
const firestore_2 = require("firebase-functions/v2/firestore");
const logger = __importStar(require("firebase-functions/logger"));
const scheduler_1 = require("firebase-functions/v2/scheduler");
const albert_senal_de_vuelta_1 = require("./albert-senal-de-vuelta");
const albert_envio_de_leads_1 = require("./albert-envio-de-leads");
const albert_deal_ganado_1 = require("./albert-deal-ganado");
const supresion_de_interesado_1 = require("./supresion-de-interesado");
const crypto_1 = require("crypto");
const XLSX = __importStar(require("xlsx"));
const datetimeValidation_1 = require("./utils/datetimeValidation");
const data_retention_1 = require("./data-retention");
const country_currency_1 = require("./country-currency");
const password_policy_1 = require("./password-policy");
const email_1 = require("./email");
const email_webhook_1 = require("./email-webhook");
const pdf_resumen_1 = require("./pdf-resumen");
const estado_de_cuenta_adjunto_1 = require("./estado-de-cuenta-adjunto");
const cobranza_programada_1 = require("./cobranza-programada");
const push_1 = require("./push");
const support_1 = require("./support");
const advances_1 = require("./advances");
const audit_1 = require("./audit");
const clave_de_unidad_1 = require("./clave-de-unidad");
const payments_1 = require("./payments");
const conciliacion_casos_1 = require("./conciliacion-casos");
const padron_1 = require("./padron");
const visita_no_anunciada_1 = require("./visita-no-anunciada");
const resident_access_1 = require("./resident-access");
const reservations_1 = require("./reservations");
const coefficient_billing_1 = require("./coefficient-billing");
const trial_lifecycle_1 = require("./trial-lifecycle");
const buzones_admisibles_1 = require("./buzones-admisibles");
const trial_modules_1 = require("./trial-modules");
const limites_de_intentos_1 = require("./limites-de-intentos");
const ip_del_cliente_1 = require("./ip-del-cliente");
const management_companies_1 = require("./management-companies");
const tenant_membership_1 = require("./tenant-membership");
const acceso_de_administradores_1 = require("./acceso-de-administradores");
const tenant_status_1 = require("./tenant-status");
const feature_flags_1 = require("./feature-flags");
const rol_consejo_1 = require("./rol-consejo");
const medicion_de_consumos_1 = require("./medicion-de-consumos");
const egresos_en_cuotas_1 = require("./egresos-en-cuotas");
const informe_mensual_1 = require("./informe-mensual");
const nucleo_estado_financiero_1 = require("./nucleo-estado-financiero");
const aviso_recibo_1 = require("./aviso-recibo");
const vocabulario_pais_1 = require("./vocabulario-pais");
const plan_de_cuentas_1 = require("./plan-de-cuentas");
const expense_distribution_1 = require("./expense-distribution");
const clearance_certificates_1 = require("./clearance-certificates");
const plan_de_cuentas_siembra_1 = require("./plan-de-cuentas-siembra");
const trial_workspace_1 = require("./trial-workspace");
const notification_catalog_1 = require("./notification-catalog");
const http_config_1 = require("./http-config");
const usage_report_1 = require("./ai/usage-report");
const sombra_pqrs_1 = require("./ai/sombra-pqrs");
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
// Defaults = comportamiento actual. Si el alta no envia variantes (o faltan claves), se aplican
// estos, de modo que los conjuntos quedan en el modo vigente sin requerir migracion.
const DEFAULT_MODULE_VARIANTS = {
    visitors: "qr_full",
    packages: "con_evidencia",
    pqrs: "con_sla",
    communications: "canal_oficial",
    finance: "completa",
    governance: "formal",
};
const MODULE_VARIANT_VALUES = {
    visitors: ["qr_full", "registro_simple"],
    packages: ["con_evidencia", "aviso_simple"],
    pqrs: ["con_sla", "buzon_simple"],
    communications: ["canal_oficial", "tablon_simple"],
    finance: ["completa", "solo_consulta"],
    governance: ["formal", "informativo"],
};
function normalizeModuleVariants(input) {
    const raw = (input ?? {});
    const result = { ...DEFAULT_MODULE_VARIANTS };
    for (const key of Object.keys(MODULE_VARIANT_VALUES)) {
        const value = raw[key];
        if (typeof value === "string" && MODULE_VARIANT_VALUES[key].includes(value)) {
            result[key] = value;
        }
    }
    return result;
}
// Lee la variante de Visitas del conjunto aplicando el default si falta.
async function getTenantVisitorsVariant(tenantId) {
    const snap = await db.collection("tenantSettings").doc(tenantId).get();
    const mv = (snap.data()?.moduleVariants ?? {});
    const value = mv.visitors;
    return value === "registro_simple" || value === "qr_full" ? value : DEFAULT_MODULE_VARIANTS.visitors;
}
// Lee la variante de Finanzas del conjunto aplicando el default si falta.
async function getTenantFinanceVariant(tenantId) {
    const snap = await db.collection("tenantSettings").doc(tenantId).get();
    const mv = (snap.data()?.moduleVariants ?? {});
    const value = mv.finance;
    return value === "solo_consulta" || value === "completa" ? value : DEFAULT_MODULE_VARIANTS.finance;
}
// En modo solo_consulta no se gestionan cobros: las acciones de cartera quedan deshabilitadas.
async function assertFinanceManagementEnabled(tenantId) {
    if ((await getTenantFinanceVariant(tenantId)) === "solo_consulta") {
        throw new https_1.HttpsError("failed-precondition", "La gestión de cobros está deshabilitada: este conjunto opera en modo solo consulta.");
    }
}
function assertSuperadmin(auth) {
    if (!auth || auth.token?.role !== "superadmin") {
        throw new https_1.HttpsError("permission-denied", "Solo superadmin puede ejecutar esta operacion.");
    }
}
async function assertTenantMember(tenantId, uid) {
    const membershipRef = db.collection("tenantUsers").doc(`${tenantId}_${uid}`);
    const membershipSnap = await membershipRef.get();
    if (!membershipSnap.exists) {
        throw new https_1.HttpsError("permission-denied", "El usuario no pertenece al tenant.");
    }
    return membershipSnap.data();
}
async function assertTenantAdminOrSuper(input) {
    if (input.role === "superadmin") {
        return;
    }
    if (!input.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte para ejecutar esta accion.");
    }
    const membership = await assertTenantMember(input.tenantId, input.uid);
    if (membership.role !== "tenant_admin") {
        throw new https_1.HttpsError("permission-denied", "No tienes permisos para gestionar credenciales de residentes.");
    }
    await (0, tenant_status_1.assertTenantOperable)(input.tenantId);
}
/**
 * La autoridad sobre qué conjunto puede operar un admin es SIEMPRE el
 * documento de membresía (`tenantUsers/{tenantId}_{uid}`), nunca
 * `users/{uid}.tenantId`. Ese campo es de un solo valor por diseño — "el
 * último conjunto conocido" — y antes del 21 de agosto de 2026 esta función
 * además EXIGÍA que coincidiera con el tenant pedido, lo que hacía imposible
 * que un mismo admin operara más de un conjunto aunque tuviera membresía
 * válida en ambos. PRD-V-PLAT-002 §11.2 lo llama el bloqueo real: las doce
 * comparaciones de `request.auth.token.tenantId` alrededor de este
 * llamador eran redundantes (solo actuaban si el claim estaba presente Y
 * discrepaba) y se retiraron en el mismo cambio — dejarlas habría vuelto a
 * bloquear en cuanto existiera una segunda membresía.
 *
 * Para un admin de una sola membresía esto no cambia nada: hoy nunca pide
 * un `tenantId` distinto del suyo, así que la condición retirada nunca lo
 * afectaba. El cambio es inerte hasta que exista una segunda membresía.
 */
async function assertActiveTenantAdmin(tenantId, uid) {
    const membershipRef = db.collection("tenantUsers").doc(`${tenantId}_${uid}`);
    const membershipSnap = await membershipRef.get();
    if (!membershipSnap.exists) {
        throw new https_1.HttpsError("permission-denied", "No perteneces al tenant indicado.");
    }
    const membership = membershipSnap.data();
    if (membership.tenantId !== tenantId) {
        throw new https_1.HttpsError("permission-denied", "No puedes operar sobre otro tenant.");
    }
    if (membership.role !== "tenant_admin") {
        throw new https_1.HttpsError("permission-denied", "No tienes permisos para crear usuarios operativos.");
    }
    if ((membership.status ?? "active") !== "active") {
        throw new https_1.HttpsError("failed-precondition", "Tu usuario admin se encuentra inactivo.");
    }
    const profileSnap = await db.collection("users").doc(uid).get();
    if (!profileSnap.exists) {
        throw new https_1.HttpsError("failed-precondition", "No fue posible validar tu perfil de administrador.");
    }
    // Gate de cuenta, no de tenant: confirma que el perfil sigue siendo un
    // admin activo. A qué conjunto pertenece ya lo decidió `membership` arriba.
    const profile = profileSnap.data();
    if (profile.role !== "tenant_admin") {
        throw new https_1.HttpsError("permission-denied", "No tienes permisos para crear usuarios operativos.");
    }
    if ((profile.status ?? "active") !== "active") {
        throw new https_1.HttpsError("failed-precondition", "Tu perfil administrador se encuentra inactivo.");
    }
    await (0, tenant_status_1.assertTenantOperable)(tenantId);
    return { tenantId };
}
/**
 * Escribe una entrada de auditoría. **Nunca debe tumbar la operación que
 * audita**: ver `limpiarMetadata`.
 */
async function writeAuditLog(tenantId, actorUid, action, metadata) {
    await db.collection("auditLogs").add({
        tenantId,
        actorUid: actorUid ?? "unknown",
        action,
        metadata: (0, audit_1.limpiarMetadata)(metadata),
        createdAt: firestore_1.Timestamp.now(),
    });
}
// A5: genera el enlace seguro de Firebase y lo envía por Resend (marca Vivaru).
// Best-effort: nunca rompe la creación del usuario; si falla, queda en logs y el
// usuario siempre puede usar "¿Olvidaste tu contraseña?" (reset nativo).
async function sendPasswordSetupEmail(email, fullName, variant = "welcome", 
// `PLAT-006`: el conjunto, para la puerta de buzones. Su único llamador lo tiene.
tenantId) {
    try {
        const link = await (0, auth_1.getAuth)().generatePasswordResetLink(email);
        await (0, email_1.sendAccountEmail)({ to: email, fullName, link, variant, tenantId });
    }
    catch (error) {
        console.warn("[email] no se pudo enviar el correo de acceso", { email, variant, error });
    }
}
// Onboarding robusto (Opción B): invitación con token PROPIO, no los oobCode de
// Firebase (que un escáner de correo puede consumir y que expiran en 1h fija).
// El enlace abre /activar?token=… (GET no consume el token); recién al enviar la
// contraseña se valida y se marca usado. TTL configurable.
const INVITE_TTL_DAYS = 7;
async function sendOnboardingInvite(uid, email, fullName, tenantId, role, variant = "welcome") {
    try {
        const token = (0, crypto_1.randomUUID)();
        const expiresAt = firestore_1.Timestamp.fromMillis(Date.now() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);
        await db.collection("accountInvites").doc(token).set({
            uid,
            email: email.toLowerCase(),
            fullName,
            tenantId,
            role,
            usedAt: null,
            createdAt: firestore_1.Timestamp.now(),
            expiresAt,
        });
        // `PLAT-006`: `tenantId` ya era parámetro de esta función y va a la fila de
        // `accountInvites`; solo faltaba bajarlo hasta la puerta.
        await (0, email_1.sendAccountEmail)({ to: email, fullName, link: `/activar?token=${token}`, variant, tenantId });
    }
    catch (error) {
        console.warn("[invite] no se pudo crear/enviar la invitacion de acceso", { email, error });
    }
}
async function listTenantUidsByRoles(tenantId, roles) {
    if (!roles.length)
        return [];
    const snapshot = await db
        .collection("tenantUsers")
        .where("tenantId", "==", tenantId)
        .where("role", "in", roles)
        .get();
    return snapshot.docs
        .map((entry) => {
        const data = entry.data();
        if (data.status && data.status !== "active")
            return null;
        return data.uid ?? null;
    })
        .filter((uid) => Boolean(uid));
}
async function listResidentUidsByUnit(tenantId, unitId) {
    const snapshot = await db
        .collection("tenantUsers")
        .where("tenantId", "==", tenantId)
        .where("role", "==", "resident")
        .where("unitId", "==", unitId)
        .get();
    return snapshot.docs
        .map((entry) => {
        const data = entry.data();
        if (data.status && data.status !== "active")
            return null;
        return data.uid ?? null;
    })
        .filter((uid) => Boolean(uid));
}
/**
 * Los residentes activos de VARIAS unidades, sin repetir. Es la audiencia de un comunicado
 * dirigido (`D-2`, 15 sep 2026). `in` admite hasta 30 valores por consulta: se parte en tramos.
 */
async function listResidentUidsByUnits(tenantId, unitIds) {
    const unicas = [...new Set(unitIds.filter((unitId) => typeof unitId === "string" && unitId.length > 0))];
    const uids = new Set();
    for (let i = 0; i < unicas.length; i += 30) {
        const snapshot = await db
            .collection("tenantUsers")
            .where("tenantId", "==", tenantId)
            .where("role", "==", "resident")
            .where("unitId", "in", unicas.slice(i, i + 30))
            .get();
        for (const entry of snapshot.docs) {
            const data = entry.data();
            if (data.status && data.status !== "active")
                continue;
            if (data.uid)
                uids.add(data.uid);
        }
    }
    return [...uids];
}
async function listSuperadminUids() {
    const snapshot = await db.collection("users").where("role", "==", "superadmin").get();
    return snapshot.docs
        .map((entry) => {
        const data = entry.data();
        if (data.status && data.status !== "active")
            return null;
        return data.uid ?? entry.id;
    })
        .filter((uid) => Boolean(uid));
}
async function createNotifications(inputs) {
    if (inputs.length === 0)
        return;
    const batch = db.batch();
    const seen = new Set();
    // Lo que de verdad se escribió (tras trim y dedupe): es lo que se empuja.
    const escritos = [];
    for (const item of inputs) {
        const userId = item.userId?.trim();
        if (!userId)
            continue;
        const uniqueKey = `${userId}::${item.tenantId ?? "global"}::${item.type}::${item.title}::${item.description}`;
        if (seen.has(uniqueKey))
            continue;
        seen.add(uniqueKey);
        const ref = db.collection("notifications").doc();
        batch.set(ref, {
            userId,
            tenantId: item.tenantId ?? null,
            type: item.type,
            title: item.title,
            description: item.description,
            read: false,
            createdAt: firestore_1.Timestamp.now(),
            link: item.link ?? null,
        });
        escritos.push({
            userId,
            tenantId: item.tenantId ?? null,
            title: item.title,
            description: item.description,
            link: item.link ?? null,
        });
    }
    await batch.commit();
    // Web Push (PRD-V-PLAT-005): DESPUÉS del commit y best-effort — el push es
    // sombra del aviso y su fallo jamás lo rompe (R3, mismo contrato que el
    // correo). La bandera por conjunto la comprueba el propio módulo (R2).
    try {
        await (0, push_1.empujarAvisos)(escritos);
    }
    catch (e) {
        console.error("[push] empujarAvisos", e);
    }
}
// ── Resolución de copy de notificaciones (overrides por tenant) ───────────────
/** Lee el override de una notificación del tenant (tenantSettings.notificationTemplates). */
async function getTenantNotificationOverride(tenantId, key) {
    const snap = await db.collection("tenantSettings").doc(tenantId).get();
    const templates = snap.exists
        ? snap.data()?.notificationTemplates
        : undefined;
    return templates?.[key];
}
/** Nombre del conjunto (variable {conjunto}). */
async function getTenantName(tenantId) {
    const snap = await db.collection("tenants").doc(tenantId).get();
    return (snap.exists ? snap.data()?.name : undefined) ?? "";
}
/** Formatea un monto entero con separadores es-CO, con prefijo "$". */
function formatMoney(value) {
    return `$${Math.round(value).toLocaleString("es-CO")}`;
}
/** "2026-06-20" → "junio 2026" (variable {período} de recibos). */
function formatPeriodFromDate(value) {
    if (!value)
        return "";
    const d = new Date(`${value.slice(0, 10)}T12:00:00`);
    if (Number.isNaN(d.getTime()))
        return "";
    const label = d.toLocaleDateString("es-CO", { month: "long", year: "numeric" });
    return label.charAt(0).toUpperCase() + label.slice(1);
}
/**
 * Destinatarios (activos) de una lista de uids de residentes. Chunked por el límite de "in".
 *
 * **Devuelve el PAR uid↔correo, no solo el correo.** Antes devolvía `string[]` y el
 * emparejamiento se perdía justo antes de enviar; `PRD-V-FLOW-003` §7.1 pide `recipientUserId`
 * en cada fila de `emailDeliveries`, y ese dato existía dos líneas más arriba y se tiraba aquí.
 * Sin el par, la lista de rebotes sabría a qué DIRECCIÓN escribir pero no a QUIÉN corregirle el
 * contacto, que es lo accionable.
 */
async function getResidentRecipients(uids) {
    const destinatarios = [];
    for (let i = 0; i < uids.length; i += 30) {
        const chunk = uids.slice(i, i + 30);
        const snap = await db.collection("users").where("uid", "in", chunk).get();
        snap.forEach((d) => {
            const u = d.data();
            const uid = u.uid ?? d.id;
            if (u.email && (!u.status || u.status === "active"))
                destinatarios.push({ uid, email: u.email });
        });
    }
    return destinatarios;
}
/**
 * Las claves de aviso que llevan el estado de cuenta adjunto (`FLOW-003` alcance 6).
 *
 * **Es una lista blanca, no una negra.** Una clave nueva no debe empezar a mandar la deuda de
 * nadie por el hecho de existir: si le corresponde, se añade aquí a propósito.
 */
const CLAVES_CON_ESTADO_DE_CUENTA = new Set(["billing_new", "billing_batch", "billing_reminder", "billing_overdue"]);
/** Importe sin decimales, que es como se leen los pesos en los tres países del producto. */
function formatearImporteSimple(n) {
    return `$ ${Math.round(n).toLocaleString("es-CO")}`;
}
/**
 * Entrega una notificación a una lista de residentes: in-app siempre y, si el
 * tenant activó el correo para esa notificación, también por email (best-effort,
 * el fallo de correo nunca rompe la notificación in-app).
 */
async function deliverResidentNotifications(key, tenantId, residentUids, vars, override) {
    if (residentUids.length === 0)
        return;
    const copy = (0, notification_catalog_1.resolveNotificationCopy)(key, override, vars);
    await createNotifications(residentUids.map((uid) => ({
        userId: uid,
        tenantId,
        type: copy.type,
        title: copy.title,
        description: copy.body,
        link: copy.link,
    })));
    if (!copy.emailEnabled)
        return;
    const destinatarios = await getResidentRecipients(residentUids);
    // `FLOW-003` alcance 6 · el estado de cuenta viaja adjunto en los correos de cobranza.
    // Va detrás de `producto-calendario-de-cobranza` —la bandera del frente de cobranza— y
    // **solo en los avisos de cartera**: adjuntarle su deuda a alguien que recibe un aviso de
    // reglamento sería mandar información que no viene a cuento.
    const esDeCobranza = CLAVES_CON_ESTADO_DE_CUENTA.has(key);
    const adjuntarEstadoDeCuenta = esDeCobranza && (await (0, feature_flags_1.isFeatureEnabled)("producto-calendario-de-cobranza", tenantId));
    for (const { uid, email } of destinatarios) {
        try {
            // **R9 vive aquí dentro, y la posición es la regla.** El adjunto se resuelve DENTRO del
            // bucle, por destinatario. Resolverlo fuera —que es lo natural, porque el resto de la
            // copia es igual para todos— le manda a las ochenta y ocho unidades el papel de una.
            let adjunto;
            if (adjuntarEstadoDeCuenta) {
                const destinatario = await (0, estado_de_cuenta_adjunto_1.unidadDelDestinatario)(db, tenantId, uid);
                if (destinatario) {
                    const pdf = await (0, estado_de_cuenta_adjunto_1.pdfDelEstadoDeCuenta)(db, destinatario, (n) => formatearImporteSimple(n));
                    // **El cinturón, justo antes de enviar y sobre lo que se va a enviar.** No es
                    // redundante: ataja el error de fontanería —reordenar, reutilizar una variable— que
                    // el compilador no ve porque los dos valores son `string`.
                    if (pdf && (0, estado_de_cuenta_adjunto_1.adjuntoEsDelDestinatario)(destinatario, pdf)) {
                        adjunto = { nombre: pdf.nombre, buffer: pdf.buffer };
                    }
                }
                // Sin unidad reconocible NO se adjunta y el correo sale igual. Callar el aviso por no
                // poder armar su anexo sería cambiar un problema de datos por uno de cobranza.
            }
            // **El único envío del producto que va a un residente**, y por eso el único que lleva
            // contexto: `emailDeliveries` la lee el administrador del conjunto, así que solo debe
            // contener su tráfico. Ver `ContextoDeEnvio` en `email.ts`.
            await (0, email_1.sendNotificationEmail)({
                to: email,
                subject: copy.emailSubject,
                body: copy.emailBody,
                link: copy.link,
                contexto: { tenantId, notificationKey: key, recipientUserId: uid },
                adjunto,
            });
        }
        catch (e) {
            console.error(`[notif-email][${key}]`, e);
        }
    }
}
function isTodayDateString(value) {
    if (!value)
        return false;
    const normalized = value.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized))
        return false;
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return normalized === `${yyyy}-${mm}-${dd}`;
}
async function upsertAuthUser(seed) {
    const authApi = (0, auth_1.getAuth)();
    let userRecord;
    try {
        userRecord = await authApi.getUserByEmail(seed.email);
        userRecord = await authApi.updateUser(userRecord.uid, {
            email: seed.email,
            password: seed.password,
            displayName: seed.displayName,
            emailVerified: true,
            disabled: false,
        });
    }
    catch {
        userRecord = await authApi.createUser({
            email: seed.email,
            password: seed.password,
            displayName: seed.displayName,
            emailVerified: true,
            disabled: false,
        });
    }
    await authApi.setCustomUserClaims(userRecord.uid, {
        role: seed.role,
        tenantId: seed.tenantId,
    });
    return userRecord;
}
function assertAdminStatus(value) {
    if (value !== "active" && value !== "inactive") {
        throw new https_1.HttpsError("invalid-argument", "Estado de admin invalido.");
    }
}
function assertOperationalRole(value) {
    if (value !== "tenant_admin" && value !== "security_guard") {
        throw new https_1.HttpsError("invalid-argument", "Rol operativo invalido.");
    }
}
function normalizeText(value) {
    if (typeof value !== "string")
        return "";
    return value.trim();
}
function normalizeEmail(value) {
    return normalizeText(value).toLowerCase();
}
function assertTemporaryPasswordPolicy(input) {
    const currentPassword = normalizeText(input.currentPassword);
    const newPassword = normalizeText(input.newPassword);
    const documentNumber = normalizeText(input.documentNumber);
    if (!currentPassword || !newPassword) {
        throw new https_1.HttpsError("invalid-argument", "Debes ingresar la clave temporal y la nueva contrasena.");
    }
    if (!documentNumber) {
        throw new https_1.HttpsError("failed-precondition", "No fue posible validar el documento de la cuenta.");
    }
    if (currentPassword !== documentNumber) {
        throw new https_1.HttpsError("invalid-argument", "La clave temporal actual no coincide con tu documento.");
    }
    if (newPassword.length < 8) {
        throw new https_1.HttpsError("invalid-argument", "La nueva contrasena debe tener al menos 8 caracteres.");
    }
    if (newPassword === documentNumber) {
        throw new https_1.HttpsError("invalid-argument", "La nueva contrasena no puede ser igual al documento.");
    }
}
async function upsertResidentTemporaryAccess(input) {
    const tenantId = normalizeText(input.tenantId);
    const personId = normalizeText(input.personId);
    if (!tenantId || !personId) {
        throw new https_1.HttpsError("invalid-argument", "Debes indicar tenant y residente para restablecer el acceso.");
    }
    const personRef = db.collection("people").doc(personId);
    const personSnap = await personRef.get();
    if (!personSnap.exists) {
        throw new https_1.HttpsError("not-found", "El residente no existe.");
    }
    const personData = personSnap.data();
    const personTenantId = normalizeText(personData.tenantId);
    if (personTenantId !== tenantId) {
        throw new https_1.HttpsError("permission-denied", "El residente no pertenece al tenant indicado.");
    }
    const email = normalizeEmail(personData.email);
    const fullName = normalizeText(personData.fullName) || "Residente Vivaru";
    const documentNumber = normalizeText(personData.documentNumber);
    const status = normalizeText(personData.status) === "inactive" ? "inactive" : "active";
    const unitId = normalizeText(personData.unitId);
    const tower = normalizeText(personData.tower);
    if (!email) {
        throw new https_1.HttpsError("failed-precondition", "El residente no tiene correo registrado.");
    }
    // documentNumber (cedula) ya no es credencial (onboarding por enlace); deja de ser
    // obligatorio para activar acceso. Sigue requiriendose para la capa fiscal EC (SRI),
    // que lo valida al emitir el comprobante, no aqui.
    if (!unitId) {
        throw new https_1.HttpsError("failed-precondition", "El residente no tiene unidad asociada.");
    }
    // Etiqueta legible de la unidad: usa el displayName del doc de unidad (unitId = doc id).
    // El fallback NUNCA debe incrustar el docId (antes era `${tower}-${unitId}`, que se
    // denormalizaba a reservas/paquetería/notificaciones como "torre1-<idFirestore>").
    // Si no hay displayName, se usa la torre legible o "Unidad" — jamás un ID crudo.
    let unitLabel = tower || "Unidad";
    try {
        const unitSnap = await db.collection("units").doc(unitId).get();
        const displayName = unitSnap.exists ? normalizeText(unitSnap.data().displayName) : "";
        if (displayName)
            unitLabel = displayName;
    }
    catch {
        /* usa el fallback legible */
    }
    const authApi = (0, auth_1.getAuth)();
    // `PRD-V-FIX-004` `D-A`: solo se reutiliza una cuenta de residente. Una de
    // administración, portería o superadmin se rechaza aquí, antes de cambiarle la clave
    // o el claim — hasta el 11 sep 2026 se reutilizaba sin mirar su rol.
    const existingUser = await (0, resident_access_1.cuentaReutilizableParaResidente)(email);
    // Onboarding por enlace: la cuenta nace con una clave aleatoria que nadie conoce.
    // El residente define su contrasena via el correo de restablecimiento (sendPasswordResetEmail),
    // por lo que la cedula deja de funcionar como credencial.
    const randomPassword = (0, password_policy_1.generateStrongPassword)();
    const userRecord = existingUser
        ? await authApi.updateUser(existingUser.uid, {
            email,
            displayName: fullName,
            password: randomPassword,
            disabled: status !== "active",
        })
        : await authApi.createUser({
            email,
            displayName: fullName,
            password: randomPassword,
            emailVerified: true,
            disabled: status !== "active",
        });
    await authApi.setCustomUserClaims(userRecord.uid, {
        role: "resident",
        tenantId,
    });
    const now = firestore_1.Timestamp.now();
    const batch = db.batch();
    batch.set(db.collection("users").doc(userRecord.uid), {
        uid: userRecord.uid,
        email,
        fullName,
        role: "resident",
        tenantId,
        unitId,
        unitLabel,
        documentNumber,
        status,
        mustChangePassword: false,
        temporaryPassword: false,
        passwordStatus: "updated",
        temporaryPasswordUpdatedAt: now,
        updatedAt: now,
        createdAt: now,
    }, { merge: true });
    batch.set(db.collection("tenantUsers").doc(`${tenantId}_${userRecord.uid}`), {
        uid: userRecord.uid,
        tenantId,
        fullName,
        email,
        role: "resident",
        status,
        unitId,
        unitLabel,
        mustChangePassword: false,
        passwordStatus: "updated",
        updatedAt: now,
        createdAt: now,
    }, { merge: true });
    batch.set(personRef, {
        authUid: userRecord.uid,
        updatedAt: now,
    }, { merge: true });
    await batch.commit();
    await writeAuditLog(tenantId, input.actorUid, "provision_resident_temporary_access", {
        personId,
        residentUid: userRecord.uid,
        email,
    });
    return {
        uid: userRecord.uid,
        email,
        fullName,
        isNewUser: !existingUser,
    };
}
function normalizeCreateTenantAdminPayload(data) {
    // `PLAT-002` entrega 2: `tenantIds` manda; un `tenantId` suelto sigue valiendo para
    // quien llame como antes. El primero es el conjunto espejo y el del claim.
    const tenantIds = [
        ...new Set([...(Array.isArray(data.tenantIds) ? data.tenantIds : []), data.tenantId]
            .map((id) => normalizeText(typeof id === "string" ? id : ""))
            .filter(Boolean)),
    ];
    const tenantId = tenantIds[0] ?? "";
    const fullName = normalizeText(data.fullName);
    const email = normalizeEmail(data.email);
    const providedPassword = normalizeText(data.temporaryPassword);
    const status = data.status;
    if (!tenantId || !fullName || !email || !status) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para crear admin.");
    }
    // Onboarding por enlace: si no se teclea contrasena, se genera una aleatoria que
    // nadie conoce; el usuario definira la suya via correo de restablecimiento.
    if (providedPassword) {
        (0, password_policy_1.assertStrongPassword)(providedPassword, "contrasena temporal");
    }
    const temporaryPassword = providedPassword || (0, password_policy_1.generateStrongPassword)();
    assertAdminStatus(status);
    return {
        tenantId,
        tenantIds,
        fullName,
        email,
        temporaryPassword,
        status,
    };
}
function normalizeUpdateTenantAdminPayload(data) {
    const uid = normalizeText(data.uid);
    const fullName = normalizeText(data.fullName);
    const email = normalizeEmail(data.email);
    const status = data.status;
    if (!uid || !fullName || !email || !status) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para actualizar admin.");
    }
    assertAdminStatus(status);
    return {
        uid,
        fullName,
        email,
        status,
    };
}
function normalizeCreateTenantOperationalUserPayload(data) {
    const tenantId = normalizeText(data.tenantId);
    const fullName = normalizeText(data.fullName);
    const email = normalizeEmail(data.email);
    const temporaryPassword = normalizeText(data.temporaryPassword);
    const role = normalizeText(data.role);
    const status = data.status;
    if (!tenantId || !fullName || !email || !role || !status) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para crear usuario operativo.");
    }
    // Onboarding por enlace (ver normalizeCreateTenantAdminPayload).
    if (temporaryPassword) {
        (0, password_policy_1.assertStrongPassword)(temporaryPassword, "contrasena temporal");
    }
    const finalPassword = temporaryPassword || (0, password_policy_1.generateStrongPassword)();
    assertAdminStatus(status);
    assertOperationalRole(role);
    return {
        tenantId,
        fullName,
        email,
        temporaryPassword: finalPassword,
        role,
        status,
    };
}
function mapTenantAdminError(error, fallbackMessage) {
    if (error instanceof https_1.HttpsError)
        return error;
    const code = typeof error === "object" &&
        error !== null &&
        "code" in error &&
        typeof error.code === "string"
        ? String(error.code)
        : "";
    if (code === "auth/email-already-exists") {
        return new https_1.HttpsError("already-exists", "Ya existe un usuario con ese correo.");
    }
    if (code === "auth/invalid-email") {
        return new https_1.HttpsError("invalid-argument", "El correo no tiene un formato valido.");
    }
    if (code === "auth/invalid-password" || code === "auth/weak-password") {
        return new https_1.HttpsError("invalid-argument", "La contrasena temporal no cumple la politica minima.");
    }
    if (code === "auth/user-not-found") {
        return new https_1.HttpsError("not-found", "El usuario no existe.");
    }
    if (code === "auth/uid-already-exists") {
        return new https_1.HttpsError("already-exists", "El identificador del usuario ya existe.");
    }
    return new https_1.HttpsError("internal", fallbackMessage);
}
function assertTenantStatus(value) {
    if (value !== "active" && value !== "suspended" && value !== "trial") {
        throw new https_1.HttpsError("invalid-argument", "Estado de tenant invalido.");
    }
}
function assertOnboardingStatus(value) {
    if (value !== "not_started" && value !== "in_progress" && value !== "completed") {
        throw new https_1.HttpsError("invalid-argument", "Onboarding status invalido.");
    }
}
async function upsertUserProfile(input) {
    const profileData = {
        uid: input.uid,
        email: input.email,
        fullName: input.fullName,
        role: input.role,
        tenantId: input.tenantId ?? null,
        status: "active",
        updatedAt: firestore_1.Timestamp.now(),
        ...(input.unitId ? { unitId: input.unitId } : {}),
        ...(input.unitLabel ? { unitLabel: input.unitLabel } : {}),
    };
    await db.collection("users").doc(input.uid).set({
        ...profileData,
        createdAt: firestore_1.Timestamp.now(),
    }, { merge: true });
}
exports.createTenant = (0, demo_read_only_1.onCall)(async (request) => {
    assertSuperadmin(request.auth);
    const data = request.data;
    if (!data.name || !data.city || !data.planId || !data.adminEmail || !data.adminPassword) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para crear tenant.");
    }
    const tenantRef = db.collection("tenants").doc();
    const tenantId = tenantRef.id;
    const userRecord = await (0, auth_1.getAuth)().createUser({
        email: data.adminEmail,
        password: data.adminPassword,
        displayName: data.adminFullName,
    });
    await (0, auth_1.getAuth)().setCustomUserClaims(userRecord.uid, {
        role: "tenant_admin",
        tenantId,
    });
    await db.runTransaction(async (tx) => {
        tx.set(tenantRef, {
            name: data.name,
            city: data.city,
            status: "active",
            planId: data.planId,
            onboardingStatus: "not_started",
            createdAt: firestore_1.Timestamp.now(),
            updatedAt: firestore_1.Timestamp.now(),
            createdBy: request.auth?.uid,
        });
        tx.set(db.collection("tenantUsers").doc(`${tenantId}_${userRecord.uid}`), {
            uid: userRecord.uid,
            tenantId,
            fullName: data.adminFullName,
            email: data.adminEmail,
            role: "tenant_admin",
            status: "active",
            createdAt: firestore_1.Timestamp.now(),
            updatedAt: firestore_1.Timestamp.now(),
        });
        tx.set(db.collection("users").doc(userRecord.uid), {
            uid: userRecord.uid,
            email: data.adminEmail,
            fullName: data.adminFullName,
            role: "tenant_admin",
            tenantId,
            status: "active",
            createdAt: firestore_1.Timestamp.now(),
            updatedAt: firestore_1.Timestamp.now(),
        }, { merge: true });
        tx.set(db.collection("auditLogs").doc(), {
            tenantId,
            actorUid: request.auth?.uid,
            action: "create_tenant",
            metadata: { adminUid: userRecord.uid },
            createdAt: firestore_1.Timestamp.now(),
        });
    });
    return { tenantId, adminUid: userRecord.uid };
});
exports.createTenantWorkspace = (0, demo_read_only_1.onCall)(async (request) => {
    assertSuperadmin(request.auth);
    const data = request.data;
    if (!data.name || !data.city || !data.planId) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para crear tenant.");
    }
    assertTenantStatus(data.status);
    assertOnboardingStatus(data.onboardingStatus);
    const now = firestore_1.Timestamp.now();
    const moduleVariants = normalizeModuleVariants(data.moduleVariants);
    const tenantRef = db.collection("tenants").doc();
    // `country` y `currency` se escriben aquí desde el 19 de agosto de 2026, y su
    // ausencia era un defecto silencioso: esta función tiene lista blanca de
    // campos, el formulario de la consola SÍ recogía la moneda, y aquí se perdía.
    // Como la lectura la defaultea a "COP", **todo conjunto creado desde la
    // consola nacía colombiano** — un conjunto en México mostraba pesos
    // colombianos y nadie lo notaba, porque el defecto se tapaba a sí mismo.
    //
    // La moneda se DERIVA del país en vez de aceptarse del cliente: así no puede
    // existir el par imposible (país México, moneda COP). Es lo que el camino del
    // trial ya hacía bien; esto solo lo alcanza.
    const country = normalizeText(data.country).toUpperCase() || "MX";
    await tenantRef.set({
        name: data.name,
        city: data.city,
        country,
        currency: (0, country_currency_1.currencyForCountry)(country),
        status: data.status,
        planId: data.planId,
        onboardingStatus: data.onboardingStatus,
        createdAt: now,
        updatedAt: now,
        createdBy: request.auth?.uid,
    });
    // Inicializa tenantSettings con los modos de operacion elegidos en el alta. Hoy el alta no
    // creaba este doc; al crearlo aqui, las variantes quedan disponibles desde el primer momento.
    await db.collection("tenantSettings").doc(tenantRef.id).set({
        tenantId: tenantRef.id,
        tenantName: data.name,
        moduleVariants,
        updatedAt: now,
    }, { merge: true });
    // R1 de PRD-V-PLAT-003: todo conjunto nuevo nace con el plan estandar
    // sembrado. Va SIN bandera y a proposito: las cuentas son inertes hasta que
    // alguien las lea, y `producto-concepto-al-libro` no puede encenderse sobre un
    // conjunto que no tiene plan. Sembrar detras de la misma bandera que las usa
    // seria dejar a los conjuntos creados con la bandera apagada sin plan para
    // siempre, porque el alta no se repite.
    const siembra = await (0, plan_de_cuentas_siembra_1.sembrarPlanDeCuentas)(db, tenantRef.id, request.auth?.uid);
    await db.collection("auditLogs").add({
        tenantId: tenantRef.id,
        actorUid: request.auth?.uid,
        action: "create_tenant_workspace",
        metadata: {
            city: data.city,
            country,
            planId: data.planId,
            moduleVariants,
            cuentasSembradas: siembra.creadas,
        },
        createdAt: now,
    });
    return { tenantId: tenantRef.id };
});
exports.createTenantAdmin = (0, demo_read_only_1.onCall)({
    cors: http_config_1.callableCorsOrigins,
    invoker: "public",
    secrets: [email_1.resendApiKey],
}, async (request) => {
    assertSuperadmin(request.auth);
    const operationId = `createTenantAdmin_${Date.now()}`;
    try {
        const data = normalizeCreateTenantAdminPayload(request.data);
        // `PLAT-002` entrega 2: nace con uno o VARIOS conjuntos, y todos tienen que existir.
        const conjuntosSnap = await db.getAll(...data.tenantIds.map((id) => db.collection("tenants").doc(id)));
        const faltante = conjuntosSnap.find((snap) => !snap.exists);
        if (faltante) {
            throw new https_1.HttpsError("not-found", `El conjunto ${faltante.id} no existe.`);
        }
        // `PLAT-006`: antes de tocar Auth. Crear la cuenta y rechazar después dejaría
        // el usuario creado sin poder entrar, que es peor que no crearlo. Con varios
        // conjuntos, la puerta de cada uno.
        for (const id of data.tenantIds) {
            await (0, buzones_admisibles_1.assertBuzonAdmisible)(id, data.email);
        }
        const authApi = (0, auth_1.getAuth)();
        const existingUser = await authApi
            .getUserByEmail(data.email)
            .then((user) => user)
            .catch((error) => {
            const code = typeof error === "object" &&
                error !== null &&
                "code" in error &&
                typeof error.code === "string"
                ? String(error.code)
                : "";
            if (code === "auth/user-not-found")
                return null;
            throw error;
        });
        if (existingUser) {
            // `PLAT-002` entrega 2: una cuenta que ya existe no se crea otra vez. A un
            // administrador se le dan más conjuntos editándolo; la consola lo detecta antes de
            // llegar aquí, y esto queda como red para la carrera o la cuenta sin perfil.
            throw new https_1.HttpsError("already-exists", "Ya existe una cuenta con ese correo. Si es de un administrador, edítalo en la lista para darle más conjuntos.");
        }
        const userRecord = await authApi.createUser({
            email: data.email,
            password: data.temporaryPassword,
            displayName: data.fullName,
            emailVerified: true,
            disabled: data.status !== "active",
        });
        const now = firestore_1.Timestamp.now();
        const batch = db.batch();
        batch.set(db.collection("users").doc(userRecord.uid), {
            uid: userRecord.uid,
            email: data.email,
            fullName: data.fullName,
            role: "tenant_admin",
            tenantId: data.tenantId,
            status: data.status,
            createdAt: now,
            updatedAt: now,
        }, { merge: true });
        // Una membresía por conjunto marcado. `compartida` es de SOLO presentación: la lista
        // de `/admin/users` no puede leer las membresías de otros conjuntos, y lo que decide
        // (E2-R8) consulta las reales.
        for (const id of data.tenantIds) {
            batch.set(db.collection("tenantUsers").doc(`${id}_${userRecord.uid}`), {
                uid: userRecord.uid,
                tenantId: id,
                fullName: data.fullName,
                email: data.email,
                role: "tenant_admin",
                status: data.status,
                compartida: data.tenantIds.length > 1,
                createdAt: now,
                updatedAt: now,
            }, { merge: true });
        }
        try {
            await batch.commit();
            await authApi.setCustomUserClaims(userRecord.uid, {
                role: "tenant_admin",
                tenantId: data.tenantId,
            });
        }
        catch (persistError) {
            await Promise.allSettled([
                db.collection("users").doc(userRecord.uid).delete(),
                ...data.tenantIds.map((id) => db.collection("tenantUsers").doc(`${id}_${userRecord.uid}`).delete()),
                authApi.deleteUser(userRecord.uid),
            ]);
            throw persistError;
        }
        await sendOnboardingInvite(userRecord.uid, data.email, data.fullName, data.tenantId, "tenant_admin");
        try {
            for (const id of data.tenantIds) {
                await writeAuditLog(id, request.auth?.uid, "create_tenant_admin", {
                    adminUid: userRecord.uid,
                    email: data.email,
                    conjuntos: data.tenantIds.length,
                });
            }
        }
        catch (auditError) {
            console.warn("[createTenantAdmin] audit log write failed", {
                operationId,
                tenantId: data.tenantId,
                adminUid: userRecord.uid,
                error: auditError,
            });
        }
        return { uid: userRecord.uid };
    }
    catch (error) {
        console.error("[createTenantAdmin] failed", {
            operationId,
            actorUid: request.auth?.uid,
            payload: {
                tenantId: request.data?.tenantId,
                email: request.data?.email,
                status: request.data?.status,
            },
            error,
        });
        throw mapTenantAdminError(error, "No fue posible crear el admin de tenant.");
    }
});
exports.updateTenantAdmin = (0, demo_read_only_1.onCall)({
    cors: http_config_1.callableCorsOrigins,
    invoker: "public",
}, async (request) => {
    assertSuperadmin(request.auth);
    const operationId = `updateTenantAdmin_${Date.now()}`;
    try {
        const data = normalizeUpdateTenantAdminPayload(request.data);
        // `PLAT-002` entrega 2: esto ya NO muda a nadie de conjunto. Hasta el 11 sep 2026,
        // cambiar el selector borraba la membresía del conjunto anterior —y por eso «un
        // correo de admin, un solo conjunto» se vivía como regla—. Dar y quitar conjuntos
        // vive en `setTenantAdminAccess`; aquí solo nombre, correo y estado de la persona,
        // copiados a todas sus membresías de admin. El estado sigue siendo de la CUENTA
        // entera —deshabilita la de Auth—, y la consola lo dice.
        const perfilSnap = await db.collection("users").doc(data.uid).get();
        if (!perfilSnap.exists) {
            throw new https_1.HttpsError("not-found", "Esa cuenta no existe.");
        }
        const conjuntoEspejo = normalizeText(perfilSnap.data().tenantId);
        const authApi = (0, auth_1.getAuth)();
        await authApi.updateUser(data.uid, {
            email: data.email,
            displayName: data.fullName,
            disabled: data.status !== "active",
        });
        const now = firestore_1.Timestamp.now();
        const batch = db.batch();
        batch.set(db.collection("users").doc(data.uid), {
            uid: data.uid,
            email: data.email,
            fullName: data.fullName,
            status: data.status,
            updatedAt: now,
        }, { merge: true });
        const membresias = await db.collection("tenantUsers").where("uid", "==", data.uid).get();
        for (const membresia of membresias.docs) {
            const rol = membresia.data().role;
            if (rol !== "tenant_admin" && rol !== "admin_tenant")
                continue;
            batch.set(membresia.ref, { fullName: data.fullName, email: data.email, status: data.status, updatedAt: now }, { merge: true });
        }
        await batch.commit();
        try {
            await writeAuditLog(conjuntoEspejo, request.auth?.uid, "update_tenant_admin", {
                adminUid: data.uid,
                status: data.status,
            });
        }
        catch (auditError) {
            console.warn("[updateTenantAdmin] audit log write failed", {
                operationId,
                tenantId: conjuntoEspejo,
                adminUid: data.uid,
                error: auditError,
            });
        }
        return { uid: data.uid };
    }
    catch (error) {
        console.error("[updateTenantAdmin] failed", {
            operationId,
            actorUid: request.auth?.uid,
            payload: {
                uid: request.data?.uid,
                tenantId: request.data?.tenantId,
                email: request.data?.email,
                status: request.data?.status,
            },
            error,
        });
        throw mapTenantAdminError(error, "No fue posible actualizar el admin de tenant.");
    }
});
exports.setTenantAdminAccess = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    assertSuperadmin(request.auth);
    const uid = normalizeText(request.data?.uid);
    const tenantIds = Array.isArray(request.data?.tenantIds)
        ? request.data.tenantIds.map((id) => normalizeText(typeof id === "string" ? id : "")).filter(Boolean)
        : null;
    if (!uid || !tenantIds) {
        throw new https_1.HttpsError("invalid-argument", "Faltan la persona o la lista de conjuntos.");
    }
    const resultado = await (0, acceso_de_administradores_1.aplicarAccesoDeAdministrador)({
        uid,
        tenantIds,
        confirmarCambioDeRol: request.data?.confirmarCambioDeRol === true,
        simular: request.data?.simular === true,
    });
    if (resultado.aplicado) {
        const { plan } = resultado;
        for (const tenantId of [...plan.crear, ...plan.convertir]) {
            await writeAuditLog(tenantId, request.auth?.uid, "grant_tenant_admin_access", {
                uid,
                convertido: plan.convertir.includes(tenantId),
                rolFinal: plan.rolFinal,
            });
        }
        for (const tenantId of [...plan.quitar, ...plan.devolverAResidente]) {
            await writeAuditLog(tenantId, request.auth?.uid, "revoke_tenant_admin_access", {
                uid,
                devueltoAResidente: plan.devolverAResidente.includes(tenantId),
                rolFinal: plan.rolFinal,
            });
        }
    }
    return resultado;
});
exports.createTenantOperationalUser = (0, demo_read_only_1.onCall)({
    cors: http_config_1.callableCorsOrigins,
    invoker: "public",
    secrets: [email_1.resendApiKey],
}, async (request) => {
    if (!request.auth?.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte para crear usuarios.");
    }
    const operationId = `createTenantOperationalUser_${Date.now()}`;
    try {
        const data = normalizeCreateTenantOperationalUserPayload(request.data);
        const actor = await assertActiveTenantAdmin(data.tenantId, request.auth.uid);
        const targetTenantId = actor.tenantId;
        const tenantRef = db.collection("tenants").doc(targetTenantId);
        const tenantSnap = await tenantRef.get();
        if (!tenantSnap.exists) {
            throw new https_1.HttpsError("not-found", "El tenant no existe.");
        }
        // `PRD-V-FIX-005` · R2, opción A de David (11 sep): en una prueba se puede dar de alta al
        // portero real —la guía lo propone—, pero el alta no puede servir de oráculo para saber
        // quién tiene cuenta: los intentos tienen tope, contado ANTES de buscar el correo.
        if ((0, trial_modules_1.esAmbienteDePrueba)(tenantSnap.data()?.status)) {
            const permitido = await (0, limites_de_intentos_1.consumirIntento)(`operativos-en-prueba:${targetTenantId}`, trial_modules_1.MAX_OPERATIVOS_EN_PRUEBA, trial_modules_1.VENTANA_DE_PRUEBA_MS);
            if (!permitido)
                throw new https_1.HttpsError("resource-exhausted", trial_modules_1.MENSAJE_TOPE_DE_PRUEBA);
        }
        // `PLAT-006`: sobre el conjunto REAL del actor, no sobre el que vino en la
        // petición — `assertActiveTenantAdmin` ya lo resolvió arriba.
        await (0, buzones_admisibles_1.assertBuzonAdmisible)(targetTenantId, data.email);
        const authApi = (0, auth_1.getAuth)();
        const existingUser = await authApi
            .getUserByEmail(data.email)
            .then((user) => user)
            .catch((error) => {
            const code = typeof error === "object" &&
                error !== null &&
                "code" in error &&
                typeof error.code === "string"
                ? String(error.code)
                : "";
            if (code === "auth/user-not-found")
                return null;
            throw error;
        });
        if (existingUser) {
            throw new https_1.HttpsError("already-exists", "Ya existe un usuario con ese correo.");
        }
        const userRecord = await authApi.createUser({
            email: data.email,
            password: data.temporaryPassword,
            displayName: data.fullName,
            emailVerified: true,
            disabled: data.status !== "active",
        });
        const now = firestore_1.Timestamp.now();
        const batch = db.batch();
        batch.set(db.collection("users").doc(userRecord.uid), {
            uid: userRecord.uid,
            email: data.email,
            fullName: data.fullName,
            role: data.role,
            tenantId: targetTenantId,
            status: data.status,
            createdAt: now,
            updatedAt: now,
        }, { merge: true });
        batch.set(db.collection("tenantUsers").doc(`${targetTenantId}_${userRecord.uid}`), {
            uid: userRecord.uid,
            tenantId: targetTenantId,
            fullName: data.fullName,
            email: data.email,
            role: data.role,
            status: data.status,
            createdAt: now,
            updatedAt: now,
        }, { merge: true });
        try {
            await batch.commit();
            await authApi.setCustomUserClaims(userRecord.uid, {
                role: data.role,
                tenantId: targetTenantId,
            });
        }
        catch (persistError) {
            await Promise.allSettled([
                db.collection("users").doc(userRecord.uid).delete(),
                db.collection("tenantUsers").doc(`${targetTenantId}_${userRecord.uid}`).delete(),
                authApi.deleteUser(userRecord.uid),
            ]);
            throw persistError;
        }
        await sendOnboardingInvite(userRecord.uid, data.email, data.fullName, targetTenantId, data.role);
        await writeAuditLog(targetTenantId, request.auth.uid, "create_tenant_operational_user", {
            uid: userRecord.uid,
            email: data.email,
            role: data.role,
        });
        return {
            uid: userRecord.uid,
            tenantId: targetTenantId,
            role: data.role,
            email: data.email,
        };
    }
    catch (error) {
        console.error("[createTenantOperationalUser] failed", {
            operationId,
            actorUid: request.auth?.uid,
            payload: {
                tenantId: request.data?.tenantId,
                email: request.data?.email,
                role: request.data?.role,
                status: request.data?.status,
            },
            error,
        });
        throw mapTenantAdminError(error, "No fue posible crear el usuario operativo.");
    }
});
exports.setOperationalUserStatus = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    }
    const tenantId = normalizeText(request.data?.tenantId);
    const targetUid = normalizeText(request.data?.uid);
    const status = request.data?.status;
    if (!tenantId || !targetUid || (status !== "active" && status !== "inactive")) {
        throw new https_1.HttpsError("invalid-argument", "tenantId, uid y status (active|inactive) son requeridos.");
    }
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const targetTenantId = actor.tenantId;
    // No puedes desactivarte a ti mismo (evita auto-lockout).
    if (targetUid === request.auth.uid && status === "inactive") {
        throw new https_1.HttpsError("failed-precondition", "No puedes desactivar tu propia cuenta.");
    }
    // El objetivo debe ser un usuario operativo del mismo tenant.
    const membershipRef = db.collection("tenantUsers").doc(`${targetTenantId}_${targetUid}`);
    const membershipSnap = await membershipRef.get();
    if (!membershipSnap.exists) {
        throw new https_1.HttpsError("not-found", "El usuario no pertenece a este tenant.");
    }
    const targetRole = membershipSnap.data().role;
    if (targetRole !== "tenant_admin" && targetRole !== "security_guard") {
        throw new https_1.HttpsError("failed-precondition", "Solo puedes gestionar usuarios operativos (admin o guarda).");
    }
    // `PLAT-002` E2-R8: esto es de la CUENTA entera —deshabilita la de Auth—, así que
    // desde un conjunto no se toca a quien tiene acceso a otros.
    if (await (0, tenant_membership_1.tieneAccesoAOtrosConjuntos)(targetUid, targetTenantId)) {
        throw new https_1.HttpsError("failed-precondition", tenant_membership_1.MENSAJE_CUENTA_COMPARTIDA);
    }
    // Guardrail: no dejar el tenant sin ningún admin activo.
    if (targetRole === "tenant_admin" && status === "inactive") {
        const admins = await db
            .collection("tenantUsers")
            .where("tenantId", "==", targetTenantId)
            .where("role", "==", "tenant_admin")
            .get();
        const remainingActive = admins.docs.filter((d) => {
            const data = d.data();
            return d.id !== `${targetTenantId}_${targetUid}` && (data.status ?? "active") === "active";
        }).length;
        if (remainingActive === 0) {
            throw new https_1.HttpsError("failed-precondition", "No puedes desactivar al último administrador activo del conjunto.");
        }
    }
    const now = firestore_1.Timestamp.now();
    const batch = db.batch();
    batch.set(db.collection("users").doc(targetUid), { status, updatedAt: now }, { merge: true });
    batch.set(membershipRef, { status, updatedAt: now }, { merge: true });
    await batch.commit();
    const authApi = (0, auth_1.getAuth)();
    await authApi.updateUser(targetUid, { disabled: status === "inactive" });
    if (status === "inactive") {
        await authApi.revokeRefreshTokens(targetUid);
    }
    await writeAuditLog(targetTenantId, request.auth.uid, "set_operational_user_status", {
        uid: targetUid,
        role: targetRole,
        status,
    });
    return { ok: true, status };
});
exports.updateOperationalUser = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    }
    const tenantId = normalizeText(request.data?.tenantId);
    const targetUid = normalizeText(request.data?.uid);
    const fullName = request.data?.fullName !== undefined ? normalizeText(request.data.fullName) : undefined;
    const role = request.data?.role !== undefined
        ? normalizeText(request.data.role)
        : undefined;
    if (!tenantId || !targetUid) {
        throw new https_1.HttpsError("invalid-argument", "tenantId y uid son requeridos.");
    }
    if (fullName === undefined && role === undefined) {
        throw new https_1.HttpsError("invalid-argument", "No hay cambios para aplicar.");
    }
    if (fullName !== undefined && !fullName) {
        throw new https_1.HttpsError("invalid-argument", "El nombre no puede estar vacío.");
    }
    if (role !== undefined) {
        assertOperationalRole(role);
    }
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const targetTenantId = actor.tenantId;
    const membershipRef = db.collection("tenantUsers").doc(`${targetTenantId}_${targetUid}`);
    const membershipSnap = await membershipRef.get();
    if (!membershipSnap.exists) {
        throw new https_1.HttpsError("not-found", "El usuario no pertenece a este tenant.");
    }
    const membership = membershipSnap.data();
    const currentRole = membership.role;
    if (currentRole !== "tenant_admin" && currentRole !== "security_guard") {
        throw new https_1.HttpsError("failed-precondition", "Solo puedes editar usuarios operativos (admin o guarda).");
    }
    // `PLAT-002` E2-R8: el nombre y el rol se escriben en `users` y en el claim, que son
    // de la cuenta entera. A quien tiene acceso a otros conjuntos lo gestiona Vivaru.
    if (await (0, tenant_membership_1.tieneAccesoAOtrosConjuntos)(targetUid, targetTenantId)) {
        throw new https_1.HttpsError("failed-precondition", tenant_membership_1.MENSAJE_CUENTA_COMPARTIDA);
    }
    const roleChanged = role !== undefined && role !== currentRole;
    // Guardrail: no degradar al último admin activo a guarda.
    if (roleChanged && currentRole === "tenant_admin" && role === "security_guard") {
        const admins = await db
            .collection("tenantUsers")
            .where("tenantId", "==", targetTenantId)
            .where("role", "==", "tenant_admin")
            .get();
        const remainingActive = admins.docs.filter((d) => {
            const data = d.data();
            return d.id !== `${targetTenantId}_${targetUid}` && (data.status ?? "active") === "active";
        }).length;
        if (remainingActive === 0) {
            throw new https_1.HttpsError("failed-precondition", "No puedes cambiar el rol del último administrador activo del conjunto.");
        }
    }
    const now = firestore_1.Timestamp.now();
    const updates = { updatedAt: now };
    if (fullName !== undefined)
        updates.fullName = fullName;
    if (role !== undefined)
        updates.role = role;
    const batch = db.batch();
    batch.set(db.collection("users").doc(targetUid), updates, { merge: true });
    batch.set(membershipRef, updates, { merge: true });
    await batch.commit();
    const authApi = (0, auth_1.getAuth)();
    if (fullName !== undefined) {
        await authApi.updateUser(targetUid, { displayName: fullName });
    }
    if (roleChanged && role !== undefined) {
        await authApi.setCustomUserClaims(targetUid, { role, tenantId: targetTenantId });
        await authApi.revokeRefreshTokens(targetUid); // fuerza refresco del nuevo claim
    }
    await writeAuditLog(targetTenantId, request.auth.uid, "update_operational_user", {
        uid: targetUid,
        fullName: fullName ?? null,
        role: role ?? null,
        roleChanged,
    });
    return { ok: true };
});
exports.setCommitteeMembership = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    }
    const tenantId = normalizeText(request.data?.tenantId);
    const targetUid = normalizeText(request.data?.uid);
    const quiereLaMarca = request.data?.isCommittee;
    if (!tenantId || !targetUid) {
        throw new https_1.HttpsError("invalid-argument", "tenantId y uid son requeridos.");
    }
    // Sin esto, un `undefined` se leería como «retirar» y una llamada mal
    // formada retiraría permisos en silencio.
    if (typeof quiereLaMarca !== "boolean") {
        throw new https_1.HttpsError("invalid-argument", "isCommittee debe ser true o false.");
    }
    // **El superadmin sale primero, y a propósito**: soporte necesita operar un
    // conjunto suspendido. El administrador del conjunto sí pasa por
    // `assertActiveTenantAdmin`, que lleva `assertTenantOperable` dentro — de
    // ahí sale `CA13`.
    const esSuperadmin = request.auth.token?.role === "superadmin";
    const targetTenantId = esSuperadmin
        ? tenantId
        : (await assertActiveTenantAdmin(tenantId, request.auth.uid)).tenantId;
    await (0, feature_flags_1.assertFeatureEnabled)("producto-rol-consejo", targetTenantId);
    const resultado = await (0, rol_consejo_1.aplicarMarcaDeConsejo)({
        tenantId: targetTenantId,
        actorUid: request.auth.uid,
        targetUid,
        quiereLaMarca,
    });
    // `RN-08`. **Solo si cambió algo**: una llamada idempotente no es un acto que
    // auditar, y llenar el registro de no-actos entierra los que sí lo son.
    // Sin campos `undefined`: `writeAuditLog` audita FUERA de la transacción y
    // uno haría fallar la callable DESPUÉS de que la marca ya esté escrita.
    if (resultado.cambiado) {
        await writeAuditLog(targetTenantId, request.auth.uid, "set_committee_membership", {
            uid: targetUid,
            isCommittee: quiereLaMarca,
            porSuperadmin: esSuperadmin,
        });
    }
    return resultado;
});
exports.registerMeterReading = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const d = request.data;
    const tenantId = normalizeText(d?.tenantId);
    const serviceId = normalizeText(d?.serviceId);
    const unitId = normalizeText(d?.unitId);
    const period = normalizeText(d?.period);
    if (!tenantId || !serviceId || !unitId || !period) {
        throw new https_1.HttpsError("invalid-argument", "Faltan el conjunto, el servicio, la unidad o el período.");
    }
    if (typeof d?.current !== "number") {
        throw new https_1.HttpsError("invalid-argument", "La lectura actual es obligatoria.");
    }
    // `assertActiveTenantAdmin` lleva `assertTenantOperable` dentro: de ahí sale
    // que un conjunto suspendido no pueda registrar lecturas (`CA14`).
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    await (0, feature_flags_1.assertFeatureEnabled)("producto-medicion-de-consumos", actor.tenantId);
    const r = await (0, medicion_de_consumos_1.registrarLectura)({
        tenantId: actor.tenantId,
        serviceId, unitId, period,
        current: d.current,
        photoUrl: normalizeText(d?.photoUrl) || undefined,
        actorUid: request.auth.uid,
    });
    // Sin campos `undefined`: `writeAuditLog` audita FUERA de la transacción y
    // uno haría fallar la callable después de que la lectura ya esté escrita.
    await writeAuditLog(actor.tenantId, request.auth.uid, "register_meter_reading", {
        serviceId, unitId, period,
        consumption: r.consumption,
        esLineaBase: r.esLineaBase,
        reinicio: r.reinicio,
    });
    return r;
});
exports.closeMeterPeriod = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const tenantId = normalizeText(request.data?.tenantId);
    const serviceId = normalizeText(request.data?.serviceId);
    const period = normalizeText(request.data?.period);
    if (!tenantId || !serviceId || !period) {
        throw new https_1.HttpsError("invalid-argument", "Faltan el conjunto, el servicio o el período.");
    }
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    await (0, feature_flags_1.assertFeatureEnabled)("producto-medicion-de-consumos", actor.tenantId);
    const r = await (0, medicion_de_consumos_1.cerrarPeriodo)({
        tenantId: actor.tenantId, serviceId, period, actorUid: request.auth.uid,
    });
    await writeAuditLog(actor.tenantId, request.auth.uid, "close_meter_period", {
        serviceId, period, lecturas: r.lecturas,
    });
    return r;
});
exports.reopenMeterPeriod = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const tenantId = normalizeText(request.data?.tenantId);
    const serviceId = normalizeText(request.data?.serviceId);
    const period = normalizeText(request.data?.period);
    if (!tenantId || !serviceId || !period) {
        throw new https_1.HttpsError("invalid-argument", "Faltan el conjunto, el servicio o el período.");
    }
    // **Reabrir NO comprueba la bandera**, por lo mismo que anular un informe:
    // apagarla no puede dejar períodos cerrados sin forma de corregirlos.
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const r = await (0, medicion_de_consumos_1.reabrirPeriodo)({ tenantId: actor.tenantId, serviceId, period });
    await writeAuditLog(actor.tenantId, request.auth.uid, "reopen_meter_period", {
        serviceId, period, lecturas: r.lecturas,
    });
    return r;
});
/**
 * `FEAT-008` entrega 2 · cobra el consumo del período.
 *
 * **Callable sin discusión**: escribe en tres colecciones a la vez —campaña,
 * cargos y las lecturas que pasan a `cobrado`—, mueve dinero y no puede ser
 * falsificable. Es el mismo camino de `distributeExpense`.
 */
exports.billConsumptionPeriod = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const d = request.data;
    const tenantId = normalizeText(d?.tenantId);
    const serviceId = normalizeText(d?.serviceId);
    const period = normalizeText(d?.period);
    if (!tenantId || !serviceId || !period) {
        throw new https_1.HttpsError("invalid-argument", "Faltan el conjunto, el servicio o el período.");
    }
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    await (0, feature_flags_1.assertFeatureEnabled)("producto-medicion-de-consumos", actor.tenantId);
    const r = await (0, medicion_de_consumos_1.generarCorridaDeConsumo)({
        tenantId: actor.tenantId,
        serviceId,
        period,
        dueDate: normalizeText(d?.dueDate) || undefined,
        dryRun: d?.dryRun === true,
    }, request.auth.uid);
    // **La vista previa no se audita**: no cambia nada, y llenar el registro de
    // no-actos entierra los que sí lo son. Un reintento idempotente tampoco.
    if (!r.dryRun && r.created) {
        await writeAuditLog(actor.tenantId, request.auth.uid, "bill_consumption_period", {
            serviceId,
            period,
            campaignId: r.campaignId ?? "",
            unidades: r.lines.length,
            total: r.total,
            sinLectura: r.sinLectura.length,
        });
    }
    return r;
});
exports.deleteOperationalUser = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    }
    const tenantId = normalizeText(request.data?.tenantId);
    const targetUid = normalizeText(request.data?.uid);
    if (!tenantId || !targetUid) {
        throw new https_1.HttpsError("invalid-argument", "tenantId y uid son requeridos.");
    }
    if (targetUid === request.auth.uid) {
        throw new https_1.HttpsError("failed-precondition", "No puedes eliminar tu propia cuenta.");
    }
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const targetTenantId = actor.tenantId;
    const membershipRef = db.collection("tenantUsers").doc(`${targetTenantId}_${targetUid}`);
    const membershipSnap = await membershipRef.get();
    if (!membershipSnap.exists) {
        throw new https_1.HttpsError("not-found", "El usuario no pertenece a este tenant.");
    }
    const membership = membershipSnap.data();
    if (membership.role !== "tenant_admin" && membership.role !== "security_guard") {
        throw new https_1.HttpsError("failed-precondition", "Solo puedes eliminar usuarios operativos (admin o guarda).");
    }
    // `PLAT-002` E2-R8: borrar la cuenta la sacaría de TODOS sus conjuntos y dejaría
    // membresías huérfanas en los otros.
    if (await (0, tenant_membership_1.tieneAccesoAOtrosConjuntos)(targetUid, targetTenantId)) {
        throw new https_1.HttpsError("failed-precondition", tenant_membership_1.MENSAJE_CUENTA_COMPARTIDA);
    }
    // Solo usuarios ya desactivados (soft-delete previo obligatorio).
    if ((membership.status ?? "active") !== "inactive") {
        throw new https_1.HttpsError("failed-precondition", "Primero debes desactivar al usuario; luego podrás eliminarlo.");
    }
    const authApi = (0, auth_1.getAuth)();
    const results = await Promise.allSettled([
        db.collection("users").doc(targetUid).delete(),
        membershipRef.delete(),
        authApi.deleteUser(targetUid).catch((error) => {
            const code = typeof error === "object" && error !== null && "code" in error
                ? String(error.code)
                : "";
            if (code === "auth/user-not-found")
                return; // ya no existe en Auth: ok
            throw error;
        }),
    ]);
    const failed = results.find((r) => r.status === "rejected");
    if (failed && failed.status === "rejected") {
        console.error("[deleteOperationalUser] partial failure", failed.reason);
        throw new https_1.HttpsError("internal", "No fue posible completar la eliminación. Reintenta.");
    }
    await writeAuditLog(targetTenantId, request.auth.uid, "delete_operational_user", {
        uid: targetUid,
        role: membership.role,
    });
    return { ok: true };
});
// ── Revocar el acceso de un residente al borrarlo ────────────────────────────
//
// La lógica vive en `resident-access.ts`; aquí solo se expone, se valida que
// quien llama sea administrador activo del conjunto, y se deja el rastro.
//
// **Se llama ANTES de borrar la ficha, no después.** Si esto falla, el borrado
// se aborta y la persona sigue listada — que es molesto pero honesto. Al revés
// —ficha borrada, acceso vivo— es exactamente el defecto que esta función cierra,
// y encima con el diálogo prometiendo lo contrario.
exports.revokeResidentAccess = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    if (!request.auth?.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    }
    const tenantId = normalizeText(request.data?.tenantId);
    if (!tenantId) {
        throw new https_1.HttpsError("invalid-argument", "tenantId es requerido.");
    }
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const resultado = await (0, resident_access_1.revocarAccesoDeResidente)({ tenantId: actor.tenantId, personId: normalizeText(request.data?.personId) }, request.auth.uid);
    // Solo se audita cuando de verdad había una cuenta que cerrar: anotar los
    // residentes sin acceso llenaría el registro de ruido y escondería lo que
    // importa.
    if (resultado.revoked) {
        await writeAuditLog(actor.tenantId, request.auth.uid, "revoke_resident_access", {
            personId: normalizeText(request.data?.personId),
            uid: resultado.uid,
            accion: resultado.accion,
            motivo: resultado.motivo,
        });
    }
    else if (resultado.accion === "sin-membresia") {
        // `PRD-V-FIX-004`: una ficha que apuntaba a una cuenta ajena SÍ se anota. No hubo
        // nada que cerrar, pero es la huella de un puntero falso: con la regla de `people`
        // cerrada, solo puede venir de datos viejos o de un intento.
        await writeAuditLog(actor.tenantId, request.auth.uid, "revoke_resident_access_skipped", {
            personId: normalizeText(request.data?.personId),
            accion: resultado.accion,
            motivo: resultado.motivo,
        });
    }
    return resultado;
});
exports.createDocumentFolder = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    }
    const tenantId = normalizeText(request.data?.tenantId);
    const name = normalizeText(request.data?.name);
    const parentId = request.data?.parentId ? normalizeText(request.data.parentId) : null;
    const description = request.data?.description !== undefined ? normalizeText(request.data.description) : "";
    if (!tenantId || !name) {
        throw new https_1.HttpsError("invalid-argument", "tenantId y name son requeridos.");
    }
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const targetTenantId = actor.tenantId;
    let depth = 0;
    let parentPath = "";
    if (parentId) {
        const parentSnap = await db.collection("documentFolders").doc(parentId).get();
        if (!parentSnap.exists) {
            throw new https_1.HttpsError("not-found", "La carpeta padre no existe.");
        }
        const parent = parentSnap.data();
        if (parent.tenantId !== targetTenantId) {
            throw new https_1.HttpsError("permission-denied", "La carpeta padre es de otro tenant.");
        }
        depth = (parent.depth ?? 0) + 1;
        if (depth > 4) {
            throw new https_1.HttpsError("failed-precondition", "Máximo 4 niveles de subcarpetas bajo la carpeta madre.");
        }
        parentPath = parent.path ?? parentId;
    }
    const profileSnap = await db.collection("users").doc(request.auth.uid).get();
    const createdByName = profileSnap.data()?.fullName ?? "";
    const now = firestore_1.Timestamp.now();
    const ref = db.collection("documentFolders").doc();
    const path = parentId ? `${parentPath}/${ref.id}` : ref.id;
    await ref.set({
        tenantId: targetTenantId,
        name,
        description,
        parentId,
        path,
        depth,
        createdBy: request.auth.uid,
        createdByName,
        createdAt: now,
        updatedAt: now,
    });
    await writeAuditLog(targetTenantId, request.auth.uid, "create_document_folder", {
        folderId: ref.id,
        parentId,
        depth,
    });
    return { ok: true, folderId: ref.id, depth, path };
});
// Carpetas de sistema (find-or-create). Alojan archivos de cada fuente; son
// protegidas (no se renombran/mueven/eliminan) y usan el color reservado "system".
const SYSTEM_FOLDERS = {
    communications: { name: "Comunicados", description: "Adjuntos de los comunicados publicados. Carpeta del sistema." },
    regulations: { name: "Reglamentos", description: "Reglamentos del conjunto. Carpeta del sistema." },
    committee_agreements: { name: "Acuerdos de comité", description: "Actas y acuerdos de comité. Carpeta del sistema." },
    payment_receipts: { name: "Comprobantes de pago", description: "Comprobantes de pago aprobados de los residentes. Carpeta del sistema." },
    billing_closures: { name: "Cierres de cartera", description: "Reportes de cierre de períodos de cartera. Carpeta del sistema." },
    committee_reports: { name: "Reportes de comité", description: "Reportes de comité generados por período. Carpeta del sistema." },
    cartera_history: { name: "Histórico de cartera", description: "Histórico de recaudo (esperado vs cobrado) y morosos. Carpeta del sistema." },
    // `L-22`: lo que SUBE la administración, no lo que genera el producto. Su gemelo en `storage.rules`
    // es la carpeta `cartera-reports`, dentro de las financieras: si cambia una, cambia la otra.
    cartera_reports: { name: "Informes del contador", description: "Informes del contador sobre la cartera, subidos por la administración. Carpeta del sistema." },
    monthly_reports: { name: "Informes mensuales", description: "Informes económicos mensuales emitidos y firmados. Carpeta del sistema." },
    ledger_history: { name: "Histórico del libro", description: "Movimientos del libro guardados por período. Carpeta del sistema." },
};
async function ensureSystemFolderImpl(tenantId, actorUid, systemKey) {
    const cfg = SYSTEM_FOLDERS[systemKey];
    if (!cfg)
        throw new https_1.HttpsError("invalid-argument", "Carpeta de sistema desconocida.");
    const existing = await db
        .collection("documentFolders")
        .where("tenantId", "==", tenantId)
        .where("systemKey", "==", systemKey)
        .limit(1)
        .get();
    if (!existing.empty) {
        const found = existing.docs[0];
        const data = found.data();
        if (data.color !== "system" || data.system !== true) {
            await found.ref.update({ color: "system", system: true, updatedAt: firestore_1.Timestamp.now() });
        }
        return found.id;
    }
    const profileSnap = await db.collection("users").doc(actorUid).get();
    const createdByName = profileSnap.data()?.fullName ?? "";
    const now = firestore_1.Timestamp.now();
    const ref = db.collection("documentFolders").doc();
    await ref.set({
        tenantId,
        name: cfg.name,
        description: cfg.description,
        parentId: null,
        path: ref.id,
        depth: 0,
        color: "system",
        system: true,
        systemKey,
        createdBy: actorUid,
        createdByName,
        createdAt: now,
        updatedAt: now,
    });
    await writeAuditLog(tenantId, actorUid, "ensure_system_folder", { folderId: ref.id, systemKey });
    return ref.id;
}
exports.ensureSystemFolder = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const tenantId = normalizeText(request.data?.tenantId);
    const systemKey = normalizeText(request.data?.systemKey);
    if (!tenantId || !systemKey)
        throw new https_1.HttpsError("invalid-argument", "tenantId y systemKey requeridos.");
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const folderId = await ensureSystemFolderImpl(actor.tenantId, request.auth.uid, systemKey);
    return { folderId };
});
// Compatibilidad: el flujo de comunicados sigue llamando este nombre.
exports.ensureCommunicationsFolder = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const tenantId = normalizeText(request.data?.tenantId);
    if (!tenantId)
        throw new https_1.HttpsError("invalid-argument", "tenantId requerido.");
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const folderId = await ensureSystemFolderImpl(actor.tenantId, request.auth.uid, "communications");
    return { folderId };
});
// Actualizar carpeta: nombre, descripción y/o color (no cambia path/depth/parent;
// integridad intacta). El nombre del callable se conserva por compatibilidad.
const FOLDER_COLORS = ["gray", "blue", "green", "amber", "purple", "teal"];
exports.renameDocumentFolder = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const tenantId = normalizeText(request.data?.tenantId);
    const folderId = normalizeText(request.data?.folderId);
    const name = request.data?.name !== undefined ? normalizeText(request.data.name) : undefined;
    const description = request.data?.description !== undefined ? normalizeText(request.data.description) : undefined;
    const color = request.data?.color !== undefined ? normalizeText(request.data.color) : undefined;
    if (!tenantId || !folderId) {
        throw new https_1.HttpsError("invalid-argument", "tenantId y folderId son requeridos.");
    }
    if (name === undefined && description === undefined && color === undefined) {
        throw new https_1.HttpsError("invalid-argument", "No hay cambios para aplicar.");
    }
    if (name !== undefined && !name)
        throw new https_1.HttpsError("invalid-argument", "El nombre no puede estar vacío.");
    if (color !== undefined && !FOLDER_COLORS.includes(color))
        throw new https_1.HttpsError("invalid-argument", "Color no permitido.");
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const ref = db.collection("documentFolders").doc(folderId);
    const snap = await ref.get();
    if (!snap.exists || snap.data().tenantId !== actor.tenantId) {
        throw new https_1.HttpsError("not-found", "La carpeta no existe en este tenant.");
    }
    if (snap.data().system === true) {
        throw new https_1.HttpsError("failed-precondition", "Es una carpeta del sistema y no se puede modificar.");
    }
    const updates = { updatedAt: firestore_1.Timestamp.now() };
    if (name !== undefined)
        updates.name = name;
    if (description !== undefined)
        updates.description = description;
    if (color !== undefined)
        updates.color = color;
    await ref.update(updates);
    await writeAuditLog(actor.tenantId, request.auth.uid, "update_document_folder", { folderId, name, color });
    return { ok: true };
});
// Eliminar carpeta: solo si está vacía (sin subcarpetas ni documentos).
exports.deleteDocumentFolder = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const tenantId = normalizeText(request.data?.tenantId);
    const folderId = normalizeText(request.data?.folderId);
    if (!tenantId || !folderId)
        throw new https_1.HttpsError("invalid-argument", "tenantId y folderId son requeridos.");
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const ref = db.collection("documentFolders").doc(folderId);
    const snap = await ref.get();
    if (!snap.exists || snap.data().tenantId !== actor.tenantId) {
        throw new https_1.HttpsError("not-found", "La carpeta no existe en este tenant.");
    }
    if (snap.data().system === true) {
        throw new https_1.HttpsError("failed-precondition", "Es una carpeta del sistema y no se puede eliminar.");
    }
    const subs = await db
        .collection("documentFolders")
        .where("tenantId", "==", actor.tenantId)
        .where("parentId", "==", folderId)
        .limit(1)
        .get();
    if (!subs.empty)
        throw new https_1.HttpsError("failed-precondition", "La carpeta tiene subcarpetas. Vacíala antes de eliminar.");
    const docs = await db
        .collection("documents")
        .where("tenantId", "==", actor.tenantId)
        .where("folderId", "==", folderId)
        .limit(1)
        .get();
    if (!docs.empty)
        throw new https_1.HttpsError("failed-precondition", "La carpeta tiene documentos. Muévelos o elimínalos antes.");
    await ref.delete();
    await writeAuditLog(actor.tenantId, request.auth.uid, "delete_document_folder", { folderId });
    return { ok: true };
});
// Mover carpeta a otra carpeta (o a la raíz). Re-parenta la carpeta y recalcula
// path/depth de todo su subárbol; valida ciclos y que no supere los 4 niveles.
exports.moveDocumentFolder = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const tenantId = normalizeText(request.data?.tenantId);
    const folderId = normalizeText(request.data?.folderId);
    const targetParentId = request.data?.targetParentId ? normalizeText(request.data.targetParentId) : null;
    if (!tenantId || !folderId)
        throw new https_1.HttpsError("invalid-argument", "tenantId y folderId son requeridos.");
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const targetTenantId = actor.tenantId;
    const snap = await db.collection("documentFolders").where("tenantId", "==", targetTenantId).get();
    const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const folder = all.find((f) => f.id === folderId);
    if (!folder)
        throw new https_1.HttpsError("not-found", "La carpeta no existe en este tenant.");
    if (folder.system === true) {
        throw new https_1.HttpsError("failed-precondition", "Es una carpeta del sistema y no se puede mover.");
    }
    const target = targetParentId ? all.find((f) => f.id === targetParentId) : null;
    if (targetParentId && !target)
        throw new https_1.HttpsError("not-found", "La carpeta destino no existe.");
    if (targetParentId === folderId)
        throw new https_1.HttpsError("failed-precondition", "No puedes mover una carpeta dentro de sí misma.");
    const oldPath = folder.path || folder.id;
    if (target && (target.id === folder.id || (target.path || target.id).startsWith(`${oldPath}/`))) {
        throw new https_1.HttpsError("failed-precondition", "No puedes mover una carpeta dentro de una de sus subcarpetas.");
    }
    if ((folder.parentId ?? null) === (targetParentId ?? null)) {
        return { ok: true }; // ya está en ese destino
    }
    const folderDepth = folder.depth ?? 0;
    const newDepth = target ? (target.depth ?? 0) + 1 : 0;
    const descendants = all.filter((f) => (f.path || f.id).startsWith(`${oldPath}/`));
    const subtreeMaxDepth = descendants.reduce((m, f) => Math.max(m, f.depth ?? 0), folderDepth);
    const height = subtreeMaxDepth - folderDepth;
    if (newDepth + height > 4) {
        throw new https_1.HttpsError("failed-precondition", "El movimiento superaría los 4 niveles de subcarpetas.");
    }
    const newPath = target ? `${target.path || target.id}/${folderId}` : folderId;
    const depthDelta = newDepth - folderDepth;
    const now = firestore_1.Timestamp.now();
    const batch = db.batch();
    batch.update(db.collection("documentFolders").doc(folderId), {
        parentId: targetParentId ?? null,
        path: newPath,
        depth: newDepth,
        updatedAt: now,
    });
    for (const d of descendants) {
        batch.update(db.collection("documentFolders").doc(d.id), {
            path: newPath + (d.path || "").slice(oldPath.length),
            depth: (d.depth ?? 0) + depthDelta,
            updatedAt: now,
        });
    }
    await batch.commit();
    await writeAuditLog(targetTenantId, request.auth.uid, "move_document_folder", { folderId, targetParentId, moved: descendants.length + 1 });
    return { ok: true };
});
// Enlace de descarga: verifica admin, audita la descarga y emite una URL firmada de
// corta duración (10 min). Si el service account no puede firmar, cae al fileUrl.
exports.getDocumentDownloadUrl = (0, demo_read_only_1.onCallLectura)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const documentId = normalizeText(request.data?.documentId);
    if (!documentId)
        throw new https_1.HttpsError("invalid-argument", "documentId requerido.");
    const snap = await db.collection("documents").doc(documentId).get();
    if (!snap.exists)
        throw new https_1.HttpsError("not-found", "Documento no encontrado.");
    const docData = snap.data();
    if (!docData.tenantId)
        throw new https_1.HttpsError("failed-precondition", "Documento sin tenant.");
    await assertActiveTenantAdmin(docData.tenantId, request.auth.uid);
    await writeAuditLog(docData.tenantId, request.auth.uid, "download_document", {
        documentId,
        fileName: docData.fileName ?? null,
    });
    let url = docData.fileUrl ?? "";
    if (docData.storagePath) {
        try {
            const [signed] = await (0, storage_1.getStorage)()
                .bucket()
                .file(docData.storagePath)
                .getSignedUrl({ version: "v4", action: "read", expires: Date.now() + 10 * 60 * 1000 });
            url = signed;
        }
        catch (error) {
            console.warn("[getDocumentDownloadUrl] firma no disponible; se usa fileUrl", error);
        }
    }
    if (!url)
        throw new https_1.HttpsError("internal", "No fue posible generar el enlace.");
    return { url };
});
exports.provisionResidentTemporaryAccess = (0, demo_read_only_1.onCall)({
    cors: http_config_1.callableCorsOrigins,
    invoker: "public",
    secrets: [email_1.resendApiKey],
}, async (request) => {
    const tenantId = normalizeText(request.data?.tenantId);
    const personId = normalizeText(request.data?.personId);
    if (!tenantId || !personId) {
        throw new https_1.HttpsError("invalid-argument", "Debes indicar tenant y residente para restablecer la clave.");
    }
    await assertTenantAdminOrSuper({
        tenantId,
        uid: request.auth?.uid,
        role: request.auth?.token?.role,
    });
    // Regla B: en prueba no se invita a personas reales.
    await (0, trial_modules_1.assertCanInviteRealPeople)(tenantId);
    // `PLAT-006`: su gemelo por la marca del conjunto, no por el estado. Las dos
    // conviven — aquélla protege el ambiente que expira, esta el conjunto sin
    // cliente detrás. El correo sale de `people`, así que se lee antes de crear
    // nada: rechazar después dejaría la cuenta hecha y sin correo de acceso.
    const personaSnap = await db.collection("people").doc(personId).get();
    await (0, buzones_admisibles_1.assertBuzonAdmisible)(tenantId, personaSnap.data()?.email);
    try {
        const { isNewUser, ...result } = await upsertResidentTemporaryAccess({
            tenantId,
            personId,
            actorUid: request.auth?.uid,
        });
        // Cuenta nueva → bienvenida; reenvío de acceso a residente existente → restablecimiento.
        await sendPasswordSetupEmail(result.email, result.fullName, isNewUser ? "welcome" : "reset", tenantId);
        return {
            ...result,
            temporaryPasswordSource: "resetLink",
        };
    }
    catch (error) {
        if (error instanceof https_1.HttpsError) {
            throw error;
        }
        console.error("[provisionResidentTemporaryAccess] failed", {
            actorUid: request.auth?.uid,
            tenantId,
            personId,
            error,
        });
        throw new https_1.HttpsError("internal", "No fue posible restablecer la clave temporal del residente.");
    }
});
exports.completeResidentPasswordChange = (0, demo_read_only_1.onCall)({
    cors: http_config_1.callableCorsOrigins,
    invoker: "public",
}, async (request) => {
    if (!request.auth?.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesion para cambiar la contrasena.");
    }
    const uid = request.auth.uid;
    const currentPassword = normalizeText(request.data?.currentPassword);
    const newPassword = normalizeText(request.data?.newPassword);
    const userRef = db.collection("users").doc(uid);
    const userSnap = await userRef.get();
    if (!userSnap.exists) {
        throw new https_1.HttpsError("not-found", "No se encontro el perfil del residente.");
    }
    const profile = userSnap.data();
    const role = normalizeText(profile.role);
    const tenantId = normalizeText(profile.tenantId);
    const documentNumber = normalizeText(profile.documentNumber);
    const mustChangePassword = Boolean(profile.mustChangePassword);
    console.info("[completeResidentPasswordChange] before", {
        uid,
        tenantId,
        role,
        mustChangePassword,
        passwordStatus: normalizeText(profile.passwordStatus),
        temporaryPassword: Boolean(profile.temporaryPassword),
    });
    if (role !== "resident") {
        throw new https_1.HttpsError("permission-denied", "Solo residentes pueden ejecutar este flujo.");
    }
    if (!mustChangePassword) {
        throw new https_1.HttpsError("failed-precondition", "Tu cuenta ya no requiere cambio de clave temporal.");
    }
    assertTemporaryPasswordPolicy({
        currentPassword,
        newPassword,
        documentNumber,
    });
    const authApi = (0, auth_1.getAuth)();
    await authApi.updateUser(uid, {
        password: newPassword,
        disabled: false,
    });
    const now = firestore_1.Timestamp.now();
    const batch = db.batch();
    batch.set(userRef, {
        mustChangePassword: false,
        temporaryPassword: false,
        passwordStatus: "updated",
        passwordChangedAt: now,
        updatedAt: now,
    }, { merge: true });
    if (tenantId) {
        batch.set(db.collection("tenantUsers").doc(`${tenantId}_${uid}`), {
            mustChangePassword: false,
            temporaryPassword: false,
            passwordStatus: "updated",
            updatedAt: now,
        }, { merge: true });
    }
    await batch.commit();
    if (tenantId) {
        await writeAuditLog(tenantId, uid, "resident_password_change_completed", {
            residentUid: uid,
        });
    }
    console.info("[completeResidentPasswordChange] after", {
        uid,
        tenantId,
        mustChangePassword: false,
        temporaryPassword: false,
        passwordStatus: "updated",
    });
    return {
        ok: true,
        mustChangePassword: false,
    };
});
exports.seedDemoData = (0, demo_read_only_1.onCall)(async (request) => {
    assertSuperadmin(request.auth);
    // Blindaje go-live: el seed crea cuentas con contrasenas conocidas (Demo1234*).
    // Solo se permite en el emulador o si se habilita explicitamente por env, nunca por accidente en prod.
    if (process.env.FUNCTIONS_EMULATOR !== "true" && process.env.ALLOW_DEMO_SEED !== "true") {
        throw new https_1.HttpsError("failed-precondition", "El seed de demo esta deshabilitado en este entorno.");
    }
    const now = firestore_1.Timestamp.now();
    const tenantId = "tenant-santa-maria";
    await db.collection("tenants").doc(tenantId).set({
        name: "Conjunto Residencial Santa Maria",
        city: "Bogota",
        status: "active",
        planId: "plus",
        onboardingStatus: "completed",
        createdAt: now,
        updatedAt: now,
    }, { merge: true });
    await db.collection("communications").doc("com-1").set({
        tenantId,
        title: "Mantenimiento de ascensores",
        body: "Intervencion preventiva programada.",
        audience: "all",
        publishedAt: now,
    }, { merge: true });
    await db.collection("plans").doc("plus").set({
        id: "plus",
        limits: {
            users: 600,
            reservationsPerMonth: 1500,
        },
        updatedAt: now,
    }, { merge: true });
    const demoUsers = [
        {
            email: "superadmin@hogaru.co",
            password: "Demo1234*",
            displayName: "Paula Sierra",
            role: "superadmin",
        },
        {
            email: "admin@santamaria.co",
            password: "Demo1234*",
            displayName: "Carlos Ramirez",
            role: "tenant_admin",
            tenantId,
        },
        {
            email: "residente@santamaria.co",
            password: "Demo1234*",
            displayName: "Ana Lucia Perez",
            role: "resident",
            tenantId,
            unitId: "unit-t2-503",
            unitLabel: "T2-503",
        },
    ];
    for (const demoUser of demoUsers) {
        const userRecord = await upsertAuthUser(demoUser);
        await upsertUserProfile({
            uid: userRecord.uid,
            email: demoUser.email,
            fullName: demoUser.displayName,
            role: demoUser.role,
            tenantId: demoUser.tenantId,
            unitId: demoUser.unitId,
            unitLabel: demoUser.unitLabel,
        });
        if (demoUser.tenantId) {
            const tenantUserData = {
                uid: userRecord.uid,
                tenantId: demoUser.tenantId,
                fullName: demoUser.displayName,
                email: demoUser.email,
                role: demoUser.role,
                status: "active",
                createdAt: now,
                updatedAt: now,
                ...(demoUser.unitId ? { unitId: demoUser.unitId } : {}),
                ...(demoUser.unitLabel ? { unitLabel: demoUser.unitLabel } : {}),
            };
            await db.collection("tenantUsers").doc(`${demoUser.tenantId}_${userRecord.uid}`).set(tenantUserData, { merge: true });
        }
    }
    return {
        ok: true,
        seededUsers: demoUsers.map((user) => ({ email: user.email, role: user.role })),
        tenantId,
    };
});
exports.createVisitorPass = (0, demo_read_only_1.onCall)(async (request) => {
    if (!request.auth?.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte para crear visitantes.");
    }
    const data = request.data;
    if (!data.tenantId ||
        !data.unitId ||
        !data.unitLabel ||
        !data.visitorName ||
        !data.documentNumber ||
        !data.qrCodeValue ||
        !data.date ||
        !data.scheduledTime) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para crear visitante.");
    }
    const membership = await assertTenantMember(data.tenantId, request.auth.uid);
    const role = membership.role;
    if (role !== "tenant_admin" && role !== "resident" && request.auth.token.role !== "superadmin") {
        throw new https_1.HttpsError("permission-denied", "No tienes permisos para crear visitantes.");
    }
    if (role === "resident" && membership.unitId !== data.unitId) {
        throw new https_1.HttpsError("permission-denied", "Residente solo puede crear visitantes para su unidad.");
    }
    const scheduledDateTime = (0, datetimeValidation_1.combineDateAndTime)(data.date, data.scheduledTime);
    if (!scheduledDateTime || !(0, datetimeValidation_1.isDateTimeValid)(scheduledDateTime, "visitor")) {
        throw new https_1.HttpsError("failed-precondition", "INVALID_DATETIME");
    }
    const [towerValue, unitValue] = data.unitLabel.split("-");
    const hostResidentName = typeof data.hostResidentName === "string" && data.hostResidentName.trim().length > 0
        ? data.hostResidentName.trim()
        : typeof membership.fullName === "string"
            ? membership.fullName
            : "";
    const createdRef = await db.collection("visitorPasses").add({
        tenantId: data.tenantId,
        unitId: data.unitId,
        unitLabel: data.unitLabel,
        visitorName: data.visitorName,
        documentNumber: data.documentNumber,
        qrCodeValue: data.qrCodeValue,
        hostResidentName,
        tower: typeof data.tower === "string" && data.tower.trim().length > 0 ? data.tower.trim() : towerValue?.trim() || "-",
        unit: typeof data.unit === "string" && data.unit.trim().length > 0 ? data.unit.trim() : unitValue?.trim() || data.unitLabel,
        date: data.date,
        eventDate: typeof data.date === "string" ? data.date.slice(0, 10) : data.date,
        scheduledTime: data.scheduledTime,
        status: "scheduled",
        checkInAt: null,
        checkOutAt: null,
        createdBy: request.auth.uid,
        createdByName: typeof membership.fullName === "string" ? membership.fullName : "",
        residentName: hostResidentName,
        createdAt: firestore_1.Timestamp.now(),
        updatedAt: firestore_1.Timestamp.now(),
    });
    await writeAuditLog(data.tenantId, request.auth.uid, "create_visitor_pass", {
        visitorPassId: createdRef.id,
        unitId: data.unitId,
    });
    return { visitorPassId: createdRef.id };
});
/**
 * **La visita que llega sin avisar** (`PRD-V-FLOW-005`). La portería captura los datos y elige vía:
 *
 * - **Vía A (`via: "app"`)** — el pase nace `pendiente` y se le pregunta al residente. Espera cinco
 *   minutos, y la caducidad **se deriva del sello de tiempo**, no la escribe ningún cron.
 * - **Vía B (`via: "llamada"`)** — el guardia llamó por fuera de la plataforma y **autoriza él
 *   declarando el medio**. No espera nada (`R4`).
 *
 * **Dos cosas cambiaron aquí el 30 de agosto de 2026, y las dos eran el nudo de la ficha:**
 *
 * 1. **Ya NO exige `registro_simple`** (`R8`). Esa variante y el QR eran excluyentes por diseño, y
 *    los DIECISIETE conjuntos de los dos ambientes están en `qr_full` — así que con la exclusividad
 *    anterior **esto no lo habría visto nadie**. La visita no anunciada ocurre en todos los
 *    conjuntos, tengan QR o no.
 * 2. **Ya NO nace en `inside`.** Antes creaba el pase con el ingreso ya puesto y le decía al
 *    residente «la portería registró el ingreso de X» — **un hecho consumado**, sin huella de que
 *    nadie hubiera dicho que sí. Ahora nace `scheduled` y **solo entra desde `autorizada`** (`R1`),
 *    lo que comprueban esta callable, la regla de Firestore y la pantalla.
 */
exports.registerWalkInVisit = (0, demo_read_only_1.onCall)(async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte para registrar visitas.");
    const membership = await assertTenantMember(request.data.tenantId, uid);
    const guardName = typeof membership.fullName === "string" ? membership.fullName : "";
    const via = request.data?.via === "llamada" ? "llamada" : "app";
    const resultado = await (0, visita_no_anunciada_1.registrarVisitaNoAnunciada)(request.data, {
        uid,
        rol: membership.role === "tenant_admin" && request.auth?.token?.role === "superadmin" ? "superadmin" : membership.role,
        nombre: guardName,
    });
    const clave = via === "app" ? "visita_autorizacion" : "visita_resuelta";
    const [override, conjunto] = await Promise.all([
        getTenantNotificationOverride(request.data.tenantId, clave),
        getTenantName(request.data.tenantId),
    ]);
    await deliverResidentNotifications(clave, request.data.tenantId, resultado.residentes, via === "app"
        // `CA2`: se le pregunta a TODOS los residentes activos, sin titular ni jerarquía (`R2`).
        ? { visitante: request.data.visitorName, unidad: request.data.unitLabel, conjunto }
        // Vía B: no se pregunta, se informa. Al que llamaron ya lo sabe; los demás no.
        : { visitante: request.data.visitorName, quienResolvio: `${guardName} (portería)`, conjunto }, override);
    await writeAuditLog(request.data.tenantId, uid, "register_walk_in_visit", {
        visitorPassId: resultado.visitorPassId,
        unitId: request.data.unitId,
        via,
    });
    return { visitorPassId: resultado.visitorPassId, authorizationStatus: resultado.authorizationStatus };
});
/**
 * `PRD-V-FLOW-005` — el residente autoriza o rechaza, o el guardia rescata una expirada por la vía B.
 *
 * La lógica vive en `visita-no-anunciada.ts`; aquí se valida la sesión y se deja el rastro. **El
 * aviso a los DEMÁS residentes solo sale cuando la resolución se aplicó**: avisar de una que ya
 * estaba resuelta sería contarle a la gente el resultado de su propia carrera perdida.
 */
exports.resolveVisitAuthorization = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, visita_no_anunciada_1.resolverAutorizacionDeVisita)(request.data, { uid, role: request.auth?.token?.role });
    if (resultado.aplicada) {
        const tenantId = request.data?.tenantId ?? "";
        const pase = await db.collection("visitorPasses").doc(request.data?.visitorPassId ?? "").get();
        const datos = pase.data();
        const otros = (await (0, visita_no_anunciada_1.residentesActivosDeLaUnidad)(tenantId, datos?.unitId ?? "")).filter((x) => x !== uid);
        if (otros.length > 0) {
            const [override, conjunto] = await Promise.all([
                getTenantNotificationOverride(tenantId, "visita_resuelta"),
                getTenantName(tenantId),
            ]);
            await deliverResidentNotifications("visita_resuelta", tenantId, otros, { visitante: datos?.visitorName ?? "", quienResolvio: resultado.resueltaPor, conjunto }, override);
        }
        await writeAuditLog(tenantId, uid, "resolve_visit_authorization", {
            visitorPassId: request.data?.visitorPassId,
            decision: request.data?.decision,
            medio: resultado.estado === "autorizada" ? request.data?.medio ?? null : null,
        });
    }
    return resultado;
});
exports.confirmPackageReceipt = (0, demo_read_only_1.onCall)(async (request) => {
    if (!request.auth?.uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte para confirmar paquetes.");
    }
    const data = request.data;
    if (!data.tenantId || !data.packageId) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para confirmar paquete.");
    }
    const membership = await assertTenantMember(data.tenantId, request.auth.uid);
    if (membership.role !== "resident" && membership.role !== "tenant_admin" && request.auth.token.role !== "superadmin") {
        throw new https_1.HttpsError("permission-denied", "No tienes permisos para confirmar paquetes.");
    }
    const packageRef = db.collection("packages").doc(data.packageId);
    const packageSnap = await packageRef.get();
    if (!packageSnap.exists) {
        throw new https_1.HttpsError("not-found", "Paquete no encontrado.");
    }
    const pkg = packageSnap.data();
    if (pkg.tenantId !== data.tenantId) {
        throw new https_1.HttpsError("permission-denied", "El paquete no pertenece al tenant indicado.");
    }
    if (membership.role === "resident" && membership.unitId !== pkg.unitId) {
        throw new https_1.HttpsError("permission-denied", "Solo puedes confirmar paquetes de tu unidad.");
    }
    if (pkg.status === "delivered") {
        return { packageId: data.packageId, alreadyDelivered: true };
    }
    await packageRef.update({
        status: "delivered",
        receivedBy: request.auth.uid,
        receivedAt: firestore_1.Timestamp.now(),
        updatedBy: request.auth.uid,
        updatedAt: firestore_1.Timestamp.now(),
    });
    await writeAuditLog(data.tenantId, request.auth.uid, "confirm_package_receipt", {
        packageId: data.packageId,
    });
    return { packageId: data.packageId, alreadyDelivered: false };
});
exports.onCommunicationCreated = (0, firestore_2.onDocumentCreated)("communications/{communicationId}", async (event) => {
    const data = event.data?.data();
    if (!data?.tenantId)
        return;
    // **`D-2` (15 sep 2026): el aviso llega solo a la audiencia.** Hasta ese día iba a todos los
    // residentes, y el de otra unidad recibía el TÍTULO de un comunicado dirigido a una sola. Con
    // `audienceUnitIds`, solo sus residentes; sin él o vacío, el conjunto entero, como siempre. Es
    // el gemelo de `D-2b`, que cerró la LECTURA en `firestore.rules`.
    const audiencia = Array.isArray(data.audienceUnitIds)
        ? data.audienceUnitIds.filter((unitId) => typeof unitId === "string" && unitId.length > 0)
        : [];
    // Hasta agosto de 2026 esto decía «La administracion publico un nuevo
    // comunicado» para TODOS los comunicados, siempre. El residente recibía un
    // aviso que no le decía nada y tenía que entrar para saber si le afectaba.
    //
    // `notificationSummary` es opcional a propósito: los comunicados escritos a
    // mano pueden no traerlo, y los anteriores a esa fecha no lo traen. Cuando
    // falta se cae a la frase de siempre — nunca se inventa un resumen ni se
    // recorta el mensaje por su cuenta, que sería adivinar qué es lo importante.
    const resumen = data.notificationSummary?.trim();
    // **Dirigido y sin unidades → a nadie.** La regla de lectura no deja leerlo a ningún residente
    // (`audience` distinto de "all" y ninguna unidad en la lista), así que avisar a todos sería
    // mandar un aviso que nadie puede abrir. Sin `audience` —los anteriores a VIV-401— es general.
    const paraTodos = data.audience === undefined || data.audience === null || data.audience === "all";
    const residentUids = audiencia.length > 0
        ? await listResidentUidsByUnits(data.tenantId, audiencia)
        : paraTodos
            ? await listTenantUidsByRoles(data.tenantId, ["resident"])
            : [];
    await createNotifications(residentUids.map((uid) => ({
        userId: uid,
        tenantId: data.tenantId,
        type: "communication",
        title: data.title?.trim() || "Nuevo comunicado",
        description: resumen || "La administracion publico un nuevo comunicado.",
        link: "/resident/communications",
    })));
});
exports.onPackageCreated = (0, firestore_2.onDocumentCreated)("packages/{packageId}", async (event) => {
    const data = event.data?.data();
    if (!data?.tenantId || !data?.unitId)
        return;
    const residentUids = await listResidentUidsByUnit(data.tenantId, data.unitId);
    const guardUids = await listTenantUidsByRoles(data.tenantId, ["security_guard", "security"]);
    const payload = [
        ...residentUids.map((uid) => ({
            userId: uid,
            tenantId: data.tenantId,
            type: "package",
            title: "Nuevo paquete registrado",
            description: `Se registro un paquete para tu unidad ${data.unitLabel ?? ""}.`.trim(),
            link: "/resident/packages",
        })),
    ];
    if ((data.status ?? "pending") === "pending") {
        payload.push(...guardUids.map((uid) => ({
            userId: uid,
            tenantId: data.tenantId,
            type: "package",
            title: "Paquete pendiente de entrega",
            description: `Nuevo paquete pendiente ${data.unitLabel ? `(${data.unitLabel})` : ""}.`.trim(),
            link: "/guard/packages",
        })));
    }
    await createNotifications(payload);
});
exports.onReservationCreated = (0, firestore_2.onDocumentCreated)("reservations/{reservationId}", async (event) => {
    const data = event.data?.data();
    if (!data?.tenantId)
        return;
    // `PRD-V-FIX-001` entrega 2: una reserva que NACE aprobada no pasa por
    // `onReservationUpdated`, que solo avisa cuando el estado cambia.
    const alResidente = (0, reservations_1.avisoAlResidenteDeReservaCreada)(data);
    const adminUids = await listTenantUidsByRoles(data.tenantId, ["tenant_admin"]);
    const superadminUids = await listSuperadminUids();
    await createNotifications([
        ...adminUids.map((uid) => ({
            userId: uid,
            tenantId: data.tenantId,
            type: "reservation",
            title: "Nueva reserva creada",
            description: `${data.amenity ?? "Amenidad"} ${data.unitLabel ? `- ${data.unitLabel}` : ""}`.trim(),
            link: "/admin/reservations",
        })),
        ...superadminUids.map((uid) => ({
            userId: uid,
            type: "reservation",
            title: "Nueva reserva en tenant",
            description: `Tenant ${data.tenantId} registro una nueva reserva.`,
            link: "/superadmin/analytics",
        })),
        ...(alResidente ? [alResidente] : []),
    ]);
});
exports.onReservationUpdated = (0, firestore_2.onDocumentUpdated)({ document: "reservations/{reservationId}", secrets: [email_1.resendApiKey] }, async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!after?.tenantId || !after?.createdBy)
        return;
    if (before?.status === after.status)
        return;
    if (after.status === "approved") {
        await createNotifications([
            {
                userId: after.createdBy,
                tenantId: after.tenantId,
                type: "reservation",
                title: "Reserva aprobada",
                description: `Tu reserva de ${after.amenity ?? "amenidad"} fue aprobada.`,
                link: "/resident/reservations",
            },
        ]);
        return;
    }
    // Rechazo por la administración: cancelled/rejected hecho por alguien distinto al
    // creador (evita falsos positivos cuando el residente cancela su propia reserva).
    if ((after.status === "cancelled" || after.status === "rejected") &&
        after.updatedBy &&
        after.updatedBy !== after.createdBy) {
        const [override, conjunto] = await Promise.all([
            getTenantNotificationOverride(after.tenantId, "reservation_rejected"),
            getTenantName(after.tenantId),
        ]);
        await deliverResidentNotifications("reservation_rejected", after.tenantId, [after.createdBy], { amenidad: after.amenity ?? "", conjunto }, override);
    }
});
// Notifica a los residentes en alcance cuando un acuerdo de comité se manda a
// firma / se publica (transición a "enviado").
exports.onCommitteeAgreementUpdated = (0, firestore_2.onDocumentUpdated)({ document: "committee_agreements/{agreementId}", secrets: [email_1.resendApiKey] }, async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!after?.tenantId)
        return;
    // Solo al transicionar a "enviado" (no en otras actualizaciones).
    if (before?.status === "enviado" || after.status !== "enviado")
        return;
    const tenantId = after.tenantId;
    const isInformativo = after.signatureMode === "informativo";
    let residentUids;
    if (after.signerScope === "selected" && Array.isArray(after.signerUnitIds) && after.signerUnitIds.length > 0) {
        const lists = await Promise.all(after.signerUnitIds.map((unitId) => listResidentUidsByUnit(tenantId, unitId)));
        residentUids = Array.from(new Set(lists.flat()));
    }
    else {
        residentUids = await listTenantUidsByRoles(tenantId, ["resident"]);
    }
    const key = isInformativo ? "agreement_info" : "agreement_signature";
    const [override, conjunto] = await Promise.all([
        getTenantNotificationOverride(tenantId, key),
        getTenantName(tenantId),
    ]);
    await deliverResidentNotifications(key, tenantId, residentUids, { fecha: after.sessionDate ?? "", conjunto }, override);
});
exports.onVisitorPassCreated = (0, firestore_2.onDocumentCreated)("visitorPasses/{visitorPassId}", async (event) => {
    const data = event.data?.data();
    if (!data?.tenantId)
        return;
    const guardUids = await listTenantUidsByRoles(data.tenantId, ["security_guard", "security"]);
    const notifications = [
        ...guardUids.map((uid) => ({
            userId: uid,
            tenantId: data.tenantId,
            type: "visitor",
            title: "Nuevo visitante registrado",
            description: `${data.visitorName ?? "Visitante"} ${data.unitLabel ? `para ${data.unitLabel}` : ""}`.trim(),
            link: "/guard/visitors",
        })),
    ];
    if (isTodayDateString(data.date)) {
        notifications.push(...guardUids.map((uid) => ({
            userId: uid,
            tenantId: data.tenantId,
            type: "visitor",
            title: "Visitante programado para hoy",
            description: `${data.visitorName ?? "Visitante"} tiene ingreso programado hoy.`,
            link: "/guard/visitors",
        })));
    }
    await createNotifications(notifications);
});
exports.onTicketCreated = (0, firestore_2.onDocumentCreated)("tickets/{ticketId}", async (event) => {
    const data = event.data?.data();
    if (!data?.tenantId)
        return;
    const adminUids = await listTenantUidsByRoles(data.tenantId, ["tenant_admin"]);
    const superadminUids = await listSuperadminUids();
    await createNotifications([
        ...adminUids.map((uid) => ({
            userId: uid,
            tenantId: data.tenantId,
            type: "ticket",
            title: "Nuevo PQRS recibido",
            description: data.subject?.trim() || "Se registro un nuevo ticket.",
            link: "/admin/pqrs",
        })),
        ...superadminUids.map((uid) => ({
            userId: uid,
            type: "ticket",
            title: "Nuevo PQRS en tenant",
            description: `Tenant ${data.tenantId} registro un nuevo PQRS.`,
            link: "/superadmin/analytics",
        })),
    ]);
});
// PQRS respondido: notifica al residente la primera vez que la administración responde.
exports.onTicketUpdated = (0, firestore_2.onDocumentUpdated)({ document: "tickets/{ticketId}", secrets: [email_1.resendApiKey] }, async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!after?.tenantId || !after?.residentId)
        return;
    const wasAnswered = before?.status === "responded" || before?.status === "resolved" || Boolean(before?.response);
    const isAnswered = after.status === "responded" || after.status === "resolved" || Boolean(after.response);
    if (wasAnswered || !isAnswered)
        return; // solo la primera vez que se responde.
    const [override, conjunto] = await Promise.all([
        getTenantNotificationOverride(after.tenantId, "ticket_answered"),
        getTenantName(after.tenantId),
    ]);
    await deliverResidentNotifications("ticket_answered", after.tenantId, [after.residentId], { asunto: after.subject ?? "", conjunto }, override);
});
// ── F2 · Notificaciones de cartera al residente ───────────────────────────────
const BILLING_CONCEPT_LABELS = {
    administracion: "Mantenimiento y Administración",
    extraordinaria: "Cuota extraordinaria",
    multa: "Multa / sanción",
    reparacion: "Reparación / daño",
    interes_mora: "Interés de mora",
    parqueadero: "Parqueadero / amenidad",
    vigilancia: "Vigilancia / seguridad",
    otro: "Otro",
};
// Cobro nuevo individual. Los cobros de una importación masiva (source="import")
// se agrupan en un solo aviso vía el callable notifyBillingBatch.
exports.onBillingStatementCreated = (0, firestore_2.onDocumentCreated)({ document: "billingStatements/{statementId}", secrets: [email_1.resendApiKey] }, async (event) => {
    const data = event.data?.data();
    if (!data?.tenantId || !data?.unitId)
        return;
    if (data.source === "import")
        return; // el lote lo agrupa el callable.
    if ((data.balance ?? 0) <= 0)
        return; // sin saldo por cobrar, no se notifica.
    const residentUids = await listResidentUidsByUnit(data.tenantId, data.unitId);
    if (residentUids.length === 0)
        return;
    const [override, conjunto] = await Promise.all([
        getTenantNotificationOverride(data.tenantId, "billing_new"),
        getTenantName(data.tenantId),
    ]);
    const vars = {
        período: data.period ?? "",
        concepto: BILLING_CONCEPT_LABELS[data.concept ?? "administracion"] ?? "Mantenimiento y Administración",
        monto: formatMoney(data.amount ?? data.balance ?? 0),
        unidad: data.unitLabel ?? "",
        conjunto,
    };
    await deliverResidentNotifications("billing_new", data.tenantId, residentUids, vars, override);
});
// Recordatorio de paquete en bodega: el admin reenvía el aviso in-app al
// residente desde el módulo de Paquetería (VIV-901).
exports.remindPackagePickup = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    const tenantId = request.data?.tenantId;
    const packageId = request.data?.packageId;
    if (!tenantId || !packageId) {
        throw new https_1.HttpsError("invalid-argument", "tenantId y packageId son requeridos.");
    }
    await assertTenantAdminOrSuper({ tenantId, uid: request.auth?.uid, role: request.auth?.token?.role });
    const snap = await db.collection("packages").doc(packageId).get();
    const data = snap.data();
    if (!snap.exists || data?.tenantId !== tenantId) {
        throw new https_1.HttpsError("not-found", "Paquete no encontrado.");
    }
    if ((data?.status ?? "pending") !== "pending") {
        throw new https_1.HttpsError("failed-precondition", "El paquete ya fue entregado.");
    }
    const residentUids = await listResidentUidsByUnit(tenantId, data?.unitId ?? "");
    if (residentUids.length === 0)
        return { ok: true, notified: 0 };
    await createNotifications(residentUids.map((uid) => ({
        userId: uid,
        tenantId,
        type: "package",
        title: "Recordatorio: paquete en portería",
        description: `Tienes un paquete pendiente de recoger${data?.unitLabel ? ` (${data.unitLabel})` : ""}.`,
        link: "/resident/packages",
    })));
    return { ok: true, notified: residentUids.length };
});
// Aviso agrupado tras una importación masiva de cartera: 1 notificación por
// residente de las unidades afectadas (lo invoca el front al terminar el import).
exports.notifyBillingBatch = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, secrets: [email_1.resendApiKey] }, async (request) => {
    const tenantId = request.data?.tenantId;
    const period = request.data?.period ?? "";
    const unitIds = request.data?.unitIds ?? [];
    if (!tenantId || !Array.isArray(unitIds) || unitIds.length === 0) {
        throw new https_1.HttpsError("invalid-argument", "tenantId y unitIds son requeridos.");
    }
    await assertTenantAdminOrSuper({ tenantId, uid: request.auth?.uid, role: request.auth?.token?.role });
    await assertFinanceManagementEnabled(tenantId);
    // Durante la prueba, Cartera es solo vista previa: se ve, no se opera.
    await (0, trial_modules_1.assertModuleAllowed)(tenantId, "billing");
    const [override, conjunto] = await Promise.all([
        getTenantNotificationOverride(tenantId, "billing_batch"),
        getTenantName(tenantId),
    ]);
    const lists = await Promise.all(unitIds.map((unitId) => listResidentUidsByUnit(tenantId, unitId)));
    const residentUids = Array.from(new Set(lists.flat()));
    if (residentUids.length === 0)
        return { ok: true, notified: 0 };
    await deliverResidentNotifications("billing_batch", tenantId, residentUids, { período: period, conjunto }, override);
    return { ok: true, notified: residentUids.length };
});
// Recordatorio de pago: reenvía un aviso a los residentes de las unidades indicadas
// (una unidad o todas las morosas). Lo dispara el admin manualmente.
exports.sendBillingReminder = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, secrets: [email_1.resendApiKey] }, async (request) => {
    const tenantId = request.data?.tenantId;
    const unitIds = request.data?.unitIds ?? [];
    if (!tenantId || !Array.isArray(unitIds) || unitIds.length === 0) {
        throw new https_1.HttpsError("invalid-argument", "tenantId y unitIds son requeridos.");
    }
    await assertTenantAdminOrSuper({ tenantId, uid: request.auth?.uid, role: request.auth?.token?.role });
    await assertFinanceManagementEnabled(tenantId);
    // Durante la prueba, Cartera es solo vista previa: se ve, no se opera.
    await (0, trial_modules_1.assertModuleAllowed)(tenantId, "billing");
    const [override, conjunto] = await Promise.all([
        getTenantNotificationOverride(tenantId, "billing_reminder"),
        getTenantName(tenantId),
    ]);
    const lists = await Promise.all(unitIds.map((unitId) => listResidentUidsByUnit(tenantId, unitId)));
    const residentUids = Array.from(new Set(lists.flat()));
    const unitsWithoutRecipient = lists.filter((l) => l.length === 0).length;
    if (residentUids.length === 0) {
        return { ok: true, notified: 0, units: unitIds.length, unitsWithoutRecipient };
    }
    await deliverResidentNotifications("billing_reminder", tenantId, residentUids, { conjunto }, override);
    return { ok: true, notified: residentUids.length, units: unitIds.length, unitsWithoutRecipient };
});
// Recordatorios programados: al dispararse, RECALCULA los pendientes de la campaña en ese
// momento y los notifica (no congela la lista al programar).
/**
 * `FLOW-003` §5.2 · manda el aviso de calendario de UN conjunto. Devuelve si de verdad salió algo.
 *
 * **Devolver `false` cuando no hay a quién no es un detalle**: la pasada solo marca la fecha si
 * esto dijo que sí, y así un ciclo sin morosos no consume el turno del conjunto.
 */
async function enviarAvisoDeCalendario(tenantId, clase) {
    // La deuda se lee por unidad, no por residente: es la unidad la que debe.
    const cargos = await db.collection("billingStatements").where("tenantId", "==", tenantId).get();
    const unidades = new Set();
    for (const d of cargos.docs) {
        const c = d.data();
        if (!c.unitId || (c.balance ?? 0) <= 0)
            continue;
        // El aviso mensual mira toda la deuda viva; el de vencidas, solo lo que ya venció.
        if (clase === "vencidas" && c.status !== "overdue")
            continue;
        unidades.add(c.unitId);
    }
    if (unidades.size === 0)
        return false;
    const clave = clase === "vencidas" ? "billing_overdue" : "billing_reminder";
    const [override, conjunto] = await Promise.all([
        getTenantNotificationOverride(tenantId, clave),
        getTenantName(tenantId),
    ]);
    const listas = await Promise.all([...unidades].map((u) => listResidentUidsByUnit(tenantId, u)));
    const residentUids = Array.from(new Set(listas.flat()));
    // **Unidades con deuda y sin residente con acceso NO son un envío vacío: son un hueco.** Se
    // dice en el log, porque callarlo deja al administrador creyendo que avisó.
    const sinDestinatario = listas.filter((l) => l.length === 0).length;
    if (sinDestinatario > 0) {
        console.warn(`[cobranza-calendario][${tenantId}] ${sinDestinatario} unidad(es) con deuda y sin residente al que avisar.`);
    }
    if (residentUids.length === 0)
        return false;
    await deliverResidentNotifications(clave, tenantId, residentUids, { conjunto }, override);
    return true;
}
exports.sendScheduledReminders = (0, scheduler_1.onSchedule)({ schedule: "0 9 * * *", secrets: [email_1.resendApiKey] }, async () => {
    // `FLOW-003` · la pasada del calendario de cobranza va PRIMERO y aparte: no depende de los
    // `billingReminderJobs` de abajo, que son de una sola vez y traen su propia fecha.
    try {
        const r = await (0, cobranza_programada_1.pasadaDeCalendarioDeCobranza)(db, new Date(), enviarAvisoDeCalendario);
        if (r.conjuntosMirados > 0) {
            console.log(`[cobranza-calendario] ${r.conjuntosMirados} conjunto(s) con calendario · ${r.enviados.length} envío(s) · ${r.saltados.length} saltado(s).`);
        }
    }
    catch (e) {
        // Que el calendario falle no puede tumbar los recordatorios programados de abajo, que llevan
        // en producción desde antes y no tienen nada que ver.
        console.error("[cobranza-calendario] la pasada falló", e);
    }
    const now = new Date();
    const today = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-${String(now.getUTCDate()).padStart(2, "0")}`;
    const snap = await db.collection("billingReminderJobs").where("status", "==", "scheduled").get();
    for (const docSnap of snap.docs) {
        const job = docSnap.data();
        if (!job.tenantId || !job.scheduledFor || job.scheduledFor > today)
            continue;
        // Pendientes actuales de la campaña.
        let pendingStmts = [];
        if (job.campaignId) {
            const s = await db
                .collection("billingStatements")
                .where("tenantId", "==", job.tenantId)
                .where("campaignId", "==", job.campaignId)
                .get();
            pendingStmts = s.docs.filter((d) => (d.data().balance ?? 0) > 0);
        }
        const unitIds = Array.from(new Set(pendingStmts.map((d) => d.data().unitId).filter(Boolean)));
        if (unitIds.length > 0) {
            const lists = await Promise.all(unitIds.map((u) => listResidentUidsByUnit(job.tenantId, u)));
            const residentUids = Array.from(new Set(lists.flat()));
            if (residentUids.length > 0) {
                const [override, conjunto] = await Promise.all([
                    getTenantNotificationOverride(job.tenantId, "billing_reminder"),
                    getTenantName(job.tenantId),
                ]);
                await deliverResidentNotifications("billing_reminder", job.tenantId, residentUids, { conjunto }, override);
                for (let i = 0; i < pendingStmts.length; i += 400) {
                    const batch = db.batch();
                    for (const d of pendingStmts.slice(i, i + 400))
                        batch.update(d.ref, { reminderCount: firestore_1.FieldValue.increment(1) });
                    await batch.commit();
                }
            }
        }
        await docSnap.ref.update({ status: "sent", sentAt: firestore_1.Timestamp.now(), notifiedUnits: unitIds.length });
    }
});
// Colecciones que referencian una unidad por su doc id (campo a re-apuntar al fusionar).
/**
 * Las colecciones que apuntan a una unidad. **Sale del inventario único de
 * `PRD-V-FIX-002`**, y no de una lista escrita a mano.
 *
 * Escrita a mano decía **NUEVE**, y el comentario de `mergeUnits` prometía
 * «TODAS las referencias». Son dieciocho. Faltaban `advances` y
 * `advanceApplications` —dinero que un residente tiene a favor—, `packages`,
 * `clearanceCertificates`, `visitorInvitations`, `survey_responses` y las dos de
 * firmas. Y como la fusión **borra la unidad duplicada** al terminar, todo lo que
 * no repuntaba quedaba apuntando a una unidad que ya no existe.
 *
 * **No es hipotético: eso explica los huérfanos de `tenant-santa-maria`.** Los 27
 * documentos bajo `G1bWNzZJuakw9KRoAx7p` están en `visitorInvitations`,
 * `survey_responses`, `regulation_signatures` y `committee_agreement_signatures`
 * —las cuatro que faltaban— y esa clave es una unidad que ya no está.
 *
 * Es la trampa del plural, otra vez: cuando una frase dice «todas», hay que
 * contar cuántas son antes de firmarla.
 */
const UNIT_REF_FIELDS = [
    // `tenantUsers` se lleva aparte: además del documento hay que tocar el perfil
    // en `users/{uid}`, y por eso tiene su propio bloque más abajo.
    ...clave_de_unidad_1.COLECCIONES_CON_CLAVE_DE_UNIDAD.filter((c) => !c.raizDelPermiso).map((c) => ({
        collection: c.nombre,
        field: c.campoClave,
    })),
    // `services` no está en el inventario porque no la gobierna `residentOwnUnit`
    // —y hoy cero documentos llevan `unitId` en los dos ambientes—, pero el campo
    // existe y borrar la unidad dejaría la referencia colgando.
    { collection: "services", field: "unitId" },
];
// Fusiona unidades duplicadas (mismo nombre, distinto doc): re-apunta las referencias
// de las duplicadas a la superviviente —las de `UNIT_REF_FIELDS`, que sale del
// inventario— y borra las duplicadas. Server-side por atomicidad y porque
// tenantUsers es de escritura restringida en reglas.
exports.mergeUnits = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    const tenantId = normalizeText(request.data?.tenantId);
    const survivorId = normalizeText(request.data?.survivorId);
    const duplicateIds = (request.data?.duplicateIds ?? []).map((x) => normalizeText(x)).filter(Boolean);
    if (!tenantId || !survivorId || duplicateIds.length === 0) {
        throw new https_1.HttpsError("invalid-argument", "tenantId, survivorId y duplicateIds son requeridos.");
    }
    if (duplicateIds.includes(survivorId)) {
        throw new https_1.HttpsError("invalid-argument", "La unidad que se conserva no puede estar en las duplicadas.");
    }
    await assertTenantAdminOrSuper({ tenantId, uid: request.auth?.uid, role: request.auth?.token?.role });
    const survivorSnap = await db.collection("units").doc(survivorId).get();
    if (!survivorSnap.exists || survivorSnap.data().tenantId !== tenantId) {
        throw new https_1.HttpsError("not-found", "La unidad que se conserva no existe en este conjunto.");
    }
    const dupSnaps = await Promise.all(duplicateIds.map((id) => db.collection("units").doc(id).get()));
    for (const ds of dupSnaps) {
        if (!ds.exists || ds.data().tenantId !== tenantId) {
            throw new https_1.HttpsError("not-found", "Una de las unidades duplicadas no existe en este conjunto.");
        }
    }
    let repointed = 0;
    for (const dupId of duplicateIds) {
        // Referencias simples (colección/campo).
        for (const { collection, field } of UNIT_REF_FIELDS) {
            const snap = await db.collection(collection).where("tenantId", "==", tenantId).where(field, "==", dupId).get();
            let batch = db.batch();
            let n = 0;
            for (const d of snap.docs) {
                batch.update(d.ref, { [field]: survivorId });
                repointed++;
                if (++n >= 400) {
                    await batch.commit();
                    batch = db.batch();
                    n = 0;
                }
            }
            if (n > 0)
                await batch.commit();
        }
        // tenantUsers + su perfil en users/{uid}.
        const tuSnap = await db.collection("tenantUsers").where("tenantId", "==", tenantId).where("unitId", "==", dupId).get();
        let tuBatch = db.batch();
        let tn = 0;
        for (const d of tuSnap.docs) {
            tuBatch.update(d.ref, { unitId: survivorId });
            const uid = d.data().uid;
            if (uid)
                tuBatch.set(db.collection("users").doc(uid), { unitId: survivorId }, { merge: true });
            repointed++;
            tn += 2;
            if (tn >= 400) {
                await tuBatch.commit();
                tuBatch = db.batch();
                tn = 0;
            }
        }
        if (tn > 0)
            await tuBatch.commit();
    }
    // billingSchedules.targets[] (arrays): re-mapear y deduplicar.
    const schedSnap = await db.collection("billingSchedules").where("tenantId", "==", tenantId).where("status", "==", "scheduled").get();
    for (const d of schedSnap.docs) {
        const targets = d.data().targets ?? [];
        if (!targets.some((t) => duplicateIds.includes(t.unitId)))
            continue;
        const seen = new Set();
        const remapped = [];
        for (const t of targets) {
            const id = duplicateIds.includes(t.unitId) ? survivorId : t.unitId;
            if (seen.has(id))
                continue;
            seen.add(id);
            remapped.push({ ...t, unitId: id });
        }
        await d.ref.update({ targets: remapped });
    }
    // Fusionar listas de personas en la superviviente y borrar las duplicadas.
    const sData = survivorSnap.data();
    const owners = new Set(sData.ownerIds ?? []);
    const residents = new Set(sData.residentIds ?? []);
    for (const ds of dupSnaps) {
        const dd = ds.data();
        (dd.ownerIds ?? []).forEach((x) => owners.add(x));
        (dd.residentIds ?? []).forEach((x) => residents.add(x));
    }
    await db.collection("units").doc(survivorId).update({
        ownerIds: Array.from(owners),
        residentIds: Array.from(residents),
        updatedAt: firestore_1.Timestamp.now(),
    });
    const delBatch = db.batch();
    for (const id of duplicateIds)
        delBatch.delete(db.collection("units").doc(id));
    await delBatch.commit();
    await writeAuditLog(tenantId, request.auth?.uid, "units.merge", { survivorId, duplicateIds, repointed });
    return { ok: true, merged: duplicateIds.length, repointed };
});
// Notifica al residente el resultado de la revisión de su comprobante: aceptado con
// ajuste de monto, o no aceptado (con motivo). Lo dispara el admin desde la revisión.
exports.notifyResidentReceipt = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, secrets: [email_1.resendApiKey] }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const tenantId = normalizeText(request.data?.tenantId);
    const unitId = normalizeText(request.data?.unitId);
    const kind = request.data?.kind;
    if (!tenantId || !unitId || (kind !== "adjusted" && kind !== "rejected")) {
        throw new https_1.HttpsError("invalid-argument", "tenantId, unitId y kind son requeridos.");
    }
    await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const residentUids = await listResidentUidsByUnit(tenantId, unitId);
    if (residentUids.length === 0)
        return { ok: true, notified: 0 };
    const conjunto = await getTenantName(tenantId);
    if (kind === "adjusted") {
        const override = await getTenantNotificationOverride(tenantId, "payment_adjusted");
        await deliverResidentNotifications("payment_adjusted", tenantId, residentUids, { monto: formatMoney(request.data?.amount ?? 0), conjunto }, override);
    }
    else {
        const override = await getTenantNotificationOverride(tenantId, "payment_rejected");
        await deliverResidentNotifications("payment_rejected", tenantId, residentUids, { motivo: normalizeText(request.data?.reason) || "el monto no coincide con el comprobante", conjunto }, override);
    }
    return { ok: true, notified: residentUids.length };
});
// Runs every day at 07:00 UTC (02:00 Colombia)
// Publica los cobros programados cuya fecha llegó: crea los billingStatements por unidad
// y notifica (agrupado si es lote, individual vía trigger si es una sola unidad).
exports.publishScheduledCharges = (0, scheduler_1.onSchedule)({ schedule: "0 8 * * *", secrets: [email_1.resendApiKey] }, async () => {
    const now = new Date();
    const today = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-${String(now.getUTCDate()).padStart(2, "0")}`;
    const snap = await db.collection("billingSchedules").where("status", "==", "scheduled").get();
    for (const docSnap of snap.docs) {
        const s = docSnap.data();
        if (!s.tenantId || !s.scheduledFor || s.scheduledFor > today)
            continue;
        const targets = (s.targets ?? []).filter((t) => t && t.unitId);
        if (targets.length === 0) {
            await docSnap.ref.update({ status: "published", publishedAt: firestore_1.Timestamp.now() });
            continue;
        }
        const amount = s.amount ?? 0;
        const period = s.period ?? today.slice(0, 7);
        const dueDate = s.dueDate ?? null;
        const status = amount <= 0 ? "paid" : dueDate && dueDate < today ? "overdue" : "pending";
        const isBatch = Boolean(s.isBatch) && targets.length > 1;
        const source = isBatch ? "import" : "manual";
        const actor = s.createdBy ?? "system";
        const batch = db.batch();
        // Lote programado → crea la campaña y liga los cobros (C1).
        let campaignId = null;
        if (isBatch) {
            const campRef = db.collection("billingCampaigns").doc();
            campaignId = campRef.id;
            batch.set(campRef, {
                tenantId: s.tenantId,
                concept: s.concept ?? "administracion",
                period,
                unitAmount: amount,
                dueDate,
                source: "scheduled",
                unitCount: targets.length,
                sentAt: firestore_1.Timestamp.now(),
                status: "vigente",
                createdBy: actor,
                createdAt: firestore_1.Timestamp.now(),
                updatedAt: firestore_1.Timestamp.now(),
            });
        }
        for (const t of targets) {
            const ref = db.collection("billingStatements").doc();
            batch.set(ref, {
                tenantId: s.tenantId,
                unitId: t.unitId,
                unitLabel: t.unitLabel,
                period,
                concept: s.concept ?? "administracion",
                // §7.2 — la cuenta del cargo, resuelta al generarlo. Este es uno de los
                // CUATRO sitios que crean cargos; los otros son el alta manual del front,
                // el reparto por coeficiente y la semilla del trial. Que fueran cuatro y
                // no uno es lo que hacía falta contar antes de escribir nada.
                accountCode: (0, plan_de_cuentas_1.cuentaParaConcepto)(s.concept).code,
                campaignId,
                amount,
                paymentAmount: 0,
                balance: amount,
                dueDate,
                source,
                status,
                lastPaymentAt: null,
                createdBy: actor,
                updatedBy: actor,
                createdAt: firestore_1.Timestamp.now(),
                updatedAt: firestore_1.Timestamp.now(),
            });
        }
        await batch.commit();
        // Lote: aviso agrupado. Individual (source "manual"): lo notifica onBillingStatementCreated.
        if (isBatch && amount > 0) {
            const lists = await Promise.all(targets.map((t) => listResidentUidsByUnit(s.tenantId, t.unitId)));
            const residentUids = Array.from(new Set(lists.flat()));
            if (residentUids.length > 0) {
                const [override, conjunto] = await Promise.all([
                    getTenantNotificationOverride(s.tenantId, "billing_batch"),
                    getTenantName(s.tenantId),
                ]);
                await deliverResidentNotifications("billing_batch", s.tenantId, residentUids, { período: period, conjunto }, override);
            }
        }
        await docSnap.ref.update({ status: "published", publishedAt: firestore_1.Timestamp.now() });
    }
});
exports.updateOverdueStatements = (0, scheduler_1.onSchedule)({ schedule: "0 7 * * *", secrets: [email_1.resendApiKey] }, async () => {
    const now = new Date();
    const todayStr = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-${String(now.getUTCDate()).padStart(2, "0")}`;
    const snapshot = await db
        .collection("billingStatements")
        .where("status", "==", "pending")
        .where("dueDate", "<=", todayStr)
        .get();
    if (snapshot.empty) {
        console.log("[updateOverdueStatements] No pending overdue statements found.");
        return;
    }
    const BATCH_SIZE = 500;
    const docs = snapshot.docs;
    let updated = 0;
    for (let i = 0; i < docs.length; i += BATCH_SIZE) {
        const batch = db.batch();
        const chunk = docs.slice(i, i + BATCH_SIZE);
        for (const doc of chunk) {
            batch.update(doc.ref, { status: "overdue" });
        }
        await batch.commit();
        updated += chunk.length;
    }
    // Notifica la mora a los residentes afectados, agrupado por tenant (dedup unidad).
    const overdueByTenant = new Map(); // tenantId -> (unitId -> unitLabel)
    for (const doc of docs) {
        const d = doc.data();
        if (!d.tenantId || !d.unitId)
            continue;
        const units = overdueByTenant.get(d.tenantId) ?? new Map();
        units.set(d.unitId, d.unitLabel ?? "");
        overdueByTenant.set(d.tenantId, units);
    }
    for (const [tenantId, units] of overdueByTenant) {
        const [override, conjunto] = await Promise.all([
            getTenantNotificationOverride(tenantId, "billing_overdue"),
            getTenantName(tenantId),
        ]);
        for (const [unitId, unitLabel] of units) {
            const residentUids = await listResidentUidsByUnit(tenantId, unitId);
            await deliverResidentNotifications("billing_overdue", tenantId, residentUids, { unidad: unitLabel, conjunto }, override);
        }
    }
    console.log(`[updateOverdueStatements] Marked ${updated} statement(s) as overdue.`);
});
// ── F2/G1 · Transmisión del comprobante de alícuota al SRI (Ecuador) ──────────
// Dispara al crear un comprobante de emisor Ecuador en estado "pending".
// El transporte real (firma + endpoint SRI) se implementa en G3; aquí usa stub.
exports.onPaymentVoucherCreated = (0, firestore_2.onDocumentCreated)({ document: "paymentVouchers/{voucherId}", secrets: [email_1.resendApiKey] }, async (event) => {
    const data = event.data?.data();
    if (!data)
        return;
    // Recibo disponible: notifica al residente de la unidad pagadora (cualquier país).
    if (data.tenantId && data.payerUnitId) {
        const residentUids = await listResidentUidsByUnit(data.tenantId, data.payerUnitId);
        if (residentUids.length > 0) {
            const [override, conjunto, detalle] = await Promise.all([
                getTenantNotificationOverride(data.tenantId, "billing_receipt"),
                getTenantName(data.tenantId),
                detalleDelRecibo(data.tenantId, data.operationKey),
            ]);
            await deliverResidentNotifications("billing_receipt", data.tenantId, residentUids, { período: formatPeriodFromDate(data.issueDate), conjunto, ...detalle }, override);
        }
    }
});
/**
 * `PRD-V-FLOW-002` §9 y **CA13** — qué cubrió el pago y qué quedó a favor.
 *
 * **No hace falta ampliar el recibo ni el esquema de nada.** La marca de
 * idempotencia `paymentOperations/{tenantId}_{operationKey}` ya guarda el
 * reparto entero (`allocations`) y el sobrante (`advanceAmount`) —los escribe
 * `aplicarPago` porque la REVERSIÓN los necesita— y el recibo lleva su
 * `operationKey`. Aquí solo se leen.
 *
 * **Degrada en silencio y a propósito.** Si falta la operación, o los cargos ya
 * no existen, el aviso sale como salía antes: decir menos es aceptable, no
 * enviarlo no lo es. Un `throw` aquí dejaría al residente sin aviso de un pago
 * que sí ocurrió, y esto corre FUERA de la transacción.
 */
async function detalleDelRecibo(tenantId, operationKey) {
    const vacio = { cargos: "", saldoAFavor: "" };
    const clave = normalizeText(operationKey);
    if (!clave)
        return vacio;
    try {
        // **El id NO lleva prefijo de conjunto, y esto es una trampa medida.**
        // `aplicarPago` guarda en `doc(operationKey)` a secas, mientras las tres de
        // `advances.ts` usan `doc(`${tenantId}_${operationKey}`)`. Dos esquemas en la
        // misma colección. Escrito con el prefijo, esta lectura no encontraba nada
        // **y el aviso salía igual que antes, en silencio y con las pruebas puras en
        // verde**: lo cazó la prueba de la costura, no el typecheck.
        const opSnap = await db.collection("paymentOperations").doc(clave).get();
        if (!opSnap.exists)
            return vacio;
        const op = opSnap.data();
        // Y como el id no está aislado por conjunto, se comprueba a mano: sin esto,
        // una `operationKey` repetida entre conjuntos nombraría en un correo los
        // cargos de otro.
        if (op.tenantId && op.tenantId !== tenantId)
            return vacio;
        // Con una sola línea, `allocations` y `statementId` dicen lo mismo; con
        // varias, solo `allocations` lo dice entero. El `filter` evita un `getAll`
        // con una referencia vacía, que lanza.
        const ids = (op.allocations ?? []).map((a) => a?.statementId).filter((id) => Boolean(id));
        const idsUnicos = Array.from(new Set(ids.length > 0 ? ids : [op.statementId].filter(Boolean)));
        const cargos = idsUnicos.length > 0
            ? (await db.getAll(...idsUnicos.map((id) => db.collection("billingStatements").doc(id))))
                .filter((snap) => snap.exists)
                .map((snap) => snap.data())
            : [];
        const tenantSnap = await db.collection("tenants").doc(tenantId).get();
        const country = tenantSnap.data()?.country;
        return (0, aviso_recibo_1.frasesDelRecibo)({
            cargos,
            saldoAFavor: typeof op.advanceAmount === "number" ? op.advanceAmount : 0,
            terminoCuota: (0, vocabulario_pais_1.terminoCuotaMensual)(country),
            formatMoney,
        });
    }
    catch (error) {
        console.error("[billing_receipt] no se pudo detallar el recibo", { tenantId, error });
        return vacio;
    }
}
// ── F4 · Notificaciones de publicaciones del admin ────────────────────────────
// Reglamento nuevo: al subir un documento de categoría "reglamento" (el flujo de
// carga lo deja activo), notifica a todos los residentes para que lo firmen.
exports.onRegulationDocumentCreated = (0, firestore_2.onDocumentCreated)({ document: "documents/{documentId}", secrets: [email_1.resendApiKey] }, async (event) => {
    const data = event.data?.data();
    if (!data?.tenantId || data.category !== "reglamento")
        return;
    const residentUids = await listTenantUidsByRoles(data.tenantId, ["resident"]);
    if (residentUids.length === 0)
        return;
    const [override, conjunto] = await Promise.all([
        getTenantNotificationOverride(data.tenantId, "regulation_new"),
        getTenantName(data.tenantId),
    ]);
    await deliverResidentNotifications("regulation_new", data.tenantId, residentUids, { conjunto }, override);
});
// Encuesta nueva: las encuestas se crean en borrador y se publican por update;
// notifica a los residentes al transicionar a "published". (El portal del
// residente filtra la visibilidad por audiencia; aquí avisamos a todos.)
exports.onSurveyUpdated = (0, firestore_2.onDocumentUpdated)({ document: "surveys/{surveyId}", secrets: [email_1.resendApiKey] }, async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!after?.tenantId)
        return;
    if (before?.status === "published" || after.status !== "published")
        return;
    const residentUids = await listTenantUidsByRoles(after.tenantId, ["resident"]);
    if (residentUids.length === 0)
        return;
    const [override, conjunto] = await Promise.all([
        getTenantNotificationOverride(after.tenantId, "survey_new"),
        getTenantName(after.tenantId),
    ]);
    await deliverResidentNotifications("survey_new", after.tenantId, residentUids, { conjunto }, override);
});
// ── P4 · Archivo mensual automático: reporte de comité + histórico de cartera ──
const ARCHIVE_PATH = {
    cartera_history: "cartera-history",
    committee_reports: "committee-reports",
    monthly_reports: "monthly-reports",
};
// Sube un buffer a Storage (con token de descarga) y lo registra en la carpeta de sistema.
async function archiveBuffer(input) {
    const token = (0, crypto_1.randomUUID)();
    const nombreEnStorage = input.stableId ?? `${input.sourceId}-${Date.now()}`;
    const path = `tenants/${input.tenantId}/${ARCHIVE_PATH[input.systemKey]}/${nombreEnStorage}.${input.ext}`;
    const bucket = (0, storage_1.getStorage)().bucket();
    await bucket.file(path).save(input.buffer, { metadata: { contentType: input.contentType, metadata: { firebaseStorageDownloadTokens: token } } });
    const fileUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(path)}?alt=media&token=${token}`;
    const folderId = await ensureSystemFolderImpl(input.tenantId, "system", input.systemKey);
    const ref = input.stableId
        ? db.collection("documents").doc(input.stableId)
        : db.collection("documents").doc();
    await ref.set({
        tenantId: input.tenantId,
        fileName: input.fileName,
        description: input.description,
        fileUrl,
        storagePath: path,
        uploadedBy: "system",
        uploadedByName: "Automático",
        category: input.category,
        folderId,
        fileSize: input.buffer.length,
        contentType: input.contentType,
        source: input.source,
        sourceId: input.sourceId,
        createdBy: "system",
        createdAt: firestore_1.Timestamp.now(),
        updatedAt: firestore_1.Timestamp.now(),
    });
    return ref.id;
}
// Construye un .xlsx server-side y lo archiva.
async function archiveXlsx(input) {
    const wb = XLSX.utils.book_new();
    for (const s of input.sheets) {
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(s.rows), s.name.slice(0, 31));
    }
    const buffer = XLSX.write(wb, { bookType: "xlsx", type: "buffer" });
    await archiveBuffer({
        ...input, ext: "xlsx",
        contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        buffer,
    });
}
// Día 1 de cada mes (06:00 UTC): por cada conjunto, archiva el histórico de cartera y el
// resumen mensual del comité (núcleo financiero) en sus carpetas de sistema.
exports.monthlyFinancialArchive = (0, scheduler_1.onSchedule)({ schedule: "0 6 1 * *", timeoutSeconds: 540, memory: "512MiB" }, async () => {
    const now = new Date();
    const prev = new Date(now.getUTCFullYear(), now.getUTCMonth() - 1, 1);
    const prevMonth = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`;
    const stamp = now.toISOString().slice(0, 10);
    const tenants = await db.collection("tenants").get();
    for (const tDoc of tenants.docs) {
        const tenantId = tDoc.id;
        const status = tDoc.data().status;
        if (status && status !== "active" && status !== "trial")
            continue;
        try {
            const bsSnap = await db.collection("billingStatements").where("tenantId", "==", tenantId).get();
            if (bsSnap.empty)
                continue;
            const stmts = bsSnap.docs.map((d) => d.data());
            // ── Histórico de cartera (recaudo por período + morosos) ──
            // **R16: el «% de recaudo» mide LIQUIDACIÓN, no ingreso.** Hasta el 24 de
            // agosto de 2026 esto era `Σ paymentAmount / Σ amount`, la fórmula que R16
            // sustituyó en `src/` sin llegar aquí — el mismo camino que ya recorrió R12.
            // Se exponen los dos números porque son dos preguntas distintas: «cuánto
            // dinero entró» (recaudado) y «cuánto de lo facturado dejó de deberse»
            // (liquidado). Enseñar solo uno con un porcentaje calculado sobre el otro es
            // lo que hacía ilegible el documento.
            const byPeriod = new Map();
            for (const s of stmts) {
                const k = s.period ?? "";
                if (!k)
                    continue;
                const e = byPeriod.get(k) ?? { f: 0, r: 0, l: 0, p: 0 };
                e.f += (0, payments_1.montoFacturadoDelCargo)(s);
                e.r += Math.max(s.paymentAmount ?? 0, 0);
                e.l += (0, payments_1.montoLiquidadoDelCargo)(s);
                e.p += s.balance ?? 0;
                byPeriod.set(k, e);
            }
            const periodRows = Array.from(byPeriod.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1))
                .map(([k, v]) => [k, v.f, v.r, v.l, v.f > 0 ? `${Math.round((v.l / v.f) * 100)}%` : "0%", v.p]);
            const byUnit = new Map();
            for (const s of stmts) {
                if ((s.balance ?? 0) <= 0)
                    continue;
                const id = s.unitId ?? "";
                const e = byUnit.get(id) ?? { label: s.unitLabel ?? id, deuda: 0, periodos: new Set() };
                e.deuda += s.balance ?? 0;
                if (s.period)
                    e.periodos.add(s.period);
                byUnit.set(id, e);
            }
            const morososRows = Array.from(byUnit.values()).sort((a, b) => b.deuda - a.deuda).map((m) => [m.label, m.deuda, m.periodos.size]);
            await archiveXlsx({
                tenantId, systemKey: "cartera_history", fileName: `Historico-cartera-${stamp}.xlsx`,
                sheets: [
                    { name: "Recaudo por período", rows: [["Período", "Facturado (esperado)", "Recaudado", "Liquidado", "% recaudo", "Pendiente"], ...periodRows] },
                    { name: "Morosos", rows: [["Unidad", "Deuda total", "# períodos"], ...morososRows] },
                ],
                description: `Histórico de cartera al ${stamp} (automático)`, source: "cartera_history", sourceId: stamp, category: "financiero",
            });
            // ── Reporte de comité: resumen financiero del mes anterior ──
            const bsMonth = stmts.filter((s) => s.period === prevMonth);
            const facturado = bsMonth.reduce((a, s) => a + (0, payments_1.montoFacturadoDelCargo)(s), 0);
            const recaudado = bsMonth.reduce((a, s) => a + Math.max(s.paymentAmount ?? 0, 0), 0);
            // R16. El porcentaje va sobre esto, no sobre `recaudado`. Los dos coinciden
            // mientras no haya anticipos cruzados; en cuanto los hay, dejan de hacerlo.
            const liquidado = bsMonth.reduce((a, s) => a + (0, payments_1.montoLiquidadoDelCargo)(s), 0);
            const billedAll = stmts.reduce((a, s) => a + (0, payments_1.montoFacturadoDelCargo)(s), 0);
            const overdueAmt = stmts.filter((s) => s.status === "overdue").reduce((a, s) => a + (s.balance ?? 0), 0);
            const ledSnap = await db.collection("ledgerEntries").where("tenantId", "==", tenantId).get();
            const monthLed = ledSnap.docs.map((d) => d.data()).filter((e) => (e.date ?? "").slice(0, 7) === prevMonth);
            // R12/R13: se descuenta por ORIGEN, no por categoría. Hasta el 23 de agosto
            // de 2026 esto preguntaba `category !== "alicuota"` y **contaba dos veces**
            // todo cargo que no fuera la cuota: `recaudado` ya lo trae de Cartera. Ver
            // `esRecaudoDeCartera` en `payments.ts`, que es su espejo de `src/`.
            // **`PRD-V-FLOW-007` entrega 1 — el resumen ya NO se calcula aquí.** Lo
            // calcula `construirEstadoFinanciero`, el mismo núcleo que usa la pantalla,
            // espejado byte a byte desde `src/lib/finanzas/`. Las dos líneas que había
            // aquí eran la reimplementación que se desvió DOS veces —R12/R13 y R16—
            // porque nada comparaba las dos versiones.
            //
            // **Con la bandera apagada esto produce exactamente lo de siempre** (`R1`):
            // el núcleo, alimentado con `recaudado` como cuota y los asientos del mes,
            // devuelve `totalIncome = recaudado + ingresosOtros` y
            // `totalExpenses = Σ egresos`, que es lo que decían las dos líneas viejas.
            // Lo que cambia con la bandera encendida son las CUATRO filas nuevas de
            // abajo, no estas tres cifras.
            // Las cuatro partidas nuevas se leen SOLO con la bandera encendida: son tres
            // consultas más por conjunto y nueve conjuntos, y con la bandera apagada no
            // se pintan, así que pedirlas sería gastar lecturas para tirarlas.
            const informeAnclado = await (0, feature_flags_1.isFeatureEnabled)("producto-informe-mensual", tenantId);
            let saldoInicial;
            let porCobrar = 0;
            let deudaProveedores = 0;
            // **Se sacan del `if` para que el BORRADOR de la entrega 2 los reutilice.**
            // Volver a pedirlos abajo serían dos consultas más por conjunto y nueve
            // conjuntos, cada día 1, para releer lo que ya está en memoria.
            let egresosDelConjunto = [];
            let saldosDelConjunto = [];
            if (informeAnclado) {
                const [saldosSnap, egresosSnap] = await Promise.all([
                    db.collection("bankAccountBalances").where("tenantId", "==", tenantId).get(),
                    db.collection("expenses").where("tenantId", "==", tenantId).get(),
                ]);
                saldosDelConjunto = saldosSnap.docs.map((d) => d.data());
                egresosDelConjunto = egresosSnap.docs.map((d) => d.data());
                // **`undefined` cuando no hay NINGÚN documento de saldo**, no cero: es la
                // distinción de `CA4`, y sumar sobre una lista vacía daría 0 y afirmaría
                // que el conjunto abrió sin un peso. La suma vive en `informe-mensual.ts`
                // desde la entrega 2, para que la corrida programada y la callable no
                // puedan discrepar — que es la causa mecánica de `R12` y `R16`.
                saldoInicial = (0, informe_mensual_1.sumarSaldoDeApertura)(saldosDelConjunto);
                porCobrar = (0, nucleo_estado_financiero_1.sumarCuentasPorCobrar)(stmts);
                deudaProveedores = (0, nucleo_estado_financiero_1.sumarDeudaAProveedores)(egresosDelConjunto);
            }
            const estado = (0, nucleo_estado_financiero_1.construirEstadoFinanciero)({
                asientos: monthLed,
                cuota: recaudado,
                openingBalance: saldoInicial,
                pendingReceivables: porCobrar,
                supplierDebt: deudaProveedores,
            });
            const ingresos = estado.totalIncome;
            const egresos = estado.totalExpenses;
            await archiveXlsx({
                tenantId, systemKey: "committee_reports", fileName: `Reporte-Comite-${prevMonth}.xlsx`,
                sheets: [{ name: "Resumen", rows: [
                            ["Reporte de comité — Resumen mensual (automático)", prevMonth],
                            [],
                            ["Facturado del mes", facturado],
                            ["Recaudado del mes", recaudado],
                            ["Liquidado del mes", liquidado],
                            ["% de recaudo", facturado > 0 ? `${Math.round((liquidado / facturado) * 100)}%` : "0%"],
                            ["Índice de morosidad (monto, acum.)", billedAll > 0 ? `${Math.round((overdueAmt / billedAll) * 100)}%` : "0%"],
                            ["Ingresos del mes", ingresos],
                            ["Egresos del mes", egresos],
                            ["Resultado neto del mes", ingresos - egresos],
                            // `CA8`: van SIEMPRE que la bandera esté encendida, también en cero. Un
                            // cero calculado dice «no se debe nada»; esconder la fila dice «esto no
                            // se mide», y para un consejo son dos cosas distintas.
                            ...(informeAnclado
                                ? [
                                    [],
                                    ["Saldo inicial del banco", estado.openingBalanceSource === "registrado" ? (estado.openingBalance ?? 0) : "Sin saldo bancario de apertura"],
                                    ["Saldo final del fondo", estado.fundBalance],
                                    ["Cuentas pendientes de cobro", estado.pendingReceivables],
                                    ["Deuda a proveedores", estado.supplierDebt],
                                ]
                                : []),
                        ] }],
                description: `Reporte de comité ${prevMonth} (automático, resumen financiero)`, source: "committee_report", sourceId: prevMonth, category: "reporte",
            });
            // Mismo resumen como PDF.
            await archiveBuffer({
                tenantId, systemKey: "committee_reports", fileName: `Reporte-Comite-${prevMonth}.pdf`,
                ext: "pdf", contentType: "application/pdf",
                buffer: await (0, pdf_resumen_1.buildSummaryPdf)("Reporte de comité — Resumen mensual", `${prevMonth} · generado automáticamente`, [
                    ["Facturado del mes", formatMoney(facturado)],
                    ["Recaudado del mes", formatMoney(recaudado)],
                    ["Liquidado del mes", formatMoney(liquidado)],
                    ["% de recaudo", facturado > 0 ? `${Math.round((liquidado / facturado) * 100)}%` : "0%"],
                    ["Índice de morosidad (monto, acum.)", billedAll > 0 ? `${Math.round((overdueAmt / billedAll) * 100)}%` : "0%"],
                    ["Ingresos del mes", formatMoney(ingresos)],
                    ["Egresos del mes", formatMoney(egresos)],
                    ["Resultado neto del mes", formatMoney(ingresos - egresos)],
                    ...(informeAnclado
                        ? [
                            ["Saldo inicial del banco", estado.openingBalanceSource === "registrado" ? formatMoney(estado.openingBalance ?? 0) : "Sin saldo bancario de apertura"],
                            ["Saldo final del fondo", formatMoney(estado.fundBalance)],
                            ["Cuentas pendientes de cobro", formatMoney(estado.pendingReceivables)],
                            ["Deuda a proveedores", formatMoney(estado.supplierDebt)],
                        ]
                        : []),
                ]),
                description: `Reporte de comité ${prevMonth} (automático, resumen financiero)`, source: "committee_report", sourceId: prevMonth, category: "reporte",
            });
            // ── `FLOW-007` entrega 2 · el BORRADOR del informe del mes ──
            //
            // **Solo con la bandera encendida**, y no por ahorrar lecturas: sin ella,
            // `monthlyReports` no se pinta en ninguna parte, así que crear borradores
            // sería sembrar en producción documentos que nadie puede ver ni emitir — y
            // el día que la bandera se encienda, aparecerían meses de golpe con cifras
            // que nadie revisó.
            //
            // **Nunca pisa un informe emitido** (`RN-05`): `guardarBorrador` lo comprueba
            // y devuelve `escrito: false`. Si la corrida pudiera reescribir lo emitido,
            // las cifras congeladas dejarían de estarlo solas al mes siguiente.
            if (informeAnclado) {
                const r = await (0, informe_mensual_1.guardarBorrador)({
                    tenantId,
                    period: prevMonth,
                    instantanea: (0, informe_mensual_1.construirInstantanea)({
                        period: prevMonth,
                        cargos: stmts,
                        asientos: monthLed,
                        recaudado,
                        saldos: saldosDelConjunto,
                        egresos: egresosDelConjunto,
                    }),
                    actorUid: "system",
                });
                if (!r.escrito) {
                    console.log(`[monthly-archive][${tenantId}] ${prevMonth} ya está en '${r.motivo}': no se toca el borrador.`);
                }
            }
        }
        catch (e) {
            console.error(`[monthly-archive][${tenantId}]`, e);
        }
    }
    console.log(`[monthly-archive] Procesados ${tenants.size} tenant(s) para ${prevMonth}.`);
});
// ── F2/G4 · Retención: anonimiza datos sensibles de comprobantes vencidos ─────
// Corre a diario; respeta el período por conjunto (default 12 meses).
exports.anonymizeExpiredVouchersDaily = (0, scheduler_1.onSchedule)("every day 03:00", async () => {
    const count = await (0, data_retention_1.anonymizeExpiredVouchers)(db);
    console.log(`[data-retention] Anonimizados ${count} comprobante(s).`);
    // Telemetría de IA vencida (12 meses, regla del Paso 0). Va en el mismo cron
    // porque es la misma tarea: cumplir las retenciones que están declaradas.
    const purgadas = await (0, data_retention_1.purgeExpiredAiUsage)(db);
    console.log(`[data-retention] Purgadas ${purgadas} fila(s) de aiUsage.`);
    const feedback = await (0, data_retention_1.purgeExpiredAiFeedback)(db);
    console.log(`[data-retention] Purgadas ${feedback} fila(s) de aiFeedback.`);
    // Rastro de entrega de correo (FLOW-003 §7.4). ANONIMIZA en vez de borrar: el dato personal es
    // la dirección, y el resto de la fila es la métrica de entregabilidad que da sentido a la
    // colección. Borrarla cumpliría la retención destruyendo el indicador.
    const correos = await (0, data_retention_1.anonymizeExpiredEmailDeliveries)(db);
    console.log(`[data-retention] Anonimizadas ${correos} fila(s) de emailDeliveries.`);
});
// ── FLOW-003 · el webhook de entregabilidad ──────────────────────────────────
//
// **La PRIMERA función HTTP del producto.** Todo lo demás son callables y procesos
// programados, así que esto abre una superficie nueva: la llama un servidor ajeno,
// no un navegador nuestro, y por eso `cors` y `callableCorsOrigins` no pintan nada.
//
// El secreto lo pone el USUARIO, nunca el agente:
//   firebase functions:secrets:set RESEND_WEBHOOK_SECRET
// y tiene que existir ANTES de desplegar, o la función no arranca.
exports.resendWebhook = (0, https_1.onRequest)({ secrets: [email_webhook_1.resendWebhookSecret], invoker: "public", region: "us-central1" }, async (req, res) => {
    if (req.method !== "POST") {
        res.status(405).send("method not allowed");
        return;
    }
    // **El cuerpo CRUDO, no el parseado.** Lo firmado es el byte a byte que viajó;
    // volver a serializar el JSON cambiaría un espacio y la firma dejaría de casar,
    // con un síntoma que parece un problema de claves y no lo es.
    const crudo = req.rawBody ? req.rawBody.toString("utf8") : "";
    const firma = (0, email_webhook_1.verificarFirmaSvix)(email_webhook_1.resendWebhookSecret.value(), {
        id: req.header("svix-id"),
        timestamp: req.header("svix-timestamp"),
        signature: req.header("svix-signature"),
    }, crudo, Math.floor(Date.now() / 1000));
    if (!firma.ok) {
        // No se dice al que llama POR QUÉ falló: un atacante afinando su intento
        // aprende de cada matiz. En el log sí, que es donde hace falta.
        console.warn("[email-webhook] firma rechazada:", firma.motivo);
        res.status(401).send("unauthorized");
        return;
    }
    let evento;
    try {
        evento = JSON.parse(crudo);
    }
    catch {
        res.status(400).send("bad request");
        return;
    }
    try {
        const r = await (0, email_webhook_1.aplicarEventoDeCorreo)(db, evento);
        // **Siempre 200 cuando la firma es válida**, incluso si el evento se ignora.
        // Un 4xx o un 5xx hace que el proveedor REINTENTE, y reintentar un evento que
        // nunca vamos a poder aplicar es ruido eterno.
        res.status(200).json({ resultado: r });
    }
    catch (e) {
        console.error("[email-webhook] fallo al aplicar el evento", e);
        // Aquí sí conviene el 500: es un fallo NUESTRO y el reintento puede salvarlo.
        res.status(500).send("internal");
    }
});
exports.logClientError = (0, demo_read_only_1.onCallLectura)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    const message = normalizeText(request.data?.message).slice(0, 2000);
    if (!message)
        return { ok: false };
    const severity = request.data?.severity === "warning" ? "warning" : "error";
    // El conjunto pedido solo vale con membresía detrás; si no, el del claim,
    // que es el comportamiento de siempre. Un error archivado bajo un conjunto
    // ajeno no concede nada, pero manda a alguien a buscar donde no hay nada.
    const uidReportante = request.auth?.uid;
    const tenantDelClaim = normalizeText(request.auth?.token?.tenantId) || null;
    const tenantPedido = normalizeText(request.data?.tenantId);
    const tenantId = tenantPedido && uidReportante && (await (0, tenant_membership_1.esMiembroDelConjunto)(tenantPedido, uidReportante))
        ? tenantPedido
        : tenantDelClaim;
    await db.collection("errorLogs").add({
        message,
        stack: normalizeText(request.data?.stack).slice(0, 8000) || null,
        context: normalizeText(request.data?.context).slice(0, 500) || null,
        url: normalizeText(request.data?.url).slice(0, 500) || null,
        severity,
        uid: request.auth?.uid ?? null,
        tenantId,
        role: normalizeText(request.auth?.token?.role) || null,
        createdAt: firestore_1.FieldValue.serverTimestamp(),
    });
    return { ok: true };
});
// ── Onboarding por invitación (Opción B) ──────────────────────────────────────
// Público (sin auth): la página /activar los llama antes de tener sesión.
// Valida el token SIN consumirlo (GET de la página). Devuelve el estado para
// pintar el formulario o el mensaje de invitación inválida/expirada/usada.
exports.getAccountInvite = (0, demo_read_only_1.onCallLectura)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    const token = normalizeText(request.data?.token);
    if (!token)
        return { status: "invalid" };
    const snap = await db.collection("accountInvites").doc(token).get();
    if (!snap.exists)
        return { status: "invalid" };
    const data = snap.data();
    if (data.usedAt)
        return { status: "used" };
    if (data.expiresAt && data.expiresAt.toMillis() < Date.now())
        return { status: "expired" };
    return { status: "valid", email: data.email ?? "", fullName: data.fullName ?? "" };
});
// Consume el token (transaccional, un solo uso) y fija la contraseña. Solo aquí
// se invalida la invitación, por eso un escáner que hace GET no la rompe.
exports.activateAccount = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    const token = normalizeText(request.data?.token);
    const password = typeof request.data?.password === "string" ? request.data.password : "";
    if (!token)
        throw new https_1.HttpsError("invalid-argument", "Falta el token de activación.");
    (0, password_policy_1.assertStrongPassword)(password, "contraseña");
    const ref = db.collection("accountInvites").doc(token);
    const result = await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists)
            throw new https_1.HttpsError("not-found", "La invitación no existe.");
        const data = snap.data();
        if (data.usedAt)
            throw new https_1.HttpsError("failed-precondition", "Esta invitación ya fue usada.");
        if (data.expiresAt && data.expiresAt.toMillis() < Date.now()) {
            throw new https_1.HttpsError("failed-precondition", "La invitación expiró. Pide un nuevo enlace de acceso.");
        }
        if (!data.uid)
            throw new https_1.HttpsError("failed-precondition", "Invitación inválida.");
        tx.update(ref, { usedAt: firestore_1.Timestamp.now() });
        return { uid: data.uid };
    });
    await (0, auth_1.getAuth)().updateUser(result.uid, { password });
    await db.collection("users").doc(result.uid).set({ onboardingStatus: "completed", mustChangePassword: false, updatedAt: firestore_1.Timestamp.now() }, { merge: true });
    return { ok: true };
});
// Reenvía el acceso a un usuario operativo del mismo tenant (regenera invitación).
exports.resendAccountInvite = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, secrets: [email_1.resendApiKey] }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes autenticarte.");
    const tenantId = normalizeText(request.data?.tenantId);
    const targetUid = normalizeText(request.data?.uid);
    if (!tenantId || !targetUid)
        throw new https_1.HttpsError("invalid-argument", "tenantId y uid son requeridos.");
    const actor = await assertActiveTenantAdmin(tenantId, request.auth.uid);
    const membershipSnap = await db.collection("tenantUsers").doc(`${actor.tenantId}_${targetUid}`).get();
    if (!membershipSnap.exists)
        throw new https_1.HttpsError("not-found", "El usuario no pertenece a este tenant.");
    const role = membershipSnap.data().role ?? "security_guard";
    const userSnap = await db.collection("users").doc(targetUid).get();
    const userData = userSnap.data();
    const authUser = await (0, auth_1.getAuth)().getUser(targetUid).catch(() => null);
    const email = userData?.email ?? authUser?.email ?? "";
    const fullName = userData?.fullName ?? authUser?.displayName ?? "";
    if (!email)
        throw new https_1.HttpsError("failed-precondition", "El usuario no tiene correo registrado.");
    // `PLAT-006`: reenviar es un camino de alta como cualquier otro. Sin esto, una
    // dirección que la puerta rechaza al crear se cuela por el botón de reenviar.
    await (0, buzones_admisibles_1.assertBuzonAdmisible)(actor.tenantId, email);
    await sendOnboardingInvite(targetUid, email, fullName, actor.tenantId, role, "welcome");
    await writeAuditLog(actor.tenantId, request.auth.uid, "resend_account_invite", { uid: targetUid });
    return { ok: true };
});
// ── Visitas sin salida registrada ─────────────────────────────────────────────
// Avisa a los guardias cuando una visita sigue "inside" y su fecha esperada de
// salida (validUntil para larga duración, date para puntual) ya pasó. Marca cada
// pase con exitAlertNotifiedAt para notificar una sola vez por pase (sin spam).
exports.notifyPendingVisitorExits = (0, scheduler_1.onSchedule)("0 8 * * *", async () => {
    const n = new Date();
    const todayStr = `${n.getUTCFullYear()}-${String(n.getUTCMonth() + 1).padStart(2, "0")}-${String(n.getUTCDate()).padStart(2, "0")}`;
    // Igualdad simple (sin índice compuesto); se filtra el resto en código.
    const snap = await db.collection("visitorPasses").where("status", "==", "inside").get();
    const byTenant = new Map();
    const markBatch = db.batch();
    let pendingCount = 0;
    for (const doc of snap.docs) {
        const p = doc.data();
        if (p.exitAlertNotifiedAt)
            continue; // ya avisado
        if (!p.tenantId)
            continue;
        const expected = p.authorizationType === "larga_duracion" && p.validUntil ? p.validUntil : p.date;
        if (!expected || expected >= todayStr)
            continue; // aún no vencida
        byTenant.set(p.tenantId, (byTenant.get(p.tenantId) ?? 0) + 1);
        markBatch.update(doc.ref, { exitAlertNotifiedAt: firestore_1.Timestamp.now() });
        pendingCount += 1;
    }
    if (pendingCount === 0) {
        console.log("[visitor-exits] sin visitas pendientes de salida.");
        return;
    }
    await markBatch.commit();
    for (const [tenantId, count] of byTenant) {
        const guardUids = await listTenantUidsByRoles(tenantId, ["security_guard", "security"]);
        if (guardUids.length === 0)
            continue;
        await createNotifications(guardUids.map((uid) => ({
            userId: uid,
            tenantId,
            type: "visitor",
            title: "Visitas sin salida registrada",
            description: `${count} visita(s) siguen marcadas como “Dentro” y su fecha ya pasó. Revisa y registra la salida.`,
            link: "/guard/visitors",
        })));
    }
    console.log(`[visitor-exits] notificadas ${byTenant.size} comunidad(es), ${pendingCount} pase(s).`);
});
// ── Self-service: provisión del ambiente de prueba (Fase 1) ──────────────────
// Pública a propósito: la llama el registro del landing. La contención del
// abuso es rate limiting + verificación de correo del lado del llamador, y el
// "un correo = un trial" que valida provisionTrialWorkspace.
exports.createTrialWorkspace = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public", secrets: [email_1.resendApiKey] }, async (request) => {
    const d = request.data;
    if (!d?.email?.trim() || !d?.nombre?.trim() || !d?.conjunto?.trim() || !d?.ciudad?.trim()) {
        throw new https_1.HttpsError("invalid-argument", "Nombre, correo, conjunto y ciudad son obligatorios.");
    }
    // `PRD-V-FIX-005` · H1: la misma respuesta exista o no la cuenta, con el límite de intentos
    // —por correo y por IP— mirado ANTES que la cuenta. La IP es la que añadió Google al final de
    // `X-Forwarded-For` (H5, medido en staging); `request.rawRequest.ip` da la que manda el cliente.
    // Las credenciales de prueba NO se devuelven: el admin las ve dentro del portal.
    const ip = (0, ip_del_cliente_1.ipQueAnadioGoogle)(request.rawRequest.headers["x-forwarded-for"]);
    return (0, trial_workspace_1.atenderAltaDePrueba)(d, {
        consumirIntento: limites_de_intentos_1.consumirIntento,
        cuentaConEseCorreo: async (email) => {
            const cuenta = await (0, auth_1.getAuth)().getUserByEmail(email).catch(() => null);
            if (!cuenta)
                return null;
            const perfil = (await db.collection("users").doc(cuenta.uid).get()).data();
            return { tenantId: typeof perfil?.tenantId === "string" ? perfil.tenantId : null };
        },
        crearAmbiente: trial_workspace_1.provisionTrialWorkspace,
        alCrear: async (result, email, nombre) => {
            // Enlace de activación: es también la verificación del correo — sin acceso
            // al buzón no se entra al ambiente. Reutiliza el flujo probado de
            // accountInvites + /activar, sin tocarlo.
            await sendOnboardingInvite(result.adminUid, email, nombre, result.tenantId, "tenant_admin");
            await writeAuditLog(result.tenantId, undefined, "create_trial_workspace", {
                email,
                conjunto: d.conjunto.trim(),
                trialEndsAt: result.trialEndsAt,
                seeded: result.seeded,
            });
        },
        avisarQueYaTieneCuenta: async (email, tenantId) => {
            // Sin el nombre del formulario: lo escribe quien pide el alta, que puede no ser el
            // dueño, y no puede meter texto suyo en un correo a otra persona.
            await (0, email_1.sendNotificationEmail)({
                to: email,
                subject: "Ya tienes una cuenta en Vivaru",
                body: [
                    "Alguien —quizá tú— pidió crear un ambiente de prueba de Vivaru con este correo, que ya tiene una cuenta. No creamos nada nuevo.",
                    "",
                    "Si fuiste tú, inicia sesión; si no recuerdas tu contraseña, puedes recuperarla desde la misma pantalla.",
                    "",
                    "Si no fuiste tú, puedes ignorar este mensaje.",
                ].join("\n"),
                link: "/login",
                tenantId,
            }).catch((error) => console.error("[createTrialWorkspace] no se pudo avisar al dueño", error));
        },
    }, ip);
});
// ── Ciclo de vida de los ambientes de prueba (Fase 4 del self-service) ───────
// Diario a las 10:00 UTC. Avisa en los días 7/3/1, pasa a `expired` al vencer
// (SIN borrar nada) y reporta los vencidos que superaron la retención.
exports.trialLifecycleDaily = (0, scheduler_1.onSchedule)({ schedule: "0 10 * * *", secrets: [email_1.resendApiKey], timeoutSeconds: 540 }, async () => {
    const report = await (0, trial_lifecycle_1.runTrialLifecycle)();
    console.log("[trial-lifecycle]", JSON.stringify(report));
    if (report.purgaPendiente.length > 0) {
        // La purga automática está apagada a propósito (ver AUTO_PURGE_ENABLED):
        // borrar datos de un prospecto es irreversible y se decide con la vista
        // puesta en datos reales, no por defecto.
        console.warn(`[trial-lifecycle] ${report.purgaPendiente.length} ambiente(s) superaron la retención y NO se purgaron:`, report.purgaPendiente.join(", "));
    }
});
// ── Albert CRM · la señal de vuelta: registrar los deals ganados ─────────────
// Cada 10 minutos consulta `vivaruWonSignals` con el token de identidad de la
// cuenta de servicio y deja una fila por deal ganado. SOLO REGISTRA (decisión de
// David, 22 sep 2026) y SOLO corre en staging: ver `albert-senal-de-vuelta.ts`.
exports.registrarSenalesDeAlbert = (0, scheduler_1.onSchedule)({ schedule: "every 10 minutes", timeoutSeconds: 120, secrets: [email_1.resendApiKey] }, async () => {
    if (!(0, albert_senal_de_vuelta_1.ambienteHabilitado)()) {
        console.log("[albert-senal] ambiente no habilitado; no se consulta a Albert.");
        return;
    }
    const esProduccion = (process.env.GCLOUD_PROJECT ?? "") === "hogaru-1";
    const avisar = async (subject, body) => {
        await (0, email_1.sendNotificationEmail)({
            to: esProduccion ? "comercial@qintilab.com" : "dev@qintilab.com",
            subject,
            body,
            link: (0, push_1.enlaceAbsoluto)("/superadmin/leads"),
        });
    };
    const acciones = (0, albert_deal_ganado_1.dependenciasDeAcciones)(db, avisar);
    const resumen = await (0, albert_senal_de_vuelta_1.sondearSenales)({
        ...(0, albert_senal_de_vuelta_1.dependenciasReales)(db),
        alVerPorPrimeraVez: async (senal) => {
            const r = await (0, albert_deal_ganado_1.accionesPorDealGanado)(senal, acciones, esProduccion ? "" : "[STAGING] ");
            console.log("[albert-ganado]", JSON.stringify({ deal: senal.dealId, ...r }));
        },
    });
    console.log("[albert-senal]", JSON.stringify(resumen));
    if (resumen.sinAvance) {
        console.warn("[albert-senal] página llena sin avanzar el cursor: revisar deals con el mismo updatedAt.");
    }
});
// ── PLAT-007 · suprimir a un interesado, en Vivaru y en el CRM ───────────────
// Dos pasos a propósito: sin `confirmar` devuelve la VISTA PREVIA —qué se
// borraría y qué lo impide— y solo con `confirmar: true` borra. El orden es
// Albert primero y Vivaru después; y si su deal está ganado, no se borra nada.
exports.suprimirInteresado = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    assertSuperadmin(request.auth);
    // Prueba de conexión: manda un identificador que no puede existir y enseña la respuesta. No
    // borra nada, y es la única forma de estrenar el camino sin hacerlo sobre una persona real.
    if (request.data?.probarConexion) {
        if (!(0, supresion_de_interesado_1.puedeEjecutar)()) {
            throw new https_1.HttpsError("failed-precondition", "El CRM solo admite el borrado desde producción, así que aquí no se puede probar.");
        }
        const prueba = await (0, supresion_de_interesado_1.pruebaDeConexion)((ids) => (0, supresion_de_interesado_1.pedirABorrarEnAlbertReal)(ids, false, albert_senal_de_vuelta_1.tokenDeIdentidad));
        console.log("[supresion/prueba]", JSON.stringify(prueba));
        return { prueba };
    }
    const email = (0, supresion_de_interesado_1.normalizarEmail)(request.data?.email);
    if (!email)
        throw new https_1.HttpsError("invalid-argument", "Falta el correo de la persona.");
    const inventario = await (0, supresion_de_interesado_1.inventarioDeSupresion)(db, email);
    const v = (0, supresion_de_interesado_1.veredicto)(inventario);
    const vistaPrevia = { veredicto: v.sePuede ? "se_puede" : v.motivo, detalle: v.sePuede ? "" : v.detalle, resumen: (0, supresion_de_interesado_1.resumenParaConfirmar)(inventario), inventario };
    if (!request.data?.confirmar)
        return { ...vistaPrevia, ejecutada: false };
    if (!v.sePuede)
        throw new https_1.HttpsError("failed-precondition", v.detalle);
    if (!(0, supresion_de_interesado_1.puedeEjecutar)()) {
        throw new https_1.HttpsError("failed-precondition", "La supresión solo se ejecuta en producción: Albert no admite borrar desde staging.");
    }
    const supresion = await (0, supresion_de_interesado_1.ejecutarSupresion)(inventario, request.auth?.uid ?? "desconocido", {
        pedirABorrarEnAlbert: (ids) => (0, supresion_de_interesado_1.pedirABorrarEnAlbertReal)(ids, request.data?.incluirGanados === true, albert_senal_de_vuelta_1.tokenDeIdentidad),
        borrarLead: async (id) => void (await db.collection("leads").doc(id).delete()),
        borrarEntregaDeCorreo: async (id) => void (await db.collection("emailDeliveries").doc(id).delete()),
        registrar: async (registro) => void (await db.collection("supresionesDeInteresado").add({ ...registro, en: firestore_1.FieldValue.serverTimestamp() })),
    });
    // Sin datos personales: el dominio y los ids bastan para seguir el rastro de la operación.
    console.log("[supresion]", JSON.stringify({
        dominio: email.split("@")[1] ?? "",
        leads: supresion.leadsBorrados.length,
        correos: supresion.correosBorrados.length,
        bloqueadaPorGanado: supresion.bloqueadaPorGanado.length,
        albert: supresion.albert.map((r) => r.reason),
    }));
    return { ...vistaPrevia, ejecutada: supresion.bloqueadaPorGanado.length === 0, supresion };
});
// ── Albert CRM · el envío de leads: cada lead que nace se empuja a Albert ─────
// Trigger y no ruta web porque las rutas corren con la cuenta de App Hosting, que
// Albert no autoriza. Staging solo simula (dryRun) y producción está APAGADA hasta
// que David la encienda: ver `MODO_POR_AMBIENTE` en `albert-envio-de-leads.ts`.
exports.enviarLeadAAlbert = (0, firestore_2.onDocumentCreated)({ document: "leads/{leadId}", timeoutSeconds: 60 }, async (event) => {
    const snap = event.data;
    if (!snap)
        return;
    const resultado = await (0, albert_envio_de_leads_1.enviarLeadRecienCreado)(snap.ref, snap.data() ?? {});
    // Sin datos personales: el leadId basta para trazarlo.
    const detalle = resultado.estado === "omitido" ? resultado.motivo
        : resultado.estado === "error" ? resultado.error
            : resultado.estado === "simulado" || resultado.estado === "enviado"
                ? `deal=${resultado.respuesta.dealId} created=${resultado.respuesta.created} duplicateOf=${resultado.respuesta.duplicateOf ?? "-"}`
                : "";
    const linea = `[albert-envio] lead=${snap.id} estado=${resultado.estado} ${detalle}`;
    if (resultado.estado === "error")
        console.error(linea);
    else
        console.log(linea);
});
// ── Alta de cliente desde un lead (self-service, ajuste 1) ──────────────────
// Cuando ya se acordó la suscripción, el superadmin convierte el lead en un
// ambiente REAL: nace `active`, sin vencimiento y con los módulos
// desbloqueados. Para un lead que YA tiene ambiente de prueba, la acción
// correcta es "Convertir a cliente" en la consola de ambientes (no crea nada).
exports.createTenantFromLead = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, secrets: [email_1.resendApiKey] }, async (request) => {
    assertSuperadmin(request.auth);
    const leadId = request.data?.leadId?.trim();
    if (!leadId)
        throw new https_1.HttpsError("invalid-argument", "leadId es requerido.");
    const leadSnap = await db.collection("leads").doc(leadId).get();
    if (!leadSnap.exists)
        throw new https_1.HttpsError("not-found", "No se encontró el lead.");
    const lead = leadSnap.data();
    if (lead.tenantId) {
        throw new https_1.HttpsError("failed-precondition", "Este lead ya tiene un ambiente. Conviértelo a cliente desde la consola de ambientes.");
    }
    if (!lead.email || !lead.nombre) {
        throw new https_1.HttpsError("failed-precondition", "El lead no tiene nombre o correo para crear el ambiente.");
    }
    // El vendedor se valida contra el catálogo: un id suelto que no existe
    // atribuiría la venta a nadie, que es justo lo que esta ficha cierra.
    const vendedorId = request.data?.vendedorId?.trim() || undefined;
    if (vendedorId) {
        const repSnap = await db.collection("salesReps").doc(vendedorId).get();
        if (!repSnap.exists) {
            throw new https_1.HttpsError("invalid-argument", "El vendedor indicado no está en el catálogo de comerciales.");
        }
    }
    const unidades = Number(lead.unidadesEstimadas);
    const result = await (0, trial_workspace_1.provisionTrialWorkspace)({
        nombre: lead.nombre,
        email: lead.email,
        telefono: lead.telefono,
        conjunto: lead.empresa?.trim() || lead.nombre,
        ciudad: lead.ciudad?.trim() || "-",
        pais: lead.pais,
        unidadesEstimadas: Number.isFinite(unidades) ? unidades : undefined,
        leadId,
        asCustomer: true,
        planId: request.data?.planId,
        seedExamples: request.data?.seedExamples,
        vendedorId,
    });
    // El admin define su contraseña por el enlace de siempre.
    await sendOnboardingInvite(result.adminUid, lead.email.trim().toLowerCase(), lead.nombre, result.tenantId, "tenant_admin");
    await writeAuditLog(result.tenantId, request.auth?.uid, "create_tenant_from_lead", {
        leadId,
        planId: request.data?.planId ?? "starter",
        ...(vendedorId ? { vendedorId } : {}),
    });
    return { tenantId: result.tenantId };
});
// ── Solicitud de contacto comercial desde el portal (ajuste 2) ──────────────
// Reemplaza el mailto: recoge el mensaje y los datos de contacto, avisa al
// equipo con el contexto del ambiente y marca el lead como CALIFICADO — que
// es el evento más valioso del funnel.
exports.requestAdvisorContact = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, secrets: [email_1.resendApiKey] }, async (request) => {
    const tenantId = request.data?.tenantId;
    const uid = request.auth?.uid;
    if (!tenantId || !uid) {
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión para solicitar contacto.");
    }
    await assertTenantMember(tenantId, uid);
    const tenantSnap = await db.collection("tenants").doc(tenantId).get();
    const tenant = tenantSnap.data();
    const userSnap = await db.collection("users").doc(uid).get();
    const solicitante = userSnap.data();
    // Contexto que ya existe y no hace falta volver a pedirle: el lead guarda
    // lo que declaró al registrarse, y tenantOnboarding cuánto avanzó. Ese
    // avance es la señal comercial más útil del correo — quien va 6 de 7 está
    // enganchado; quien va 0 necesita una mano, no un guion de venta.
    const [leadSnap, onboardingSnap] = await Promise.all([
        tenant?.leadId ? db.collection("leads").doc(tenant.leadId).get() : Promise.resolve(null),
        db.collection("tenantOnboarding").doc(tenantId).get(),
    ]);
    const lead = leadSnap?.data();
    const avance = onboardingSnap.data();
    const motivo = request.data?.motivo?.trim() || "Quiere contratar Vivaru";
    const mensaje = request.data?.mensaje?.trim() || "";
    const telefono = request.data?.telefono?.trim() || "";
    const horario = request.data?.horarioPreferido?.trim() || "";
    const cargo = request.data?.cargo?.trim() || lead?.cargo || "";
    // Si no reescribió el teléfono, vale el que dejó al registrarse.
    const telefonoFinal = telefono || (lead?.telefono ?? "");
    // El lead pasa a CALIFICADO: pidió hablar tras probar el producto.
    if (tenant?.leadId) {
        await db.collection("leads").doc(tenant.leadId).set({
            status: "calificado",
            ...(cargo ? { cargo } : {}),
            ...(telefonoFinal ? { telefono: telefonoFinal } : {}),
            solicitudAsesor: {
                motivo,
                mensaje,
                telefono: telefonoFinal,
                horario,
                cargo,
                solicitadoAt: new Date().toISOString(),
            },
            updatedAt: firestore_1.Timestamp.now(),
        }, { merge: true });
    }
    const isProd = (process.env.GCLOUD_PROJECT ?? "") === "hogaru-1";
    const ubicacion = [tenant?.city, lead?.pais ?? tenant?.country].filter(Boolean).join(", ") || "-";
    const activacion = avance?.activationTotal
        ? `${avance.activationDone ?? 0} de ${avance.activationTotal}` +
            (avance.discoveryDone ? ` · ${avance.discoveryDone} módulos recorridos` : "")
        : "sin datos";
    const cuerpo = [
        `${solicitante?.fullName ?? "Un administrador"} solicitó hablar con un asesor.`,
        "",
        "— QUIÉN —",
        `Nombre:    ${solicitante?.fullName ?? "-"}`,
        `Correo:    ${solicitante?.email ?? "-"}`,
        cargo ? `Cargo:     ${cargo}` : "",
        telefonoFinal ? `Teléfono:  ${telefonoFinal}` : "",
        horario ? `Prefiere:  ${horario}` : "",
        "",
        "— QUÉ PIDE —",
        `Motivo:    ${motivo}`,
        mensaje ? `Mensaje:   ${mensaje}` : "",
        "",
        "— SU CONJUNTO —",
        `Conjunto:  ${tenant?.name ?? tenantId}`,
        `Ubicación: ${ubicacion}`,
        lead?.unidadesEstimadas ? `Tamaño:    ${lead.unidadesEstimadas} unidades declaradas` : "",
        `Estado:    ${tenant?.status ?? "-"}${tenant?.trialEndsAt ? ` · vence ${tenant.trialEndsAt.slice(0, 10)}` : ""}`,
        `Activación: ${activacion}`,
        `Ambiente:  ${tenantId}`,
    ]
        .filter(Boolean)
        .join("\n");
    try {
        await (0, email_1.sendNotificationEmail)({
            to: isProd ? "comercial@qintilab.com" : "dev@qintilab.com",
            subject: `${isProd ? "" : "[STAGING] "}🔥 [Quiere contratar] ${tenant?.name ?? tenantId}`,
            body: cuerpo,
            link: "/superadmin/leads",
        });
    }
    catch (error) {
        console.error("[advisor-request] correo falló", { tenantId, error });
    }
    await writeAuditLog(tenantId, uid, "request_advisor_contact", { motivo, cargo });
    return { ok: true };
});
// ── Soporte al cliente (PRD-V-FEAT-001) ──────────────────────────────────────
// Toda escritura de tickets pasa por aquí y ninguna por el cliente: mandan
// correo, sellan campos que el cliente no debe poder falsificar, el hilo es
// append-only y hay límites por conjunto que exigen contar antes de escribir.
// La lógica vive en `support.ts`; aquí solo se expone y se valida la sesión.
function supportAuth(auth) {
    const uid = auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    return { uid, role: auth?.token?.role };
}
exports.createSupportTicket = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public", secrets: [email_1.resendApiKey] }, async (request) => {
    const { uid, role } = supportAuth(request.auth);
    const result = await (0, support_1.createSupportTicket)(request.data, uid, role);
    await writeAuditLog(request.data?.tenantId ?? "", uid, "create_support_ticket", {
        ticketId: result.ticketId,
        category: request.data?.category,
    });
    return result;
});
// ── FIX-001 · reservas con las reglas en el servidor ─────────────────────────
//
// La lógica vive en `reservations.ts`; aquí se valida la sesión y la
// membresía. Entrega 1: comportamiento idéntico al del cliente de hoy, pero
// decidido donde el cliente no puede mentir. La regla de Firestore que aún
// permite la escritura directa del residente se cierra en el paso 4 del
// despliegue (PRD-V-FIX-001 §13), NUNCA antes de verificar que la interfaz ya
// usa esta vía.
/**
 * Quién puede reservar para qué unidad —la misma condición que la regla
 * `residentOwnUnit`—. La comparten la reserva y la mudanza (entrega 1.1): dos
 * copias de una comprobación de permisos acaban divergiendo. El estado del
 * conjunto se mira al FINAL, después del rol, para no contarle a quien no es
 * miembro que el conjunto está suspendido.
 */
async function autorizarReserva(tenantId, unitId, uid, tokenRole) {
    const membership = await assertTenantMember(tenantId, uid);
    const role = membership.role;
    const isAdmin = role === "tenant_admin" || role === "admin_tenant" || tokenRole === "superadmin";
    if (!isAdmin && role !== "resident") {
        throw new https_1.HttpsError("permission-denied", "No tienes permisos para reservar.");
    }
    // El residente solo reserva para SU unidad. El administrador, para cualquiera.
    if (!isAdmin && membership.unitId !== unitId) {
        throw new https_1.HttpsError("permission-denied", "Solo puedes reservar para tu unidad.");
    }
    await (0, tenant_status_1.assertTenantOperable)(tenantId);
    return membership;
}
exports.createReservationRequest = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.unitId || !data.amenityId || !data.date || !data.startTime || !data.endTime) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para crear la reserva.");
    }
    const membership = await autorizarReserva(data.tenantId, data.unitId, uid, request.auth?.token?.role);
    return (0, reservations_1.crearReserva)({
        tenantId: data.tenantId,
        unitId: data.unitId,
        unitLabel: normalizeText(data.unitLabel),
        amenityId: data.amenityId,
        date: normalizeText(data.date),
        startTime: normalizeText(data.startTime),
        endTime: normalizeText(data.endTime),
        exclusiveUse: data.exclusiveUse === true,
        createdByName: normalizeText(data.createdByName) ||
            (typeof membership.fullName === "string" ? membership.fullName : ""),
    }, uid);
});
// `CA11` (entrega 1.1): la mudanza del residente. Hasta el 24 ago 2026 se creaba
// con `addDoc` desde el navegador, y el paso 4 le cerró la puerta sin que nadie lo
// notara. Escribe el mismo documento de siempre (`construirMudanza`).
exports.createMudanzaRequest = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.unitId || !data.date || !data.startTime || !data.endTime) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para solicitar la mudanza.");
    }
    const membership = await autorizarReserva(data.tenantId, data.unitId, uid, request.auth?.token?.role);
    return (0, reservations_1.crearMudanza)({
        tenantId: data.tenantId,
        unitId: data.unitId,
        unitLabel: normalizeText(data.unitLabel),
        date: normalizeText(data.date),
        startTime: normalizeText(data.startTime),
        endTime: normalizeText(data.endTime),
        requiresElevator: data.requiresElevator === true,
        depositPaid: data.depositPaid === true,
        depositAmount: typeof data.depositAmount === "number" ? data.depositAmount : undefined,
        additionalNotes: typeof data.additionalNotes === "string" ? data.additionalNotes : undefined,
        createdByName: normalizeText(data.createdByName) ||
            (typeof membership.fullName === "string" ? membership.fullName : ""),
    }, uid);
});
// ── PLAT-001 · corrida de cobro por coeficiente ──────────────────────────────
//
// La lógica y la aritmética del reparto viven en `coefficient-billing.ts`;
// aquí solo se valida la sesión. La MISMA callable sirve la vista previa
// (`dryRun: true`, no escribe nada) y la generación: así el reparto no vive
// duplicado entre cliente y servidor.
exports.generateCoefficientCampaign = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.period || typeof data.totalAmount !== "number" || !data.operationKey) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para generar la corrida.");
    }
    await assertActiveTenantAdmin(data.tenantId, uid);
    const resultado = await (0, coefficient_billing_1.generarCorridaPorCoeficiente)({
        tenantId: data.tenantId,
        totalAmount: data.totalAmount,
        period: normalizeText(data.period),
        concept: normalizeText(data.concept) || undefined,
        dueDate: normalizeText(data.dueDate) || undefined,
        dryRun: data.dryRun === true,
        operationKey: normalizeText(data.operationKey),
    }, uid);
    // Solo se audita lo que escribió de verdad: ni la vista previa ni el
    // reintento idempotente dejan rastro doble.
    if (!resultado.dryRun && resultado.created) {
        await writeAuditLog(data.tenantId, uid, "generate_coefficient_campaign", {
            campaignId: resultado.campaignId,
            period: data.period,
            totalDistributed: resultado.total,
            unitCount: resultado.lines.length,
        });
    }
    return resultado;
});
// ── FEAT-004 · certificado de paz y salvo ────────────────────────────────────
//
// **Emitir va por callable y consultar el estado de cuenta NO** (§11.1), y la
// diferencia es toda la ficha: el estado de cuenta es lectura de dos colecciones
// que las reglas ya protegen, mientras que **la condición «saldo cero» del paz y
// salvo no la puede evaluar el cliente**. Este papel se enseña en una notaría.
//
// **`emitClearanceCertificate` la puede llamar el RESIDENTE**, y es deliberado
// (§3): si su unidad está al día, el documento es una consecuencia aritmética y
// no una concesión del administrador. Por eso aquí NO va `assertActiveTenantAdmin`
// sino la comprobación de que quien pide es admin del conjunto **o** residente de
// ESA unidad — que es lo que dice R9.
async function assertAdminOrResidentDeLaUnidad(tenantId, unitId, uid) {
    const snap = await db.collection("tenantUsers").doc(`${tenantId}_${uid}`).get();
    if (!snap.exists)
        throw new https_1.HttpsError("permission-denied", "No perteneces a este conjunto.");
    const m = snap.data();
    if (m.tenantId !== tenantId)
        throw new https_1.HttpsError("permission-denied", "No puedes operar sobre otro conjunto.");
    if ((m.status ?? "active") !== "active")
        throw new https_1.HttpsError("failed-precondition", "Tu usuario está inactivo.");
    if (m.role === "tenant_admin" || m.role === "admin_tenant")
        return;
    // R9/CF2 · el residente solo alcanza SU unidad. La membresía es la autoridad,
    // no lo que mande el cliente: `unitId` viaja en la petición y aquí se compara
    // contra el documento, nunca al revés.
    if (m.role === "resident" && m.unitId === unitId)
        return;
    throw new https_1.HttpsError("permission-denied", "No puedes pedir el certificado de otra unidad.");
}
exports.emitClearanceCertificate = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.unitId || !data.issueDate || !data.operationKey) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para emitir el certificado.");
    }
    await assertAdminOrResidentDeLaUnidad(data.tenantId, normalizeText(data.unitId), uid);
    await (0, tenant_status_1.assertTenantOperable)(data.tenantId);
    await (0, tenant_status_1.assertTenantContratado)(data.tenantId);
    await (0, feature_flags_1.assertFeatureEnabled)("producto-estado-de-cuenta", data.tenantId);
    const resultado = await (0, clearance_certificates_1.emitirPazYSalvo)({
        tenantId: data.tenantId,
        unitId: normalizeText(data.unitId),
        unitLabel: normalizeText(data.unitLabel) || undefined,
        issueDate: normalizeText(data.issueDate),
        operationKey: normalizeText(data.operationKey),
    }, uid);
    if (resultado.created) {
        await writeAuditLog(data.tenantId, uid, "emit_clearance_certificate", {
            certificateId: resultado.certificateId,
            unitId: data.unitId,
            code: resultado.code,
            creditBalance: resultado.creditBalance,
        });
    }
    return resultado;
});
exports.cancelClearanceCertificate = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.certificateId) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para anular el certificado.");
    }
    // Anular es de administración: un residente no retira un documento del
    // conjunto. Y **la bandera no se comprueba**, por lo mismo que en el
    // reparto: apagarla no puede dejar certificados vivos sin forma de retirarlos.
    await assertActiveTenantAdmin(data.tenantId, uid);
    await (0, tenant_status_1.assertTenantOperable)(data.tenantId);
    const resultado = await (0, clearance_certificates_1.anularPazYSalvo)({ tenantId: data.tenantId, certificateId: normalizeText(data.certificateId), reason: data.reason }, uid);
    if (!resultado.alreadyCancelled) {
        await writeAuditLog(data.tenantId, uid, "cancel_clearance_certificate", {
            certificateId: resultado.certificateId,
            reason: data.reason,
        });
    }
    return resultado;
});
/**
 * Baja el logo del conjunto para la cabecera del PDF.
 *
 * **Nunca lanza.** Este documento cumple una obligación legal cuya sanción es la
 * remoción del administrador: que no se pueda emitir porque un logo dio 404, o
 * porque el servidor que lo aloja está lento, sería cambiar un problema cosmético
 * por uno grave. Sin logo, el informe sale sin logo y lo demás va igual.
 *
 * El tope de tamaño y el de tiempo no son paranoia: `branding.logoUrl` es una URL
 * que escribió el cliente, y sin ellos una emisión se quedaría colgada de un
 * servidor ajeno hasta agotar el timeout de la función.
 */
async function descargarLogo(url) {
    if (!url || !/^https:\/\//.test(url))
        return undefined;
    try {
        const respuesta = await fetch(url, { signal: AbortSignal.timeout(5000) });
        if (!respuesta.ok)
            return undefined;
        const bytes = Buffer.from(await respuesta.arrayBuffer());
        // 2 MiB. Un logo es un logo; más que eso es otra cosa.
        return bytes.length > 2 * 1024 * 1024 ? undefined : bytes;
    }
    catch {
        return undefined;
    }
}
// ── FLOW-007 entrega 2 · el informe mensual emitible y firmable ──────────────
//
// **Las cuatro van por callable y no por escritura directa** (§11.1 de la ficha):
// escriben en tres sitios, **congelan cifras** y sellan quién emitió. Un campo
// escribible desde el cliente no puede sostener un invariante, y `issuedBy` en un
// documento con sanción legal detrás es exactamente eso.
//
// **De la petición NO llega ni una cifra.** Solo qué conjunto y qué período; los
// números los recalcula el servidor. Si vinieran del cliente, el administrador
// emitiría el número que quisiera.
//
// **Y la bandera se comprueba EN EL SERVIDOR** en las tres que crean o emiten —la
// lección de «una bandera que el servidor no comprueba es solo un botón»—. **Anular
// NO la comprueba**, por lo mismo que el paz y salvo: apagar la bandera no puede
// dejar informes emitidos sin forma de retirarlos.
/** Nombre y cargo de quien firma. **Los pone el servidor**, nunca la petición. */
async function identidadParaFirmar(tenantId, uid) {
    const membership = (await assertTenantMember(tenantId, uid));
    // **El conjunto de la membresía tiene que ser ESTE**, y no basta con que el
    // documento exista: su id lo compone el llamador. Es la misma comprobación que
    // hace `assertActiveTenantAdmin`, y aquí no se hereda porque firmar no es de
    // administración — también firma el consejo.
    if (membership.tenantId !== tenantId) {
        throw new https_1.HttpsError("permission-denied", "No puedes operar sobre otro conjunto.");
    }
    const rol = membership.role ?? "";
    // **`PLAT-004`: quien firma como consejo es un RESIDENTE con la marca**, no
    // alguien con `role: "committee"`. Ese valor sigue admitido porque retirarlo
    // le quitaría la firma a quien lo tuviera, pero **no lo tiene nadie**: medido
    // el 4 de septiembre de 2026, 0 de 41 en producción. Era precisamente la
    // capacidad muerta que esta ficha viene a resucitar — estaba desplegada,
    // verificada y era inejecutable porque el rol no se podía conceder.
    const esConsejo = rol === "committee" || membership.isCommittee === true;
    if (rol !== "tenant_admin" && rol !== "admin_tenant" && !esConsejo) {
        throw new https_1.HttpsError("permission-denied", "Solo la administración y el consejo firman el informe del conjunto.");
    }
    // **Una membresía inactiva no firma.** A quien se le retiró el acceso se le
    // retiró la autoridad, y una firma es precisamente una afirmación de
    // autoridad: dejarla pasar pondría en el papel a alguien que ya no responde
    // por el conjunto. El camino del administrador ya lo comprueba; el del
    // consejo no lo haría sin esta línea.
    if ((membership.status ?? "active") !== "active") {
        throw new https_1.HttpsError("failed-precondition", "Tu membresía en este conjunto está inactiva.");
    }
    const perfil = await db.collection("users").doc(uid).get();
    const nombre = perfil.data()?.fullName ||
        membership.fullName ||
        "";
    if (!nombre) {
        // Una firma sin nombre no es constancia de nada: el bloque del PDF diría
        // «firmado por» y una línea en blanco. Se para antes de escribirla.
        throw new https_1.HttpsError("failed-precondition", "Tu perfil no tiene nombre completo, y la firma lo lleva impreso. Complétalo antes de firmar.");
    }
    return {
        name: nombre,
        // El cargo lo decide la MARCA, no el `role`: un consejero es un residente,
        // así que `rol` dice «resident» y preguntarle a él imprimiría
        // «Administración» sobre la firma del consejo.
        role: esConsejo ? "Consejo de administración" : "Administración",
    };
}
exports.regenerateMonthlyReport = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.period) {
        throw new https_1.HttpsError("invalid-argument", "Faltan el conjunto o el período.");
    }
    const tenantId = normalizeText(data.tenantId);
    const period = normalizeText(data.period);
    await assertActiveTenantAdmin(tenantId, uid);
    await (0, tenant_status_1.assertTenantOperable)(tenantId);
    await (0, tenant_status_1.assertTenantContratado)(tenantId);
    await (0, feature_flags_1.assertFeatureEnabled)("producto-informe-mensual", tenantId);
    (0, informe_mensual_1.assertPeriodoValido)(period);
    const instantanea = await (0, informe_mensual_1.leerYConstruirInstantanea)(tenantId, period);
    const r = await (0, informe_mensual_1.guardarBorrador)({ tenantId, period, instantanea, actorUid: uid });
    if (!r.escrito) {
        throw new https_1.HttpsError("failed-precondition", r.motivo === "anulado"
            ? "Ese informe está anulado y no se regenera."
            : "Ese informe ya está emitido: sus cifras están congeladas. Anúlalo si hay que corregirlo.");
    }
    await writeAuditLog(tenantId, uid, "regenerate_monthly_report", { period });
    return { ok: true, reportId: (0, informe_mensual_1.idDelInforme)(tenantId, period) };
});
exports.issueMonthlyReport = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public", timeoutSeconds: 120, memory: "512MiB" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.period) {
        throw new https_1.HttpsError("invalid-argument", "Faltan el conjunto o el período.");
    }
    const tenantId = normalizeText(data.tenantId);
    const period = normalizeText(data.period);
    // `RN-13` · un conjunto suspendido o vencido **no emite**. `assertTenantOperable`
    // lo veta, y `assertTenantContratado` además veta `trial` — el módulo financiero
    // está en vista previa durante la prueba, y una callable no evalúa la regla que
    // lo dice. Es la lección de `CF8`: la regla no protege lo que escribe una callable.
    await assertActiveTenantAdmin(tenantId, uid);
    await (0, tenant_status_1.assertTenantOperable)(tenantId);
    await (0, tenant_status_1.assertTenantContratado)(tenantId);
    await (0, feature_flags_1.assertFeatureEnabled)("producto-informe-mensual", tenantId);
    const preparado = await (0, informe_mensual_1.prepararEmision)({ tenantId, period });
    if (preparado.yaEmitido) {
        // Reintento idempotente: no se archiva un segundo PDF ni se vuelve a sellar.
        return { ok: true, reportId: (0, informe_mensual_1.idDelInforme)(tenantId, period), created: false };
    }
    const tenantSnap = await db.collection("tenants").doc(tenantId).get();
    const tenant = tenantSnap.data();
    const pdf = await (0, pdf_resumen_1.buildInformeMensualPdf)({
        tenantName: tenant?.name ?? tenantId,
        period,
        logo: await descargarLogo(tenant?.branding?.logoUrl),
        statusLabel: "Emitido",
        headline: (0, informe_mensual_1.filasDeCabecera)(preparado.instantanea),
        sections: (0, informe_mensual_1.seccionesDelInforme)(preparado.instantanea),
        // Recién emitido no lo ha firmado nadie: el bloque sale vacío y **no se
        // omite**, que es lo que `CA13` pide con esas palabras.
        signatures: [],
        footNote: informe_mensual_1.PIE_DEL_INFORME,
    });
    const documentId = await archiveBuffer({
        tenantId,
        systemKey: "monthly_reports",
        fileName: `Informe-mensual-${period}.pdf`,
        ext: "pdf",
        contentType: "application/pdf",
        buffer: pdf,
        description: `Informe económico mensual ${period} (emitido)`,
        source: "monthly_report",
        sourceId: period,
        // **Categoría propia, y no `financiero` ni `reporte`** (`R2`). Esas dos
        // llevan dentro comprobantes y detalle por unidad, así que abrirlas al
        // residente en la entrega 3 abriría también todo eso: una categoría nueva
        // es la diferencia entre publicar un documento y abrir un cajón. Nace
        // solo-administración; la entrega 3 la abre, en la regla y en la lista de
        // la consulta **a la vez**.
        category: "informe_mensual",
        // El id fijo hace idempotente el reintento: mismo PDF, misma fila.
        stableId: `informe_${(0, informe_mensual_1.idDelInforme)(tenantId, period)}`,
    });
    await (0, informe_mensual_1.sellarEmision)({ tenantId, period, instantanea: preparado.instantanea, actorUid: uid, documentId });
    await writeAuditLog(tenantId, uid, "issue_monthly_report", { period, documentId });
    return { ok: true, reportId: (0, informe_mensual_1.idDelInforme)(tenantId, period), created: true };
});
/**
 * `PRD-V-PLAT-004` `CA3` — rehace el PDF de un informe emitido con las firmas que lleva.
 *
 * Se reconstruye con las cifras CONGELADAS del documento y de su detalle por unidad
 * (`instantaneaParaRehacerElPdf`), sin recalcular nada, y se archiva con el MISMO id que la
 * emisión: la ruta de Storage y la
 * fila de `documents` se sobrescriben, así que el `documentId` del informe sigue valiendo.
 * Lo que no está emitido o publicado no se toca: un borrador no tiene PDF, y un anulado ya
 * no se firma.
 */
async function rehacerPdfDelInforme(tenantId, reportId) {
    const snap = await db.collection("monthlyReports").doc(reportId).get();
    const informe = snap.data();
    if (!informe || informe.tenantId !== tenantId)
        return;
    if (informe.status !== "emitido" && informe.status !== "publicado")
        return;
    const period = String(informe.period ?? "");
    const [tenantSnap, detalleSnap] = await Promise.all([
        db.collection("tenants").doc(tenantId).get(),
        // `K2`: el detalle por unidad vive aparte, en un documento que el consejo no lee.
        db.collection(informe_mensual_1.DETALLE_POR_UNIDAD).doc(reportId).get(),
    ]);
    const tenant = tenantSnap.data();
    const instantanea = (0, informe_mensual_1.instantaneaParaRehacerElPdf)(informe, detalleSnap.data());
    const firmas = (0, informe_mensual_1.firmasParaElPdf)(informe.signatures, (0, informe_mensual_1.zonaParaPintarFechas)(tenant?.country));
    const pdf = await (0, pdf_resumen_1.buildInformeMensualPdf)({
        tenantName: tenant?.name ?? tenantId,
        period,
        logo: await descargarLogo(tenant?.branding?.logoUrl),
        statusLabel: informe.status === "publicado" ? "Publicado" : "Emitido",
        headline: (0, informe_mensual_1.filasDeCabecera)(instantanea),
        sections: (0, informe_mensual_1.seccionesDelInforme)(instantanea),
        signatures: firmas,
        footNote: informe_mensual_1.PIE_DEL_INFORME,
    });
    await archiveBuffer({
        tenantId,
        systemKey: "monthly_reports",
        fileName: `Informe-mensual-${period}.pdf`,
        ext: "pdf",
        contentType: "application/pdf",
        buffer: pdf,
        description: `Informe económico mensual ${period} (emitido, ${firmas.length} ${firmas.length === 1 ? "firma" : "firmas"})`,
        source: "monthly_report",
        sourceId: period,
        category: "informe_mensual",
        // El documento al que el informe YA apunta; si faltara, el mismo id que usa la emisión.
        stableId: typeof informe.documentId === "string" && informe.documentId
            ? informe.documentId
            : `informe_${(0, informe_mensual_1.idDelInforme)(tenantId, period)}`,
    });
}
exports.signMonthlyReport = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.reportId) {
        throw new https_1.HttpsError("invalid-argument", "Faltan el conjunto o el informe.");
    }
    const tenantId = normalizeText(data.tenantId);
    const reportId = normalizeText(data.reportId);
    // **Firma el consejo, no solo la administración**, así que aquí NO va
    // `assertActiveTenantAdmin`: la comprobación de rol la hace
    // `identidadParaFirmar`, que además es de donde salen el nombre y el cargo.
    await (0, tenant_status_1.assertTenantOperable)(tenantId);
    await (0, feature_flags_1.assertFeatureEnabled)("producto-informe-mensual", tenantId);
    const quien = await identidadParaFirmar(tenantId, uid);
    const r = await (0, informe_mensual_1.firmarInforme)({
        tenantId,
        reportId,
        actorUid: uid,
        actorName: quien.name,
        actorRole: quien.role,
    });
    if (!r.yaFirmado) {
        await writeAuditLog(tenantId, uid, "sign_monthly_report", { reportId, role: quien.role });
    }
    // `PRD-V-PLAT-004` `CA3`: el papel se rehace DESPUÉS de sellar la firma, y en cada
    // llamada —también si ya había firmado—, así que un reintento lo repara. **Si falla, la
    // firma sigue en pie y la respuesta lo dice en vez de lanzar**: un error sobre una firma
    // que sí quedó haría creer que no se firmó (la lección de «un error después del commit»).
    let pdfActualizado = true;
    try {
        await rehacerPdfDelInforme(tenantId, reportId);
    }
    catch (error) {
        pdfActualizado = false;
        logger.error("informe-mensual: no se pudo rehacer el PDF tras firmar", {
            tenantId,
            reportId,
            error: error instanceof Error ? error.message : String(error),
        });
    }
    return { ...r, pdfActualizado };
});
exports.voidMonthlyReport = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.reportId) {
        throw new https_1.HttpsError("invalid-argument", "Faltan el conjunto o el informe.");
    }
    const tenantId = normalizeText(data.tenantId);
    // Anular es de administración, y **la bandera NO se comprueba**: apagarla no
    // puede dejar vivos informes emitidos sin forma de retirarlos. Mismo criterio
    // que `cancelClearanceCertificate`.
    await assertActiveTenantAdmin(tenantId, uid);
    await (0, tenant_status_1.assertTenantOperable)(tenantId);
    const r = await (0, informe_mensual_1.anularInforme)({
        tenantId,
        reportId: normalizeText(data.reportId),
        reason: data.reason,
        actorUid: uid,
    });
    if (!r.yaAnulado) {
        await writeAuditLog(tenantId, uid, "void_monthly_report", {
            reportId: normalizeText(data.reportId),
            // `writeAuditLog` revienta con un `undefined`, y aquí el motivo es
            // obligatorio río arriba — se manda normalizado igualmente.
            reason: (data.reason ?? "").trim(),
        });
    }
    return r;
});
// ── FLOW-008 entrega 2 · pagar y anular una cuota ────────────────────────────
//
// **Las tres van por callable y declarar el plan NO**, y la asimetría es
// deliberada (§11 de la ficha): declarar es captura de datos que las reglas
// protegen; pagar escribe en **dos sitios**, mueve dinero y sella `paidAmount` y
// el estado derivado del egreso — **un campo escribible desde el cliente no puede
// sostener un invariante**.
//
// **Las cuatro guardas, y ninguna sobra:**
//   · `assertActiveTenantAdmin`  — quién.
//   · `assertTenantOperable`     — `RN-10`: un conjunto suspendido o vencido no paga.
//   · `assertTenantContratado`   — Egresos es módulo de VISTA PREVIA durante la
//     prueba, y `previewModuleWritable` lo veta en las reglas. Una callable no
//     evalúa reglas, así que sin esto la puerta cerrada por regla quedaría
//     abierta por callable: el defecto de `CF8`, otra vez.
//   · `assertFeatureEnabled`     — la bandera se comprueba EN EL SERVIDOR, o es
//     solo un botón.
//
// **Anular NO comprueba la bandera**, por lo mismo que el paz y salvo y el
// informe mensual: apagarla no puede dejar cuotas vivas sin forma de retirarlas.
exports.payExpenseInstallment = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const d = request.data;
    if (!d?.tenantId || !d.expenseId || !d.paidAt || typeof d.installmentNumber !== "number") {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para pagar la cuota.");
    }
    const tenantId = normalizeText(d.tenantId);
    await assertActiveTenantAdmin(tenantId, uid);
    await (0, tenant_status_1.assertTenantOperable)(tenantId);
    await (0, tenant_status_1.assertTenantContratado)(tenantId);
    await (0, feature_flags_1.assertFeatureEnabled)("producto-egresos-en-cuotas", tenantId);
    const r = await (0, egresos_en_cuotas_1.pagarCuota)({
        tenantId,
        expenseId: normalizeText(d.expenseId),
        installmentNumber: d.installmentNumber,
        paidAt: normalizeText(d.paidAt),
        paymentMethod: normalizeText(d.paymentMethod) || undefined,
        bankAccountId: normalizeText(d.bankAccountId) || undefined,
    }, uid);
    if (!r.yaPagada) {
        await writeAuditLog(tenantId, uid, "pay_expense_installment", {
            expenseId: normalizeText(d.expenseId),
            installmentNumber: d.installmentNumber,
            ledgerEntryId: r.ledgerEntryId,
            paidAmount: r.paidAmount,
            expenseStatus: r.expenseStatus,
        });
    }
    return r;
});
exports.voidExpenseInstallment = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const d = request.data;
    if (!d?.tenantId || !d.expenseId || typeof d.installmentNumber !== "number") {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para anular la cuota.");
    }
    const tenantId = normalizeText(d.tenantId);
    // Sin `assertFeatureEnabled`: apagar la bandera no puede dejar cuotas vivas
    // sin forma de retirarlas.
    await assertActiveTenantAdmin(tenantId, uid);
    await (0, tenant_status_1.assertTenantOperable)(tenantId);
    const r = await (0, egresos_en_cuotas_1.anularCuota)({
        tenantId,
        expenseId: normalizeText(d.expenseId),
        installmentNumber: d.installmentNumber,
        reason: d.reason,
    }, uid);
    if (!r.yaAnulada) {
        await writeAuditLog(tenantId, uid, "void_expense_installment", {
            expenseId: normalizeText(d.expenseId),
            installmentNumber: d.installmentNumber,
            reason: (d.reason ?? "").trim(),
        });
    }
    return r;
});
exports.voidExpenseWithInstallments = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const d = request.data;
    if (!d?.tenantId || !d.expenseId) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para anular el egreso.");
    }
    const tenantId = normalizeText(d.tenantId);
    await assertActiveTenantAdmin(tenantId, uid);
    await (0, tenant_status_1.assertTenantOperable)(tenantId);
    const r = await (0, egresos_en_cuotas_1.anularEgresoConCuotas)({ tenantId, expenseId: normalizeText(d.expenseId), reason: d.reason }, uid);
    if (!r.yaAnulado) {
        await writeAuditLog(tenantId, uid, "void_expense_with_installments", {
            expenseId: normalizeText(d.expenseId),
            reason: (d.reason ?? "").trim(),
            cuotasAnuladas: r.cuotasAnuladas,
            cuotasConservadas: r.cuotasConservadas,
        });
    }
    return r;
});
/**
 * `PRD-V-FLOW-008` · **`R8` · declarar y editar el calendario de pagos.**
 *
 * **Esto era escritura directa hasta el 4 de septiembre de 2026, y se movió aquí
 * por una consecuencia de la entrega 2:** al pasar la deuda a derivarse de las
 * **cuotas vivas**, el array `installments` pasó a sostener la deuda del conjunto
 * — y *un campo escribible desde el cliente no puede sostener un invariante*.
 *
 * Las reglas **no podían cerrarlo: no iteran listas.** Ahora sí pueden hacer lo
 * que sí saben — **congelar `installments` frente al cliente**— porque el único
 * camino que lo escribe es éste.
 *
 * **La bandera SÍ se comprueba**: sin ella no hay planes que declarar.
 */
exports.saveExpensePlan = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const d = request.data;
    if (!d?.tenantId || !d.expenseId) {
        throw new https_1.HttpsError("invalid-argument", "Faltan el conjunto o el egreso.");
    }
    const tenantId = normalizeText(d.tenantId);
    await assertActiveTenantAdmin(tenantId, uid);
    await (0, tenant_status_1.assertTenantOperable)(tenantId);
    await (0, tenant_status_1.assertTenantContratado)(tenantId);
    await (0, feature_flags_1.assertFeatureEnabled)("producto-egresos-en-cuotas", tenantId);
    const r = await (0, egresos_en_cuotas_1.guardarPlan)({ tenantId, expenseId: normalizeText(d.expenseId), installments: d.installments }, uid);
    await writeAuditLog(tenantId, uid, "save_expense_plan", {
        expenseId: normalizeText(d.expenseId),
        cuotas: r.cuotas,
        paidAmount: r.paidAmount,
        expenseStatus: r.expenseStatus,
    });
    return r;
});
// ── FLOW-001 · prorrateo de un gasto entre las unidades ──────────────────────
//
// La lógica vive en `expense-distribution.ts`, y la ARITMÉTICA no vive ahí: la
// pone `repartirPorCoeficiente`, de `PLAT-001`. Van por callable y no por
// escritura directa por el motivo de §11.1: el reparto crea decenas de cargos
// que deben aparecer todos o ninguno, y **si el navegador calculara los
// importes, un cliente manipulado emitiría los que quisiera**.
//
// **Tres guardas, y ninguna sobra:**
//   · `assertActiveTenantAdmin` — quién.
//   · `assertTenantContratado`  — CF8/§7.3. NO basta `assertTenantOperable`:
//     esa admite `trial` y la regla `previewModuleWritable` lo veta. Una
//     callable no evalúa reglas, así que sin esto la puerta cerrada por regla
//     quedaría abierta por callable — el defecto de `CF8`, otra vez.
//   · `assertFeatureEnabled`    — la bandera se comprueba EN EL SERVIDOR. La
//     corrida por coeficiente no lo hace y por eso su bandera «no es el freno,
//     es solo el botón»; esta sí frena.
exports.distributeExpense = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.expenseId || !data.period || !data.operationKey) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para repartir el egreso.");
    }
    await assertActiveTenantAdmin(data.tenantId, uid);
    await (0, tenant_status_1.assertTenantOperable)(data.tenantId);
    await (0, tenant_status_1.assertTenantContratado)(data.tenantId);
    await (0, feature_flags_1.assertFeatureEnabled)("producto-prorrateo-de-gastos", data.tenantId);
    const resultado = await (0, expense_distribution_1.repartirEgreso)({
        tenantId: data.tenantId,
        expenseId: normalizeText(data.expenseId),
        period: normalizeText(data.period),
        concept: normalizeText(data.concept) || undefined,
        payerRelation: data.payerRelation,
        dueDate: normalizeText(data.dueDate) || undefined,
        dryRun: data.dryRun === true,
        confirmarRepetido: data.confirmarRepetido === true,
        operationKey: normalizeText(data.operationKey),
    }, uid);
    // Solo se audita lo que escribió de verdad: ni la vista previa ni el
    // reintento idempotente dejan rastro doble.
    if (!resultado.dryRun && resultado.created) {
        await writeAuditLog(data.tenantId, uid, "distribute_expense", {
            campaignId: resultado.campaignId,
            expenseId: data.expenseId,
            totalDistributed: resultado.total,
            unitCount: resultado.lines.length,
            repetido: resultado.yaRepartido.length > 0,
        });
    }
    return resultado;
});
exports.cancelDistribution = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const data = request.data;
    if (!data?.tenantId || !data.campaignId) {
        throw new https_1.HttpsError("invalid-argument", "Datos incompletos para anular la corrida.");
    }
    await assertActiveTenantAdmin(data.tenantId, uid);
    await (0, tenant_status_1.assertTenantOperable)(data.tenantId);
    await (0, tenant_status_1.assertTenantContratado)(data.tenantId);
    // La bandera NO se comprueba al anular, y es deliberado: apagarla no puede
    // dejar cargos vivos sin forma de deshacerlos. Se puede anular siempre.
    const resultado = await (0, expense_distribution_1.anularCorrida)({ tenantId: data.tenantId, campaignId: normalizeText(data.campaignId), reason: data.reason }, uid);
    if (!resultado.alreadyCancelled) {
        await writeAuditLog(data.tenantId, uid, "cancel_distribution", {
            campaignId: resultado.campaignId,
            cancelled: resultado.cancelled,
            reason: data.reason,
        });
    }
    return resultado;
});
// ── FLOW-002 · anticipos ─────────────────────────────────────────────────────
//
// La lógica vive en `advances.ts`. Las dos van por callable y no por escritura
// directa porque tocan tres colecciones a la vez dentro de una transacción, y
// porque las reglas de Firestore no dejan al cliente escribir ni una de ellas:
// es dinero.
exports.applyAdvance = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, advances_1.cruzarAnticipo)(request.data, uid, request.auth?.token?.role);
    // Solo se audita lo que de verdad ocurrió: un reintento idempotente no
    // genera una segunda entrada. Misma regla que `applyPayment`.
    if (resultado.applied) {
        await writeAuditLog(request.data?.tenantId ?? "", uid, "apply_advance", {
            advanceId: request.data?.advanceId,
            statementId: request.data?.statementId,
            // Lo APLICADO, no lo pedido: §5.3 lo limita al saldo del cargo, y la
            // auditoría tiene que decir lo que pasó, no lo que se intentó.
            appliedAmount: resultado.appliedAmount,
            applicationId: resultado.applicationId,
        });
    }
    return resultado;
});
exports.undoAdvanceApplication = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, advances_1.deshacerCruce)(request.data, uid, request.auth?.token?.role);
    if (resultado.reversed) {
        await writeAuditLog(request.data?.tenantId ?? "", uid, "undo_advance_application", {
            applicationId: request.data?.applicationId,
            reason: request.data?.reason,
            remaining: resultado.remaining,
        });
    }
    return resultado;
});
exports.cancelAdvance = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, advances_1.anularAnticipo)(request.data, uid, request.auth?.token?.role);
    // El motivo va al registro de auditoría a propósito: es la única forma de
    // saber después por qué el saldo a favor de un residente dejó de existir.
    if (resultado.cancelled) {
        await writeAuditLog(request.data?.tenantId ?? "", uid, "cancel_advance", {
            advanceId: request.data?.advanceId,
            reason: request.data?.reason,
        });
    }
    return resultado;
});
/**
 * **`FLOW-002` §11.3 — la vista previa del reparto (R7).**
 *
 * De solo lectura: no escribe nada y **no lleva auditoría**, porque no hay nada
 * que auditar. Tampoco va detrás de bandera: lo que la bandera gobierna es
 * aplicar el reparto, no proponerlo.
 *
 * Existe para que **el orden en que se imputa el dinero de alguien deje de ser
 * una decisión del navegador**. `aplicarPago` topa cada línea al saldo del cargo
 * mire lo que mire la pantalla, así que nunca fue un problema de confianza; era
 * que una regla de negocio vivía donde el servidor no puede garantizarla.
 */
exports.previewPaymentAllocation = (0, demo_read_only_1.onCallLectura)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    if (!request.auth?.uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    return (0, payments_1.vistaPreviaReparto)(request.data, request.auth.uid, request.auth?.token?.role);
});
// ── FIN-001 · aplicación de pagos ────────────────────────────────────────────
//
// La lógica vive en `payments.ts`; aquí solo se expone, se valida la sesión y se
// deja el rastro de auditoría. Es la ÚNICA vía por la que un pago toca la
// cartera y el libro: las dos rutas del cliente —cobro manual y aprobación del
// comprobante del residente— llaman aquí.
exports.applyPayment = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const role = request.auth?.token?.role;
    const resultado = await (0, payments_1.aplicarPago)(request.data, uid, role);
    // Solo se audita lo que de verdad ocurrió: un reintento idempotente no
    // genera una segunda entrada, que si no el registro contaría dos cobros.
    if (resultado.applied) {
        // Se audita **lo que el servidor hizo**, no lo que le pidieron. Con un
        // reparto, `request.data.statementId` es como mucho el cargo desde el que
        // se abrió el formulario: una entrada que dijera «statementId: X, amount:
        // 400» cuando 400 se repartieron entre X e Y **describe mal la operación**
        // justo en el caso que más falta hace poder reconstruir.
        //
        // `allocations` solo se escribe cuando hay más de una línea: con una, ya
        // lo dicen `statementId` y `amount`, y repetirlo sería ruido.
        const reparto = resultado.allocations ?? [];
        await writeAuditLog(request.data?.tenantId ?? "", uid, "apply_payment", {
            statementId: request.data?.statementId ?? reparto[0]?.statementId,
            amount: request.data?.amount,
            source: request.data?.source,
            ledgerEntryId: resultado.ledgerEntryId,
            ...(reparto.length > 1 ? { allocations: reparto } : {}),
            // R2/R3: si el pago dejó saldo a favor, la auditoría tiene que decirlo.
            // Sin esto, un anticipo aparece en `advances` sin nada que lo explique.
            advanceId: resultado.advanceId,
            advanceAmount: resultado.advanceAmount,
        });
    }
    return resultado;
});
/**
 * `FIN-001` — revierte un pago ya aplicado.
 *
 * Se audita **siempre que la reversión ocurra**, y se registra si el pago
 * original había emitido comprobante fiscal: quien lea la auditoría tiene que
 * poder saber que hay una nota de crédito pendiente sin ir a buscarlo.
 */
exports.revertPayment = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const role = request.auth?.token?.role;
    const resultado = await (0, payments_1.revertirPago)(request.data, uid, role);
    if (resultado.reversed) {
        await writeAuditLog(request.data?.tenantId ?? "", uid, "revert_payment", {
            operationKey: request.data?.operationKey,
            reason: request.data?.reason,
            reversalEntryId: resultado.reversalEntryId,
            // Qué recibo se anuló, en vez de si hacía falta una nota de crédito:
            // ahora la anulación ocurre, así que la auditoría registra un hecho y
            // no un recordatorio.
            voucherAnuladoId: resultado.voucherAnuladoId ?? null,
        });
    }
    return resultado;
});
// ── FEAT-005 · el padrón sin duplicados ──────────────────────────────────────
//
// La lógica vive en `padron.ts`; aquí solo se expone, se valida la sesión y se
// deja el rastro de auditoría. **Detectar NO pasa por aquí**: es lectura pura
// sobre datos que el cliente ya lee, y vive en `src/features/residents/`.
//
// **Van detrás de `producto-padron-sin-duplicados`… en el front, no aquí.** La
// bandera gobierna que la pantalla se vea; el servidor no la comprueba a
// propósito, porque una fusión mal hecha no se arregla apagando un interruptor
// y el guardián que importa —el barrido que aborta ante una referencia
// desconocida— tiene que valer siempre.
exports.mergePeople = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, padron_1.fusionarPersonas)(request.data, { uid, role: request.auth?.token?.role });
    await writeAuditLog(request.data?.tenantId ?? "", uid, "people.merge", {
        survivorId: request.data?.survivorId,
        mergedIds: request.data?.mergedIds,
        // El motivo entra en la auditoría: es lo que permite entender la decisión dentro de un año.
        motivo: request.data?.motivo ?? null,
        repuntadas: resultado.repuntadas,
        decisionId: resultado.decisionId,
    });
    return resultado;
});
exports.dismissDuplicatePeopleGroup = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, padron_1.descartarGrupoDeDuplicados)(request.data, { uid, role: request.auth?.token?.role });
    await writeAuditLog(request.data?.tenantId ?? "", uid, "people.dismiss_duplicates", {
        ids: request.data?.ids,
        motivo: request.data?.motivo ?? null,
    });
    return resultado;
});
// ── FLOW-004 · el expediente de conciliación ─────────────────────────────────
//
// La lógica vive en `conciliacion-casos.ts`; aquí solo se expone, se valida la
// sesión y se deja el rastro de auditoría. **Son la ÚNICA vía por la que se
// escribe el enlace entre una línea de banco y un asiento**: la regla le cierra
// ese camino al cliente (R8), porque una regla no puede comprobar aritmética
// contra otro documento y una callable sí.
//
// **No van detrás de la bandera**, y es deliberado: la bandera gobierna la
// bandeja: apagarla no puede devolver el producto al estado que permitía casar
// una salida de −300.000 contra una entrada de +40.000.
exports.reconcileCase = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, conciliacion_casos_1.aplicarCaso)(request.data, uid, request.auth?.token?.role);
    // Solo se audita lo que de verdad ocurrió: un reintento idempotente (R10) no
    // genera una segunda entrada.
    if (resultado.applied) {
        await writeAuditLog(request.data?.tenantId ?? "", uid, "reconcile_case", {
            bankStatementLineId: request.data?.bankStatementLineId,
            ledgerEntryId: request.data?.ledgerEntryId ?? null,
            // `PRD-V-FEAT-010` 2b: o un tramo de traspaso.
            treasuryTransferId: request.data?.treasuryTransferId ?? null,
            tramo: request.data?.tramo ?? null,
            version: resultado.version,
        });
    }
    return resultado;
});
exports.rejectReconciliationCase = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, conciliacion_casos_1.rechazarCaso)(request.data, uid, request.auth?.token?.role);
    await writeAuditLog(request.data?.tenantId ?? "", uid, "reject_case", {
        bankStatementLineId: request.data?.bankStatementLineId,
        // El motivo entra en la auditoría: es la mitad del valor de rechazar.
        motivoCodigo: request.data?.motivoCodigo ?? null,
        version: resultado.version,
    });
    return resultado;
});
exports.reopenReconciliationCase = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, conciliacion_casos_1.reabrirCaso)(request.data, uid, request.auth?.token?.role);
    await writeAuditLog(request.data?.tenantId ?? "", uid, "reopen_case", {
        bankStatementLineId: request.data?.bankStatementLineId,
        version: resultado.version,
    });
    return resultado;
});
// R7, el camino del cliente: soltar la conciliación ANTES de anular o borrar un
// asiento desde el navegador. Sin esto, el veto de R8 convertiría el ciclo
// automático de egresos en un error de permisos.
exports.releaseReconciliation = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, conciliacion_casos_1.liberarConciliacion)(request.data, uid, request.auth?.token?.role);
    if (resultado.released) {
        await writeAuditLog(request.data?.tenantId ?? "", uid, "reverse_case", {
            ledgerEntryId: request.data?.ledgerEntryId ?? null,
            // `PRD-V-FEAT-010` 2b: soltar los tramos de un traspaso antes de anularlo.
            treasuryTransferId: request.data?.treasuryTransferId ?? null,
        });
    }
    return resultado;
});
// `CA1` — el expediente nace con la línea. Lo llama el importador al terminar,
// porque el cliente ya no puede escribir casos (R8) y sin esto la métrica «100%
// de las líneas con expediente» dejaba de ser cierta en la siguiente carga.
exports.ensureReconciliationCases = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const resultado = await (0, conciliacion_casos_1.asegurarCasos)(request.data, uid, request.auth?.token?.role);
    // Solo se audita lo que de verdad ocurrió: reimportar sin líneas nuevas no
    // crea nada y no debe dejar entrada.
    if (resultado.created > 0) {
        await writeAuditLog(request.data?.tenantId ?? "", uid, "ensure_reconciliation_cases", {
            bankAccountId: request.data?.bankAccountId ?? null,
            created: resultado.created,
            truncated: resultado.truncated,
        });
    }
    return resultado;
});
exports.replyToSupportTicket = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public", secrets: [email_1.resendApiKey] }, async (request) => {
    const { uid, role } = supportAuth(request.auth);
    return (0, support_1.replySupportTicket)(request.data, uid, role);
});
exports.updateSupportTicketStatus = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public", secrets: [email_1.resendApiKey] }, async (request) => {
    const { uid, role } = supportAuth(request.auth);
    return (0, support_1.updateSupportTicket)(request.data, uid, role);
});
exports.reopenSupportTicketCallable = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public", secrets: [email_1.resendApiKey] }, async (request) => {
    const { uid, role } = supportAuth(request.auth);
    return (0, support_1.reopenSupportTicket)(request.data, uid, role);
});
exports.closeSupportTicketCallable = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const { uid, role } = supportAuth(request.auth);
    return (0, support_1.closeSupportTicket)(request.data, uid, role);
});
exports.addSupportNote = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const { uid, role } = supportAuth(request.auth);
    return (0, support_1.addSupportInternalNote)(request.data, uid, role);
});
// ─── Plataforma de IA ────────────────────────────────────────────────────────
// Punto de entrada único de las operaciones asistidas (Pasos 1.2 a 1.4 de
// docs/hoja-de-ruta-ia.md): autentica, resuelve el conjunto desde la sesión,
// comprueba rol y banderas, valida entrada y salida contra el catálogo, y deja
// rastro en `aiUsage`. El proveedor es simulado hasta que se cierren la región
// y el tope de gasto.
var gateway_1 = require("./ai/gateway");
Object.defineProperty(exports, "aiInvoke", { enumerable: true, get: function () { return gateway_1.aiInvoke; } });
var feedback_gateway_1 = require("./ai/feedback-gateway");
Object.defineProperty(exports, "registrarFeedbackIa", { enumerable: true, get: function () { return feedback_gateway_1.registrarFeedbackIa; } });
// Asistencia de PQRS (Fase 3 de PRD-VAI-FEAT-002). Puerta propia y no `aiInvoke`
// porque su entrada la puebla el SERVIDOR: el cliente manda un `ticketId` y el
// servidor lee el ticket y resuelve la variante. Si la mandara el navegador,
// `variante` —lo que decide la puerta dura de nulls en `buzon_simple`— la
// estaría afirmando el cliente.
/**
 * **`PLAT-002` — re-emitir el claim al cambiar de conjunto.**
 *
 * **Existe porque el intento elegante NO funcionó, y eso hay que saberlo antes
 * de borrarla.** El diseño de la ficha decía que el claim «se conserva y deja de
 * ser autoridad» (§7.4), y que la autoridad sería siempre la membresía. Eso vale
 * para Firestore y para las callables, que ya resuelven así. **No vale para
 * Storage**: sus reglas no pueden leer la membresía —se probó con
 * `firestore.exists`, pasó 59 pruebas de emulador falsadas en dos direcciones, y
 * **rompió todas las subidas en el servicio real**—. El emulador no es el
 * servicio.
 *
 * Así que el claim tiene que **seguir** al conjunto activo. Esto lo re-emite,
 * **y solo después de comprobar la membresía**: pedir un conjunto ajeno no
 * emite nada. El claim sigue sin ser la autoridad —quien decide es la
 * membresía, aquí mismo— pero pasa a ser un espejo fiel de ella.
 *
 * **Su precio, dicho para que no sorprenda: dos pestañas en conjuntos distintos
 * se pisan**, porque el claim es uno por usuario. La última que cambie gana, y
 * la otra empezará a recibir denegaciones de Storage. Es el coste de que
 * `storage.rules` no pueda mirar la membresía.
 */
exports.switchActiveTenant = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Debes iniciar sesión.");
    const tenantId = normalizeText(request.data?.tenantId);
    if (!tenantId)
        throw new https_1.HttpsError("invalid-argument", "Falta el conjunto.");
    // La membresía manda, y va ANTES de tocar el token: emitir primero y
    // comprobar después sería regalar el claim durante el tiempo que tarde la
    // comprobación.
    if (!(await (0, tenant_membership_1.esMiembroDelConjunto)(tenantId, uid))) {
        throw new https_1.HttpsError("permission-denied", "No perteneces a ese conjunto.");
    }
    // El rol se conserva tal cual: esto cambia de conjunto, no de permisos.
    // Leerlo del token y no de la membresía es deliberado — el rol efectivo por
    // conjunto ya lo resuelven las reglas y las callables leyendo el documento.
    const rolActual = normalizeText(request.auth?.token?.role) || undefined;
    await (0, auth_1.getAuth)().setCustomUserClaims(uid, {
        ...(rolActual ? { role: rolActual } : {}),
        tenantId,
    });
    await writeAuditLog(tenantId, uid, "switch_active_tenant", {
        // R8 pide dejar rastro del cambio: quién, a dónde y desde dónde.
        desde: normalizeText(request.auth?.token?.tenantId) || null,
    });
    return { ok: true, tenantId };
});
/**
 * **`PLAT-002` §7.1 — la empresa administradora.** Las dos van por callable y
 * solo superadmin: es el alta comercial (G5). La lógica vive en
 * `management-companies.ts`; aquí se expone, se valida la sesión y se deja el
 * rastro de auditoría.
 */
exports.saveManagementCompany = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    assertSuperadmin(request.auth);
    const uid = request.auth.uid;
    const resultado = await (0, management_companies_1.guardarAdministradora)(request.data, uid);
    await writeAuditLog("", uid, "save_management_company", {
        managementCompanyId: resultado.id,
        // Cuántos conjuntos se renombraron de rebote. Sin esto, un renombrado que
        // toque quince conjuntos no deja rastro de haberlo hecho.
        conjuntosRenombrados: resultado.conjuntosRenombrados,
    });
    return resultado;
});
exports.setTenantManagementCompany = (0, demo_read_only_1.onCall)({ cors: http_config_1.callableCorsOrigins, invoker: "public" }, async (request) => {
    assertSuperadmin(request.auth);
    const uid = request.auth.uid;
    const resultado = await (0, management_companies_1.asociarConjunto)(request.data);
    // Solo se audita si de verdad cambió: pedir lo que ya está no es un hecho.
    if (resultado.cambiado) {
        await writeAuditLog(request.data?.tenantId ?? "", uid, "set_tenant_management_company", {
            managementCompanyId: request.data?.managementCompanyId ?? null,
        });
    }
    return resultado;
});
var pqrs_gateway_1 = require("./ai/pqrs-gateway");
Object.defineProperty(exports, "asistirTicketPqrs", { enumerable: true, get: function () { return pqrs_gateway_1.asistirTicketPqrs; } });
var gateway_2 = require("./import/gateway");
Object.defineProperty(exports, "registrarImportacion", { enumerable: true, get: function () { return gateway_2.registrarImportacion; } });
/**
 * Modo sombra de PQRS — Fase 4 de `PRD-VAI-FEAT-002`.
 *
 * **Dos triggers propios y no un añadido a `onTicketCreated`/`onTicketUpdated`.**
 * Aquellos mandan las notificaciones y el correo al residente, y son lo que no
 * puede fallar: una llamada al modelo tarda hasta 20 segundos y puede caerse, y
 * la notificación de un PQRS no puede depender de que conteste Vertex. Aparte
 * hay otras dos ganancias: se despliegan solas —como se desplegó
 * `asistirTicketPqrs` el 17 de agosto, para no arrastrar funciones con
 * secretos— y se apagan solas.
 *
 * Sin reintentos (el default de v2), y a propósito: un reintento automático es
 * otra llamada al modelo, es decir dinero, por algo que nadie está esperando en
 * pantalla. La entrega doble la para la reserva de `clasificarTicketEnSombra`.
 *
 * **Solo al crear, no al editar.** Las reglas dejan al residente actualizar su
 * ticket, así que el mensaje puede cambiar después; reclasificar cada edición
 * multiplicaría el gasto y mediría otra cosa. Lo que la sombra guarda es la
 * clasificación del ticket TAL COMO LLEGÓ, que es lo mismo que el administrador
 * tuvo delante. Es un límite conocido, no un olvido.
 */
exports.sombraPqrsAlCrearTicket = (0, firestore_2.onDocumentCreated)("tickets/{ticketId}", async (event) => {
    const data = event.data?.data();
    if (!data)
        return;
    try {
        await (0, sombra_pqrs_1.clasificarTicketEnSombra)(event.params.ticketId, data);
    }
    catch (error) {
        // Nunca propaga: el ticket del residente ya está escrito y notificado, y un
        // fallo de la sombra no puede convertirse en un reintento de la plataforma.
        logger.error("sombra-pqrs: fallo al clasificar", {
            ticketId: event.params.ticketId,
            detail: error instanceof Error ? error.message : String(error),
        });
    }
});
/**
 * La otra mitad del par: qué decidió el administrador.
 *
 * Sin esto la sombra guardaría sugerencias contra un hueco y las dos puertas de
 * G7 seguirían sin poder medirse — es la misma razón por la que en F3 hubo que
 * construir el editor de clasificación antes que nada.
 */
exports.sombraPqrsAlActualizarTicket = (0, firestore_2.onDocumentUpdated)("tickets/{ticketId}", async (event) => {
    const antes = event.data?.before.data();
    const despues = event.data?.after.data();
    if (!antes || !despues)
        return;
    try {
        await (0, sombra_pqrs_1.registrarDecisionEnSombra)(event.params.ticketId, antes, despues);
    }
    catch (error) {
        logger.error("sombra-pqrs: fallo al registrar la decisión", {
            ticketId: event.params.ticketId,
            detail: error instanceof Error ? error.message : String(error),
        });
    }
});
/**
 * Resumen de consumo de IA (Paso 1.5). Contesta la pregunta del criterio:
 * cuánto gastó cada conjunto en el período, cuántas llamadas y cuántas
 * fallaron. Solo superadmin: son datos de todos los conjuntos a la vez.
 */
exports.getAiUsage = (0, demo_read_only_1.onCallLectura)({ cors: http_config_1.callableCorsOrigins }, async (request) => {
    assertSuperadmin(request.auth);
    const desde = request.data?.from ? new Date(request.data.from) : (0, usage_report_1.inicioDelMes)();
    const hasta = request.data?.to ? new Date(request.data.to) : new Date();
    if (Number.isNaN(desde.getTime()) || Number.isNaN(hasta.getTime())) {
        throw new https_1.HttpsError("invalid-argument", "Las fechas del período no son válidas.");
    }
    if (desde >= hasta) {
        throw new https_1.HttpsError("invalid-argument", "La fecha inicial debe ser anterior a la final.");
    }
    return {
        from: desde.toISOString(),
        to: hasta.toISOString(),
        ...(await (0, usage_report_1.getAiUsageSummary)(desde, hasta)),
    };
});
