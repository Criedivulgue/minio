"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  signOut,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  Unsubscribe,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import {
  Apartment,
  BudgetProposal,
  CondoAgreement,
  CondoDocument,
  CondoEvent,
  CondoOccurrence,
  Condominium,
  PaymentRecord,
  PlatformConfig,
  PlatformInvoice,
  SindicoNote,
  UserProfile,
} from "@/types/minio";

export const SUPER_ADMIN_EMAIL = "criedivulguee@gmail.com";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/**
 * Cria uma conta no Firebase Auth usando uma instância secundária
 * para não deslogar o Super Admin ou Síndico atual.
 */
export async function provisionAuthUser(
  email: string,
  password: string
): Promise<string | null> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password || password.length < 6) return null;

  const secondaryApp =
    getApps().find((a) => a.name === "secondary-provision") ||
    initializeApp(firebaseConfig, "secondary-provision");
  const secondaryAuth = getAuth(secondaryApp);

  try {
    const cred = await createUserWithEmailAndPassword(
      secondaryAuth,
      cleanEmail,
      password
    );
    await signOut(secondaryAuth);
    return cred.user.uid;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "auth/email-already-in-use") {
      return null;
    }
    throw err;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const key = profile.email.trim().toLowerCase();
  await setDoc(doc(db, "users", key), {
    ...profile,
    email: key,
  });
}

export async function updateUserProfile(
  email: string,
  patch: Partial<UserProfile>
): Promise<void> {
  const key = email.trim().toLowerCase();
  await setDoc(doc(db, "users", key), patch, { merge: true });
}

export async function resolveUserProfile(
  uid: string,
  email: string
): Promise<UserProfile | null> {
  const cleanEmail = email.trim().toLowerCase();

  if (cleanEmail === SUPER_ADMIN_EMAIL) {
    return {
      uid,
      name: "Super Admin CMINIO",
      email: cleanEmail,
      role: "super_admin",
    };
  }

  const userSnap = await getDoc(doc(db, "users", cleanEmail));
  if (userSnap.exists()) {
    return { ...(userSnap.data() as UserProfile), uid };
  }

  // Fallback: verifica se é síndico de algum condomínio
  const condoQ = query(
    collection(db, "condominiums"),
    where("sindicoEmail", "==", cleanEmail)
  );
  const condoSnaps = await getDocs(condoQ);
  if (!condoSnaps.empty) {
    const condo = condoSnaps.docs[0].data() as Condominium;
    return {
      uid,
      name: condo.sindicoName,
      email: cleanEmail,
      role: "sindico",
      condoId: condoSnaps.docs[0].id,
      condoNumber: condo.number,
    };
  }

  // Fallback: verifica se está cadastrado em algum apartamento
  const aptQ = query(
    collection(db, "apartments"),
    where("residentEmail", "==", cleanEmail)
  );
  const aptSnaps = await getDocs(aptQ);
  if (!aptSnaps.empty) {
    const apt = aptSnaps.docs[0].data() as Apartment;
    const condoSnap = await getDoc(doc(db, "condominiums", apt.condoId));
    const condoData = condoSnap.exists()
      ? (condoSnap.data() as Condominium)
      : undefined;
    return {
      uid,
      name: apt.residentName,
      email: cleanEmail,
      role: "residente",
      condoId: apt.condoId,
      condoNumber: condoData?.number,
      apartmentNumber: apt.number,
      residentType: apt.residentType || "proprietario",
    };
  }

  return null;
}

export function subscribeCollection<T>(
  collectionName: string,
  onData: (items: T[]) => void,
  condoId?: string
): Unsubscribe {
  const colRef = collection(db, collectionName);
  const q = condoId ? query(colRef, where("condoId", "==", condoId)) : colRef;
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as object) })) as T[];
    onData(list);
  });
}

export async function createCondominiumInDb(condo: Condominium): Promise<void> {
  await setDoc(doc(db, "condominiums", condo.id), condo);
}

export async function updateCondominiumInDb(
  condoId: string,
  patch: Partial<Condominium>
): Promise<void> {
  await updateDoc(doc(db, "condominiums", condoId), patch);
}

export async function deleteCondominiumCascadeInDb(
  condoId: string
): Promise<void> {
  const relatedCollections = [
    "apartments",
    "payments",
    "budgets",
    "events",
    "documents",
    "notes",
    "occurrences",
    "agreements",
    "platform_invoices",
    "users",
  ];

  for (const colName of relatedCollections) {
    const q = query(collection(db, colName), where("condoId", "==", condoId));
    const snaps = await getDocs(q);
    await Promise.all(snaps.docs.map((d) => deleteDoc(d.ref)));
  }

  await deleteDoc(doc(db, "condominiums", condoId));
}

export async function createApartmentInDb(apt: Apartment): Promise<void> {
  await setDoc(doc(db, "apartments", apt.id), apt);
}

export async function updateApartmentInDb(
  aptId: string,
  patch: Partial<Apartment>
): Promise<void> {
  await updateDoc(doc(db, "apartments", aptId), patch);
}

