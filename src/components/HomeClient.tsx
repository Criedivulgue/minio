"use client";

import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  AiAssistantFab,
  OnboardingGuideConfig,
} from "@/components/AiAssistantFab";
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
  updateCondominiumInDb,
  updateUserProfile,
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

export function HomeClient() {
  const [state, setState] = useState<MinioState>(EMPTY_STATE);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [urlCondoNumber, setUrlCondoNumber] = useState<string>("");
  const [impersonatedCondoId, setImpersonatedCondoId] = useState<string | null>(
    null
  );
  const [sindicoTab, setSindicoTab] = useState<string>("home");
  const [visitedSindicoTabs, setVisitedSindicoTabs] = useState<string[]>([]);
  const [showOnboardingComplete, setShowOnboardingComplete] = useState(false);
  const [residentTab, setResidentTab] = useState<string>("home");
  const [visitedResidentTabs, setVisitedResidentTabs] = useState<string[]>([]);
  const [showResidentOnboardingComplete, setShowResidentOnboardingComplete] =
    useState(false);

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

  const activeCondo = user
    ? state.condominiums.find(
        (c) => c.id === user.condoId || c.number === user.condoNumber
      )
    : undefined;

  const usingTempSindicoEmail =
    user?.role === "sindico" &&
    user.email.toLowerCase().endsWith("@cminio.com.br");

  const isSindicoOnboardingJustFinished =
    user?.role === "sindico" &&
    Boolean(activeCondo) &&
    !activeCondo?.sindicoOnboardingDone &&
    !showOnboardingComplete &&
    !usingTempSindicoEmail &&
    Boolean(activeCondo?.pixKey?.trim()) &&
    Boolean(activeCondo?.whatsappGroupUrl?.trim()) &&
    state.apartments.some((a) => a.condoId === activeCondo?.id) &&
    state.payments.some((p) => p.condoId === activeCondo?.id) &&
    (["financeiro", "eventos", "planos"] as const).every((t) =>
      visitedSindicoTabs.includes(t)
    );

  useEffect(() => {
    if (isSindicoOnboardingJustFinished && activeCondo) {
      setShowOnboardingComplete(true);
      updateCondominiumInDb(activeCondo.id, { sindicoOnboardingDone: true });
    }
  }, [isSindicoOnboardingJustFinished, activeCondo]);

  const isResidentOnboardingJustFinished =
    user?.role === "residente" &&
    Boolean(activeCondo) &&
    !user.residentOnboardingDone &&
    !showResidentOnboardingComplete &&
    (["conta", "eventos", "despesas", "estatuto"] as const).every((t) =>
      visitedResidentTabs.includes(t)
    );

  useEffect(() => {
    if (isResidentOnboardingJustFinished && user?.email) {
      setShowResidentOnboardingComplete(true);
      setUser((prev) =>
        prev ? { ...prev, residentOnboardingDone: true } : prev
      );
      updateUserProfile(user.email, { residentOnboardingDone: true });
    }
  }, [isResidentOnboardingJustFinished, user?.email]);

  async function handleLogout() {
    await signOut(auth);
    setImpersonatedCondoId(null);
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

  if (
    user.role === "residente" &&
    activeCondo &&
    !activeCondo.sindicoOnboardingDone &&
    !(
      Boolean(activeCondo.pixKey?.trim()) &&
      Boolean(activeCondo.whatsappGroupUrl?.trim()) &&
      state.apartments.some((a) => a.condoId === activeCondo.id) &&
      state.payments.some((p) => p.condoId === activeCondo.id)
    )
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="chalk-card max-w-md w-full p-6 text-center space-y-3 border border-[#f4d35e]/40">
          <h1 className="text-xl font-extrabold text-[#f4d35e]">
            Aguardando Regulamentação do Síndico(a)
          </h1>
          <p className="text-sm text-[#c2d4c8]">
            O(a) Síndico(a) do Condomínio #{activeCondo.number} (
            {activeCondo.name}) ainda está finalizando as configurações iniciais
            do sistema. Tente novamente em breve!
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

  function handleSindicoTabChange(tab: string) {
    setSindicoTab(tab);
    setVisitedSindicoTabs((prev) =>
      prev.includes(tab) ? prev : [...prev, tab]
    );
  }

  function handleResidentTabChange(tab: string) {
    setResidentTab(tab);
    setVisitedResidentTabs((prev) =>
      prev.includes(tab) ? prev : [...prev, tab]
    );
  }

  let sindicoOnboarding: OnboardingGuideConfig | undefined;
  if (user.role === "sindico" && activeCondo) {
    if (showOnboardingComplete) {
      sindicoOnboarding = {
        stepNumber: 4,
        totalSteps: 4,
        message: "",
        isCompleted: true,
        completedMessage:
          "Pronto Síndico, as configurações básicas foram concluídas e agora você já sabe como usar, complete as informações de seu condomínio conforme queira, eu estarei aqui para colaborar com você. E quando você adicionar todos do condomínio, tem um texto preparado para você colar no grupo e fazer com que os moradores entrem no sistema para que você possa administrar seu condomínio de forma simples e segura.",
        onDismissCompleted: () => setShowOnboardingComplete(false),
      };
    } else if (!activeCondo.sindicoOnboardingDone) {
      const hasPixAndWhats =
        Boolean(activeCondo.pixKey?.trim()) &&
        Boolean(activeCondo.whatsappGroupUrl?.trim());
      const hasApartments =
        state.apartments.filter((a) => a.condoId === activeCondo.id).length > 0;
      const hasPayments =
        state.payments.filter((p) => p.condoId === activeCondo.id).length > 0;
      const missingTourTabs = (["financeiro", "eventos", "planos"] as const).filter(
        (t) => !visitedSindicoTabs.includes(t)
      );

      if (usingTempSindicoEmail) {
        sindicoOnboarding = {
          stepNumber: 1,
          totalSteps: 5,
          statusBadge: "Ainda não ativo para moradores",
          message: `Passo 1 de 5 (Obrigatório): Seu e-mail atual (${user.email}) é temporário e não libera o sistema. Vá em Config → 'Alterar E-mail e Senha Temporários', informe seu e-mail real, confirme o link enviado para sua caixa de entrada e entre novamente com ele!`,
          actionLabel:
            sindicoTab === "config" ? undefined : "Ir para Config",
          onAction: () => handleSindicoTabChange("config"),
        };
      } else if (!hasPixAndWhats) {
        sindicoOnboarding = {
          stepNumber: 2,
          totalSteps: 5,
          statusBadge: "Ainda não ativo para moradores",
          message:
            "Passo 2 de 5: Preencha sua Chave Pix e o Link do Grupo WhatsApp do condomínio em Config para avançar!",
          actionLabel:
            sindicoTab === "config" ? undefined : "Ir para Config",
          onAction: () => handleSindicoTabChange("config"),
        };
      } else if (!hasApartments) {
        sindicoOnboarding = {
          stepNumber: 3,
          totalSteps: 5,
          statusBadge: "Ainda não ativo para moradores",
          message:
            "Passo 3 de 5: Na aba Config, aproveite para conhecer os 3 documentos básicos (Regimento Interno, Ofício de Eleição e Planta Padrão) — você pode baixar os modelos e publicar como desejar (se não publicar, o modelo padrão já fica disponível para todos). Agora, role até 'Apartamentos' e cadastre o 1º apartamento (basta o número — cada morador preencherá seus dados no Primeiro Acesso!).",
          actionLabel:
            sindicoTab === "config" ? undefined : "Ir para Config",
          onAction: () => handleSindicoTabChange("config"),
        };
      } else if (!hasPayments) {
        sindicoOnboarding = {
          stepNumber: 4,
          totalSteps: 5,
          statusBadge: "Ainda não ativo para moradores",
          message:
            "Passo 4 de 5: Agora vá na aba Pagamentos e clique em '+ Gerar Mensalidades' para criar a cobrança do mês para os apartamentos.",
          actionLabel:
            sindicoTab === "home" ? undefined : "Ir para Pagamentos",
          onAction: () => handleSindicoTabChange("home"),
        };
      } else if (missingTourTabs.length > 0) {
        const nextTab = missingTourTabs[0];
        const tabNames: Record<string, string> = {
          financeiro: "Financeiro (acordos, taxas, orçamentos e assinatura)",
          eventos: "Eventos (assembleias, ciência, atas e áudios)",
          planos: "Planos (suas metas e ocorrências dos moradores)",
        };
        sindicoOnboarding = {
          stepNumber: 5,
          totalSteps: 5,
          statusBadge: "Ainda não ativo para moradores",
          message: `Passo 5 de 5: Para concluir, conheça as demais áreas do sistema. Clique na aba ${tabNames[nextTab]}.`,
          actionLabel: `Visitar ${nextTab.charAt(0).toUpperCase() + nextTab.slice(1)}`,
          onAction: () => handleSindicoTabChange(nextTab),
        };
      }
    }
  }

  let residentOnboarding: OnboardingGuideConfig | undefined;
  if (user.role === "residente" && activeCondo) {
    if (showResidentOnboardingComplete) {
      residentOnboarding = {
        stepNumber: 4,
        totalSteps: 4,
        message: "",
        isCompleted: true,
        completedMessage:
          "Pronto! Agora você já sabe como acompanhar pagamentos, votar em orçamentos, sinalizar ciência em eventos e consultar os documentos do seu condomínio. Eu estarei aqui para colaborar com você!",
        onDismissCompleted: () => setShowResidentOnboardingComplete(false),
      };
    } else if (!user.residentOnboardingDone) {
      if (!visitedResidentTabs.includes("conta")) {
        residentOnboarding = {
          stepNumber: 1,
          totalSteps: 4,
          message:
            "Bem-vindo(a) ao CMINIO! Passo 1 de 4: Aqui na Home você vê seus pagamentos (Verde = Pago, Amarelo = A vencer, Vermelho = Vencido) e paga via Pix direto ao Síndico. Para continuar, visite a aba Conta.",
          actionLabel: "Visitar Conta",
          onAction: () => handleResidentTabChange("conta"),
        };
      } else if (!visitedResidentTabs.includes("eventos")) {
        residentOnboarding = {
          stepNumber: 2,
          totalSteps: 4,
          message:
            "Passo 2 de 4: Em Conta você confere seus dados (Proprietário ou Inquilino) e pode registrar ocorrências ao Síndico. Agora visite a aba Eventos.",
          actionLabel: "Visitar Eventos",
          onAction: () => handleResidentTabChange("eventos"),
        };
      } else if (!visitedResidentTabs.includes("despesas")) {
        residentOnboarding = {
          stepNumber: 3,
          totalSteps: 4,
          message:
            "Passo 3 de 4: Em Eventos você sinaliza ciência das reuniões e assembleias e consulta atas e áudios. Agora visite a aba Despesas.",
          actionLabel: "Visitar Despesas",
          onAction: () => handleResidentTabChange("despesas"),
        };
      } else if (!visitedResidentTabs.includes("estatuto")) {
        residentOnboarding = {
          stepNumber: 4,
          totalSteps: 4,
          message:
            "Passo 4 de 4: Em Despesas você acompanha o Resumo de Caixa (Entrou x Saiu = Saldo) e vota nos orçamentos. Para concluir, visite a aba Estatuto.",
          actionLabel: "Visitar Estatuto",
          onAction: () => handleResidentTabChange("estatuto"),
        };
      }
    }
  }

  const impersonatedCondo =
    user.role === "super_admin" && impersonatedCondoId
      ? state.condominiums.find((c) => c.id === impersonatedCondoId)
      : undefined;

  if (impersonatedCondo) {
    const impersonatedUser: UserProfile = {
      ...user,
      name: impersonatedCondo.sindicoName || "Síndico",
      role: "sindico",
      condoId: impersonatedCondo.id,
      condoNumber: impersonatedCondo.number,
    };

    return (
      <>
        <div className="sticky top-0 z-50 bg-[#f4d35e] text-[#183628] px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold shadow-md">
          <span>
            Modo Super Admin — Visualizando como Síndico de #
            {impersonatedCondo.number} ({impersonatedCondo.name})
          </span>
          <button
            type="button"
            onClick={() => setImpersonatedCondoId(null)}
            className="px-3 py-1 rounded-lg bg-[#183628] text-[#f4d35e] hover:brightness-110 cursor-pointer"
          >
            ← Voltar ao Super Admin
          </button>
        </div>
        <SindicoPanel
          user={impersonatedUser}
          condo={impersonatedCondo}
          state={state}
          activeTab={sindicoTab}
          onTabChange={handleSindicoTabChange}
          onLogout={handleLogout}
        />
      </>
    );
  }

  return (
    <>
      {user.role === "super_admin" ? (
        <SuperAdminPanel
          user={user}
          state={state}
          onLogout={handleLogout}
          onAccessAsSindico={(c) => {
            setImpersonatedCondoId(c.id);
            setSindicoTab("home");
          }}
        />
      ) : user.role === "sindico" && activeCondo ? (
        <SindicoPanel
          user={user}
          condo={activeCondo}
          state={state}
          activeTab={sindicoTab}
          onTabChange={handleSindicoTabChange}
          onLogout={handleLogout}
        />
      ) : activeCondo ? (
        <ResidentPanel
          user={user}
          condo={activeCondo}
          state={state}
          activeTab={residentTab}
          onTabChange={handleResidentTabChange}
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
        onboarding={sindicoOnboarding || residentOnboarding}
      />
    </>
  );
}
