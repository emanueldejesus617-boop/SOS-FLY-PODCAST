import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { emailToSlug } from '../context/AuthContext';
import type {
  AuditLogEntry,
  ContactLog,
  ContactMethod,
  HelpCategory,
  HelpRequest,
  InternalNote,
  PlatformSettings,
  RequestAttachment,
  RequestStatus,
  StaffUser,
  StaffWhitelistEntry,
  StatusHistoryEntry,
  UrgencyLevel,
  UserRole,
} from '../types/sosfly';

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function generateId(prefix = ''): string {
  const rand = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  return prefix ? `${prefix}_${rand}` : rand;
}

export function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `SOS-${year}-${suffix}`;
}

export interface SubmitRequestPayload {
  fullName: string;
  age: number;
  phone: string;
  whatsapp?: string;
  province: string;
  municipality: string;
  neighborhood: string;
  locality?: string;
  category: HelpCategory;
  title: string;
  description: string;
  requestedHelp: string;
  affectedPeople: number;
  urgency: UrgencyLevel;
  estimatedValue?: string;
  additionalInformation?: string;
  alternativeContact?: string;
  contactConsent: boolean;
  privacyConsent: boolean;
  publicityConsent: boolean;
  guardianConsent: boolean;
  guardianName?: string;
}

export interface UploadedFileMeta {
  fileName: string;
  fileType: string;
  fileSize: number;
  storagePath: string;
}

