"use client";

import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { AiAssistantFab } from "@/components/AiAssistantFab";
import { LoginScreen } from "@/components/LoginScreen";
import { ResidentPanel } from "@/components/ResidentPanel";
import { SindicoPanel } from "@/components/SindicoPanel";
import { SuperAdminPanel } from "@/components/SuperAdminPanel";
import { MinioState } from "@/lib/demo-store";
import { auth } from "@/lib/firebase";
import {
  recordAiQuestionInDb,
  resolveUserProfile,
  subscribeAiUsage,
  subscribeCollection,
  subscribePlatformConfig,
} from "@/lib/firestore-service";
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

const EMPTY_STATE: MinioState = {
  condominiums: [],
  apartments: [],
  payments: [],
  budgets: [],
  events: [],
  documents: [],
  notes: [],
  occurrences: [],
  agreements: [],
  platformInvoices: [],
  platformConfig: {
    superAdminPixKey: "",
    monthlyPlanPrice: 80,
    annualPlanPrice: 800,
    defaultDueDay: 10,
  },
  superAdminPixKey: "",
  aiDailyUsage: {},
  totalAiQuestionsAllTime: 0,
};

export default function HomePage() {
  const [state, setState] = useState<MinioState>(EMPTY_STATE);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [urlCondoNumber, setUrlCondoNumber] = useState<string>("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const condoParam = params.get("condo");
    if (condoParam) {
      setUrlCondoNumber(condoParam);
    }

    const unsubCondos = subscribeCollection<Condominium>(
      "condominiums",
      (condominiums) => setState((prev) => ({ ...prev, condominiums }))
    );

    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser?.email) {
        const profile = await resolveUserProfile(fbUser.uid, fbUser.email);
        setUser(profile);
      } else {
        setUser(null);
      }
      setAuthChecked(true);
    });

    return () => {
      unsubCondos();
      unsubAuth();
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    const condoScope = user.role === "super_admin" ? undefined : user.condoId;

    const unsubs = [
      subscribeCollection<Apartment>(
        "apartments",
        (apartments) => setState((prev) => ({ ...prev, apartments })),
        condoScope
      ),
      subscribeCollection<PaymentRecord>(
        "payments",
        (payments) => setState((prev) => ({ ...prev, payments })),
        condoScope
      ),
      subscribeCollection<BudgetProposal>(
        "budgets",
        (budgets) => setState((prev) => ({ ...prev, budgets })),
        condoScope
      ),
      subscribeCollection<CondoEvent>(
        "events",
        (events) => setState((prev) => ({ ...prev, events })),
        condoScope
      ),
      subscribeCollection<CondoDocument>(
        "documents",
        (documents) => setState((prev) => ({ ...prev, documents })),
        condoScope
      ),
      subscribeCollection<SindicoNote>(
        "notes",
        (notes) => setState((prev) => ({ ...prev, notes })),
        condoScope
      ),
      subscribeCollection<CondoOccurrence>(
        "occurrences",
        (occurrences) => setState((prev) => ({ ...prev, occurrences })),
        condoScope
      ),
      subscribeCollection<CondoAgreement>(
        "agreements",
        (agreements) => setState((prev) => ({ ...prev, agreements })),
        condoScope
      ),
      subscribeCollection<PlatformInvoice>(
        "platform_invoices",
        (platformInvoices) =>
          setState((prev) => ({ ...prev, platformInvoices })),
        condoScope
      ),
      subscribePlatformConfig((platformConfig: PlatformConfig) =>
        setState((prev) => ({
          ...prev,
          platformConfig,
          superAdminPixKey: platformConfig.superAdminPixKey,
        }))
      ),
      subscribeAiUsage((aiDailyUsage, totalAiQuestionsAllTime) =>
        setState((prev) => ({
          ...prev,
          aiDailyUsage,
          totalAiQuestionsAllTime,
        }))
      ),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [user]);

  async function handleLogout() {
    await signOut(auth);
    setUser(null);
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-[#c2d4c8]">
        Carregando CMINIO...
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        condos={state.condominiums}
        initialCondoNumber={urlCondoNumber}
        onLogin={setUser}
      />
    );
  }

  const activeCondo = state.condominiums.find(
    (c) => c.id === user.condoId || c.number === user.condoNumber
  );

  if (user.role !== "super_admin" && activeCondo && !activeCondo.isActive) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="chalk-card max-w-md w-full p-6 text-center space-y-3">
          <h1 className="text-xl font-extrabold text-[#fb7185]">
            Aplicativo Temporariamente Desativado
          </h1>
          <p className="text-sm text-[#c2d4c8]">
            O acesso do Condomínio #{activeCondo.number} ({activeCondo.name})
            foi pausado pela administração do CMINIO.
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-sm cursor-pointer"
          >
            Voltar ao Login
          </button>
        </div>
      </div>
    );
  }

  if (
    user.role !== "super_admin" &&
    activeCondo &&
    activeCondo.maintenanceMode
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="chalk-card max-w-md w-full p-6 text-center space-y-3 border border-amber-300/40">
          <h1 className="text-xl font-extrabold text-[#f4d35e]">
            Condomínio em Manutenção
          </h1>
          <p className="text-sm text-[#f4f7f2]">
            {activeCondo.maintenanceMessage ||
              "Sistema temporariamente em manutenção. Entre em contato com a administração."}
          </p>
          {user.role === "sindico" && state.superAdminPixKey && (
            <div className="bg-[#142d21] p-3 rounded-xl border border-white/15 text-xs space-y-1">
              <p className="text-[#c2d4c8]">
                Chave Pix da Administração CMINIO:
              </p>
              <code className="text-[#f4d35e] font-mono font-bold">
                {state.superAdminPixKey}
              </code>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-sm cursor-pointer"
          >
            Voltar ao Login
          </button>
        </div>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const usageRecord = state.aiDailyUsage[user.uid];
  const questionsUsedToday =
    usageRecord && usageRecord.date === today ? usageRecord.count : 0;

  async function handleConsumeAiQuestion() {
    if (!user) return;
    const current = state.aiDailyUsage[user.uid];
    const nextCount = current && current.date === today ? current.count + 1 : 1;
    setState((prev) => ({
      ...prev,
      aiDailyUsage: {
        ...prev.aiDailyUsage,
        [user.uid]: { date: today, count: nextCount },
      },
      totalAiQuestionsAllTime: prev.totalAiQuestionsAllTime + 1,
    }));
    await recordAiQuestionInDb(user.uid, today, nextCount);
  }

  return (
    <>
      {user.role === "super_admin" ? (
        <SuperAdminPanel
          user={user}
          state={state}
          onLogout={handleLogout}
        />
      ) : user.role === "sindico" && activeCondo ? (
        <SindicoPanel
          user={user}
          condo={activeCondo}
          state={state}
          onLogout={handleLogout}
        />
      ) : activeCondo ? (
        <ResidentPanel
          user={user}
          condo={activeCondo}
          state={state}
          onLogout={handleLogout}
        />
      ) : (
        <div className="min-h-screen flex items-center justify-center p-4 text-sm text-[#c2d4c8]">
          Condomínio não encontrado para este usuário.
        </div>
      )}

      <AiAssistantFab
        user={user}
        condo={user.role === "super_admin" ? undefined : activeCondo}
        questionsUsedToday={questionsUsedToday}
        onConsumeQuestion={handleConsumeAiQuestion}
      />
    </>
  );
}