export async function fetchCondoApartmentsForFirstAccess(
  condoId: string
): Promise<Apartment[]> {
  const q = query(
    collection(db, "apartments"),
    where("condoId", "==", condoId)
  );
  const snaps = await getDocs(q);
  return snaps.docs
    .map((d) => ({ id: d.id, ...(d.data() as object) }) as Apartment)
    .filter((a) => !a.hidden)
    .sort((a, b) =>
      a.number.localeCompare(b.number, undefined, { numeric: true })
    );
}

export async function createPaymentInDb(payment: PaymentRecord): Promise<void> {
  await setDoc(doc(db, "payments", payment.id), payment);
}

export async function updatePaymentInDb(
  paymentId: string,
  patch: Partial<PaymentRecord>
): Promise<void> {
  await updateDoc(doc(db, "payments", paymentId), patch);
}

export async function createBudgetInDb(budget: BudgetProposal): Promise<void> {
  await setDoc(doc(db, "budgets", budget.id), budget);
}

export async function updateBudgetInDb(
  budgetId: string,
  patch: Partial<BudgetProposal>
): Promise<void> {
  await updateDoc(doc(db, "budgets", budgetId), patch);
}

export async function createEventInDb(event: CondoEvent): Promise<void> {
  await setDoc(doc(db, "events", event.id), event);
}

export async function updateEventInDb(
  eventId: string,
  patch: Partial<CondoEvent>
): Promise<void> {
  await updateDoc(doc(db, "events", eventId), patch);
}

export async function createDocumentInDb(document: CondoDocument): Promise<void> {
  await setDoc(doc(db, "documents", document.id), document);
}

export async function updateDocumentInDb(
  docId: string,
  patch: Partial<CondoDocument>
): Promise<void> {
  await updateDoc(doc(db, "documents", docId), patch);
}

export async function createNoteInDb(note: SindicoNote): Promise<void> {
  await setDoc(doc(db, "notes", note.id), note);
}

export async function updateNoteInDb(
  noteId: string,
  patch: Partial<SindicoNote>
): Promise<void> {
  await updateDoc(doc(db, "notes", noteId), patch);
}

export async function createOccurrenceInDb(
  occ: CondoOccurrence
): Promise<void> {
  await setDoc(doc(db, "occurrences", occ.id), occ);
}

export async function updateOccurrenceInDb(
  occId: string,
  patch: Partial<CondoOccurrence>
): Promise<void> {
  await updateDoc(doc(db, "occurrences", occId), patch);
}

export async function createAgreementInDb(
  agreement: CondoAgreement
): Promise<void> {
  await setDoc(doc(db, "agreements", agreement.id), agreement);
}

export async function updateAgreementInDb(
  agreementId: string,
  patch: Partial<CondoAgreement>
): Promise<void> {
  await updateDoc(doc(db, "agreements", agreementId), patch);
}

export async function uploadCondoFile(
  path: string,
  file: File
): Promise<string> {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function recordAiQuestionInDb(
  uid: string,
  date: string,
  nextCount: number
): Promise<void> {
  await setDoc(
    doc(db, "ai_usage", `${uid}_${date}`),
    { uid, date, count: nextCount },
    { merge: true }
  );
  await setDoc(
    doc(db, "ai_stats", "global"),
    { lastUpdatedAt: new Date().toISOString() },
    { merge: true }
  );
}

export async function savePlatformConfig(
  patch: Partial<PlatformConfig>
): Promise<void> {
  await setDoc(doc(db, "platform_config", "global"), patch, { merge: true });
}

export function subscribePlatformConfig(
  onData: (cfg: PlatformConfig) => void
): Unsubscribe {
  return onSnapshot(doc(db, "platform_config", "global"), (snap) => {
    const data = snap.data() as Partial<PlatformConfig> | undefined;
    onData({
      superAdminPixKey: data?.superAdminPixKey || "",
      monthlyPlanPrice: data?.monthlyPlanPrice ?? 80,
      annualPlanPrice: data?.annualPlanPrice ?? 800,
      defaultDueDay: data?.defaultDueDay ?? 10,
      supportWhatsapp: data?.supportWhatsapp || "",
    });
  });
}

export async function createPlatformInvoiceInDb(
  invoice: PlatformInvoice
): Promise<void> {
  await setDoc(doc(db, "platform_invoices", invoice.id), invoice);
}

export async function updatePlatformInvoiceInDb(
  invoiceId: string,
  patch: Partial<PlatformInvoice>
): Promise<void> {
  await updateDoc(doc(db, "platform_invoices", invoiceId), patch);
}

export interface AiUsageDoc {
  id: string;
  uid: string;
  date: string;
  count: number;
}

export function subscribeAiUsage(
  onData: (
    dailyByUid: Record<string, { date: string; count: number }>,
    totalAllTime: number
  ) => void
): Unsubscribe {
  const today = new Date().toISOString().slice(0, 10);
  return onSnapshot(collection(db, "ai_usage"), (snap) => {
    let total = 0;
    const dailyByUid: Record<string, { date: string; count: number }> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as { uid?: string; date?: string; count?: number };
      const count = data.count || 0;
      total += count;
      if (data.uid && data.date === today) {
        dailyByUid[data.uid] = { date: data.date, count };
      }
    });
    onData(dailyByUid, total);
  });
}