export async function submitHelpRequest(
  payload: SubmitRequestPayload,
  uploadedFiles: UploadedFileMeta[],
): Promise<{ requestId: string; referenceCode: string }> {
  const requestId = generateId('req');
  const referenceCode = generateReferenceCode();
  const requestRef = doc(db, 'requests', requestId);

  const docData: Record<string, unknown> = {
    referenceCode,
    fullName: payload.fullName.trim().slice(0, 160),
    age: Math.trunc(payload.age),
    phone: payload.phone.trim().slice(0, 30),
    province: payload.province.trim().slice(0, 80),
    municipality: payload.municipality.trim().slice(0, 100),
    neighborhood: payload.neighborhood.trim().slice(0, 100),
    category: payload.category,
    title: payload.title.trim().slice(0, 160),
    description: payload.description.trim().slice(0, 4000),
    requestedHelp: payload.requestedHelp.trim().slice(0, 1000),
    affectedPeople: Math.max(1, Math.min(500, Math.trunc(payload.affectedPeople))),
    urgency: payload.urgency,
    status: 'Novo' as RequestStatus,
    contactConsent: true,
    privacyConsent: true,
    publicityConsent: Boolean(payload.publicityConsent),
    guardianConsent: Boolean(payload.guardianConsent),
    assignedTo: '',
    assignedToName: '',
    attachmentCount: uploadedFiles.length,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (payload.whatsapp?.trim()) docData.whatsapp = payload.whatsapp.trim().slice(0, 30);
  if (payload.locality?.trim()) docData.locality = payload.locality.trim().slice(0, 200);
  if (payload.estimatedValue?.trim()) docData.estimatedValue = payload.estimatedValue.trim().slice(0, 100);
  if (payload.additionalInformation?.trim()) {
    docData.additionalInformation = payload.additionalInformation.trim().slice(0, 2000);
  }
  if (payload.alternativeContact?.trim()) {
    docData.alternativeContact = payload.alternativeContact.trim().slice(0, 160);
  }
  if (payload.guardianName?.trim()) {
    docData.guardianName = payload.guardianName.trim().slice(0, 160);
  }

  try {
    const batch = writeBatch(db);
    batch.set(requestRef, docData);

    for (const file of uploadedFiles.slice(0, 5)) {
      const attId = generateId('att');
      const attRef = doc(db, 'requests', requestId, 'attachments', attId);
      batch.set(attRef, {
        requestId,
        fileName: file.fileName.slice(0, 200),
        fileType: file.fileType,
        fileSize: file.fileSize,
        storagePath: file.storagePath,
        uploadedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return { requestId, referenceCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `requests/${requestId}`);
  }
}

function mapHelpRequest(id: string, data: Record<string, unknown>): HelpRequest {
  return {
    id,
    referenceCode: String(data.referenceCode || ''),
    fullName: String(data.fullName || ''),
    age: Number(data.age || 0),
    phone: String(data.phone || ''),
    whatsapp: typeof data.whatsapp === 'string' ? data.whatsapp : undefined,
    province: String(data.province || ''),
    municipality: String(data.municipality || ''),
    neighborhood: String(data.neighborhood || ''),
    locality: typeof data.locality === 'string' ? data.locality : undefined,
    category: data.category as HelpCategory,
    title: String(data.title || ''),
    description: String(data.description || ''),
    requestedHelp: String(data.requestedHelp || ''),
    affectedPeople: Number(data.affectedPeople || 1),
    urgency: data.urgency as UrgencyLevel,
    estimatedValue: typeof data.estimatedValue === 'string' ? data.estimatedValue : undefined,
    additionalInformation:
      typeof data.additionalInformation === 'string' ? data.additionalInformation : undefined,
    alternativeContact:
      typeof data.alternativeContact === 'string' ? data.alternativeContact : undefined,
    status: data.status as RequestStatus,
    contactConsent: Boolean(data.contactConsent),
    privacyConsent: Boolean(data.privacyConsent),
    publicityConsent: Boolean(data.publicityConsent),
    guardianConsent: Boolean(data.guardianConsent),
    guardianName: typeof data.guardianName === 'string' ? data.guardianName : undefined,
    assignedTo: typeof data.assignedTo === 'string' ? data.assignedTo : undefined,
    assignedToName: typeof data.assignedToName === 'string' ? data.assignedToName : undefined,
    attachmentCount: Number(data.attachmentCount || 0),
    createdAt: tsToIso(data.createdAt),
    updatedAt: tsToIso(data.updatedAt),
  };
}

export async function listRequests(maxRows = 250): Promise<HelpRequest[]> {
  try {
    const q = query(collection(db, 'requests'), orderBy('createdAt', 'desc'), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapHelpRequest(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'requests');
  }
}

export interface RequestDetailBundle {
  request: HelpRequest;
  attachments: RequestAttachment[];
  notes: InternalNote[];
  contacts: ContactLog[];
  history: StatusHistoryEntry[];
}

export async function getRequestDetail(requestId: string): Promise<RequestDetailBundle | null> {
  try {
    const reqSnap = await getDoc(doc(db, 'requests', requestId));
    if (!reqSnap.exists()) return null;

    const [attSnap, notesSnap, contactsSnap, historySnap] = await Promise.all([
      getDocs(query(collection(db, 'requests', requestId, 'attachments'), limit(10))),
      getDocs(
        query(
          collection(db, 'requests', requestId, 'internal_notes'),
          orderBy('createdAt', 'desc'),
          limit(100),
        ),
      ),
      getDocs(
        query(
          collection(db, 'requests', requestId, 'contact_logs'),
          orderBy('createdAt', 'desc'),
          limit(100),
        ),
      ),
      getDocs(
        query(
          collection(db, 'requests', requestId, 'status_history'),
          orderBy('changedAt', 'desc'),
          limit(100),
        ),
      ),
    ]);

    return {
      request: mapHelpRequest(reqSnap.id, reqSnap.data()),
      attachments: attSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: d.id,
          requestId: String(x.requestId || requestId),
          fileName: String(x.fileName || ''),
          fileType: String(x.fileType || ''),
          fileSize: Number(x.fileSize || 0),
          storagePath: String(x.storagePath || ''),
          uploadedAt: tsToIso(x.uploadedAt),
        };
      }),
      notes: notesSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: d.id,
          requestId: String(x.requestId || requestId),
          userId: String(x.userId || ''),
          userName: String(x.userName || ''),
          note: String(x.note || ''),
          createdAt: tsToIso(x.createdAt),
        };
      }),
      contacts: contactsSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: d.id,
          requestId: String(x.requestId || requestId),
          userId: String(x.userId || ''),
          userName: String(x.userName || ''),
          contactMethod: x.contactMethod as ContactMethod,
          contactDate: String(x.contactDate || ''),
          description: String(x.description || ''),
          result: String(x.result || ''),
          createdAt: tsToIso(x.createdAt),
        };
      }),
      history: historySnap.docs.map((d) => {
        const x = d.data();
        return {
          id: d.id,
          requestId: String(x.requestId || requestId),
          userId: String(x.userId || ''),
          userName: String(x.userName || ''),
          previousStatus: x.previousStatus as RequestStatus,
          newStatus: x.newStatus as RequestStatus,
          reason: typeof x.reason === 'string' ? x.reason : undefined,
          changedAt: tsToIso(x.changedAt),
        };
      }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `requests/${requestId}`);
  }
}

export async function updateRequestStatus(
  requestId: string,
  previousStatus: RequestStatus,
  newStatus: RequestStatus,
  actor: StaffUser,
  reason?: string,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const reqRef = doc(db, 'requests', requestId);
    batch.update(reqRef, {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });

    const histRef = doc(db, 'requests', requestId, 'status_history', generateId('hist'));
    const histData: Record<string, unknown> = {
      requestId,
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      previousStatus,
      newStatus,
      changedAt: serverTimestamp(),
    };
    if (reason?.trim()) {
      histData.reason = reason.trim().slice(0, 500);
    }
    batch.set(histRef, histData);

    const auditRef = doc(db, 'audit_logs', generateId('aud'));
    batch.set(auditRef, {
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      action: 'Alteração de estado',
      entityType: 'request',
      entityId: requestId,
      details: `${previousStatus} → ${newStatus}`,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `requests/${requestId}`);
  }
}

export async function assignRequest(
  requestId: string,
  assigneeUid: string,
  assigneeName: string,
  actor: StaffUser,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'requests', requestId), {
      assignedTo: assigneeUid,
      assignedToName: assigneeName.slice(0, 120),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'audit_logs', generateId('aud')), {
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      action: 'Atribuição de responsável',
      entityType: 'request',
      entityId: requestId,
      details: assigneeName ? `Atribuído a ${assigneeName}` : 'Atribuição removida',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `requests/${requestId}`);
  }
}

export async function updateRequestUrgency(
  requestId: string,
  urgency: UrgencyLevel,
  actor: StaffUser,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'requests', requestId), {
      urgency,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'audit_logs', generateId('aud')), {
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      action: 'Actualização de urgência',
      entityType: 'request',
      entityId: requestId,
      details: `Urgência definida como ${urgency}`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `requests/${requestId}`);
  }
}

export async function addInternalNote(
  requestId: string,
  note: string,
  actor: StaffUser,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const noteId = generateId('note');
    batch.set(doc(db, 'requests', requestId, 'internal_notes', noteId), {
      requestId,
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      note: note.trim().slice(0, 3000),
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'audit_logs', generateId('aud')), {
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      action: 'Observação interna registada',
      entityType: 'request',
      entityId: requestId,
      details: 'Nova nota interna confidencial adicionada',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `requests/${requestId}/internal_notes`);
  }
}

export async function addContactLog(
  requestId: string,
  data: {
    contactMethod: ContactMethod;
    contactDate: string;
    description: string;
    result: string;
  },
  actor: StaffUser,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const logId = generateId('clog');
    batch.set(doc(db, 'requests', requestId, 'contact_logs', logId), {
      requestId,
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      contactMethod: data.contactMethod,
      contactDate: data.contactDate.slice(0, 40),
      description: data.description.trim().slice(0, 2000),
      result: data.result.trim().slice(0, 200),
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'audit_logs', generateId('aud')), {
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      action: 'Contacto registado',
      entityType: 'request',
      entityId: requestId,
      details: `${data.contactMethod} — ${data.result.slice(0, 80)}`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `requests/${requestId}/contact_logs`);
  }
}

export async function listStaffUsers(): Promise<StaffUser[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        uid: d.id,
        name: String(x.name || ''),
        email: String(x.email || ''),
        role: (x.role as UserRole) || 'viewer',
        active: Boolean(x.active),
        createdAt: tsToIso(x.createdAt),
        updatedAt: tsToIso(x.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function listWhitelist(): Promise<StaffWhitelistEntry[]> {
  try {
    const snap = await getDocs(query(collection(db, 'staff_whitelist'), limit(100)));
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        email: String(x.email || ''),
        name: String(x.name || ''),
        role: (x.role as UserRole) || 'viewer',
        active: Boolean(x.active),
        createdBy: String(x.createdBy || ''),
        createdAt: tsToIso(x.createdAt),
        updatedAt: tsToIso(x.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'staff_whitelist');
  }
}

export async function inviteStaffMember(
  email: string,
  name: string,
  role: UserRole,
  actor: StaffUser,
): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const slug = emailToSlug(normalized);
  try {
    await setDoc(doc(db, 'staff_whitelist', slug), {
      email: normalized,
      name: name.trim().slice(0, 120),
      role,
      active: true,
      createdBy: actor.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'audit_logs', generateId('aud')), {
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      action: 'Autorização de utilizador',
      entityType: 'staff_whitelist',
      entityId: slug,
      details: `${normalized} (${role})`,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `staff_whitelist/${slug}`);
  }
}

export async function updateStaffMember(
  uid: string,
  updates: { name?: string; role?: UserRole; active?: boolean },
  actor: StaffUser,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'audit_logs', generateId('aud')), {
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      action: 'Actualização de utilizador',
      entityType: 'user',
      entityId: uid,
      details: JSON.stringify(updates).slice(0, 200),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function revokeWhitelistEntry(slug: string, actor: StaffUser): Promise<void> {
  try {
    await deleteDoc(doc(db, 'staff_whitelist', slug));
    await setDoc(doc(db, 'audit_logs', generateId('aud')), {
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      action: 'Remoção de convite',
      entityType: 'staff_whitelist',
      entityId: slug,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `staff_whitelist/${slug}`);
  }
}

export async function listAuditLogs(maxRows = 80): Promise<AuditLogEntry[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(maxRows)),
    );
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        userId: String(x.userId || ''),
        userName: String(x.userName || ''),
        action: String(x.action || ''),
        entityType: String(x.entityType || ''),
        entityId: String(x.entityId || ''),
        details: typeof x.details === 'string' ? x.details : undefined,
        createdAt: tsToIso(x.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'audit_logs');
  }
}

export async function savePlatformSettings(
  settings: Omit<PlatformSettings, 'updatedBy' | 'updatedAt'>,
  actor: StaffUser,
): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'public_config'), {
      brandName: settings.brandName.trim().slice(0, 60),
      accentColor: settings.accentColor,
      surfaceTone: settings.surfaceTone,
      officialEmail: settings.officialEmail?.trim().slice(0, 180) || '',
      officialPhone: settings.officialPhone?.trim().slice(0, 40) || '',
      instagramHandle: settings.instagramHandle?.trim().slice(0, 80) || '',
      acceptingRequests: Boolean(settings.acceptingRequests),
      retentionDays: Math.max(30, Math.min(3650, Math.trunc(settings.retentionDays))),
      updatedBy: actor.uid,
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'audit_logs', generateId('aud')), {
      userId: actor.uid,
      userName: actor.name.slice(0, 120),
      action: 'Configurações actualizadas',
      entityType: 'settings',
      entityId: 'public_config',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/public_config');
  }
}
