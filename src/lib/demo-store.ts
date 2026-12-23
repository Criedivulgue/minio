"use client";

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

export interface MinioState {
  condominiums: Condominium[];
  apartments: Apartment[];
  payments: PaymentRecord[];
  budgets: BudgetProposal[];
  events: CondoEvent[];
  documents: CondoDocument[];
  notes: SindicoNote[];
  occurrences?: CondoOccurrence[];
  agreements?: CondoAgreement[];
  platformInvoices?: PlatformInvoice[];
  platformConfig?: PlatformConfig;
  superAdminPixKey?: string;
  aiDailyUsage: Record<string, { date: string; count: number }>;
  totalAiQuestionsAllTime: number;
}

export const INITIAL_STATE: MinioState = {
  condominiums: [
    {
      id: "condo-1042",
      number: "1042",
      name: "Residencial Esperança",
      imageUrl:
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
      whatsappGroupUrl: "https://chat.whatsapp.com/ExemploGrupoCondominio1042",
      pixKey: "12345678900",
      monthlyFee: 120,
      dueDay: 10,
      extraFeeDueDay: 20,
      isActive: true,
      appFeePerApt: 6.5,
      sindicoSharePerApt: 2.5,
      billingCycle: "mensal",
      sindicoEmail: "sindico@minio.app",
      sindicoName: "Carlos Silva",
      createdAt: "2026-01-15",
    },
  ],
  apartments: [
    {
      id: "apt-101",
      condoId: "condo-1042",
      number: "101",
      ownerName: "Maria Oliveira",
      residentName: "Maria Oliveira",
      residentEmail: "maria@email.com",
      hidden: false,
    },
    {
      id: "apt-102",
      condoId: "condo-1042",
      number: "102",
      ownerName: "João Santos",
      residentName: "João Santos",
      residentEmail: "joao@email.com",
      hidden: false,
    },
    {
      id: "apt-103",
      condoId: "condo-1042",
      number: "103",
      ownerName: "Ana Paula Costa",
      residentName: "Ana Paula Costa",
      residentEmail: "ana@email.com",
      hidden: false,
    },
    {
      id: "apt-104",
      condoId: "condo-1042",
      number: "104",
      ownerName: "Pedro Lima",
      residentName: "Pedro Lima",
      residentEmail: "pedro@email.com",
      hidden: false,
    },
  ],
  payments: [
    {
      id: "pay-1",
      condoId: "condo-1042",
      apartmentNumber: "101",
      residentName: "Maria Oliveira",
      type: "condominio",
      title: "Condomínio Dez/2026",
      monthRef: "12/2026",
      amount: 120,
      dueDate: "2026-12-10",
      status: "pago",
      pixReceiptText: "PIX-E2E-99281726-MARIA",
      pixPaidAt: "2026-12-08",
      confirmedBySindico: true,
      confirmedAt: "2026-12-08",
    },
    {
      id: "pay-2",
      condoId: "condo-1042",
      apartmentNumber: "101",
      residentName: "Maria Oliveira",
      type: "taxa_app",
      title: "Taxa do App Mínio",
      monthRef: "12/2026",
      amount: 6.5,
      dueDate: "2026-12-25",
      status: "a_vencer",
      confirmedBySindico: false,
    },
    {
      id: "pay-3",
      condoId: "condo-1042",
      apartmentNumber: "101",
      residentName: "Maria Oliveira",
      type: "taxa_extra",
      title: "Troca da Bomba d'Água",
      monthRef: "11/2026",
      amount: 35,
      dueDate: "2026-11-20",
      status: "vencido",
      confirmedBySindico: false,
    },
    {
      id: "pay-4",
      condoId: "condo-1042",
      apartmentNumber: "102",
      residentName: "João Santos",
      type: "condominio",
      title: "Condomínio Dez/2026",
      monthRef: "12/2026",
      amount: 120,
      dueDate: "2026-12-10",
      status: "a_vencer",
      pixReceiptText: "PIX-E2E-11223344-JOAO (Aguardando baixa)",
      pixPaidAt: "2026-12-19",
      confirmedBySindico: false,
    },
    {
      id: "pay-5",
      condoId: "condo-1042",
      apartmentNumber: "103",
      residentName: "Ana Paula Costa",
      type: "condominio",
      title: "Condomínio Dez/2026",
      monthRef: "12/2026",
      amount: 120,
      dueDate: "2026-12-10",
      status: "vencido",
      confirmedBySindico: false,
    },
  ],
  budgets: [
    {
      id: "bud-1",
      condoId: "condo-1042",
      title: "Pintura do Corredor Bloco A",
      description:
        "Compra de 2 latas de tinta acrílica lavável e rolos. Se não houver quórum ou votos contrários até o prazo, fica aprovado automaticamente.",
      amount: 420,
      deadline: "2026-12-28",
      votesFor: 6,
      votesAgainst: 0,
      status: "aberto",
    },
  ],
  events: [
    {
      id: "evt-1",
      condoId: "condo-1042",
      title: "Assembleia Geral Ordinária",
      description:
        "Prestação de contas do trimestre, definição de melhorias na portaria e conferência das atas.",
      date: "2026-12-27 19:30",
      isMandatoryAssembly: true,
      attendees: ["Apt 101 - Maria Oliveira", "Apt 102 - João Santos"],
      minutesLabel: "Ata_Assembleia_Dez2026.pdf",
      audioLabel: "Audio_Reuniao_15min.mp3",
    },
    {
      id: "evt-2",
      condoId: "condo-1042",
      title: "Mutirão de Limpeza do Pátio",
      description: "Organização das áreas comuns e lavagem das caixas d'água.",
      date: "2027-01-05 09:00",
      isMandatoryAssembly: false,
      attendees: ["Apt 101 - Maria Oliveira"],
    },
  ],
  documents: [
    {
      id: "doc-1",
      condoId: "condo-1042",
      category: "estatuto",
      title: "Estatuto Oficial do Condomínio",
      description: "Documento assinado e registrado em assembleia.",
      fileUrl: "#",
      uploadedAt: "2026-02-01",
    },
    {
      id: "doc-2",
      condoId: "condo-1042",
      category: "eleicao",
      title: "Ofício de Eleição do Síndico",
      description: "Mandato vigente 2026-2027.",
      fileUrl: "#",
      uploadedAt: "2026-02-01",
    },
    {
      id: "doc-3",
      condoId: "condo-1042",
      category: "planta_padrao",
      title: "Planta Padrão dos Apartamentos (48m²)",
      description: "Medidas padrão e pontos hidráulicos/elétricos.",
      fileUrl: "#",
      uploadedAt: "2026-02-05",
    },
    {
      id: "doc-4",
      condoId: "condo-1042",
      category: "despesa_nota",
      title: "Nota Fiscal - Manutenção Portão",
      description: "Troca do motor e 2 controles do portão principal.",
      amount: 380,
      fileUrl: "#",
      uploadedAt: "2026-12-05",
    },
    {
      id: "doc-5",
      condoId: "condo-1042",
      category: "despesa_nota",
      title: "Recibo - Limpeza Caixa d'Água",
      description: "Serviço semestral de higienização.",
      amount: 250,
      fileUrl: "#",
      uploadedAt: "2026-12-12",
    },
  ],
  notes: [
    {
      id: "note-1",
      condoId: "condo-1042",
      title: "Instalar refletor LED na entrada",
      content: "Cotar 2 refletores de 50W com fotocélula.",
      goalDate: "2027-01-15",
      done: false,
    },
    {
      id: "note-2",
      condoId: "condo-1042",
      title: "Organizar numeração das vagas",
      content: "Pintar faixas amarelas no chão com ajuda dos moradores.",
      goalDate: "2027-01-30",
      done: false,
    },
  ],
  aiDailyUsage: {},
  totalAiQuestionsAllTime: 18,
};

export const DEMO_USERS: Record<string, UserProfile> = {
  "maria@email.com": {
    uid: "user-maria",
    name: "Maria Oliveira",
    email: "maria@email.com",
    role: "residente",
    condoId: "condo-1042",
    condoNumber: "1042",
    apartmentNumber: "101",
  },
  "sindico@minio.app": {
    uid: "user-sindico",
    name: "Carlos Silva",
    email: "sindico@minio.app",
    role: "sindico",
    condoId: "condo-1042",
    condoNumber: "1042",
  },
  "admin@minio.app": {
    uid: "user-admin",
    name: "Super Admin Mínio",
    email: "admin@minio.app",
    role: "super_admin",
  },
};

export function loadMinioState(): MinioState {
  if (typeof window === "undefined") return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem("minio_app_state_v1");
    if (!raw) return INITIAL_STATE;
    return JSON.parse(raw) as MinioState;
  } catch {
    return INITIAL_STATE;
  }
}

export function saveMinioState(state: MinioState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("minio_app_state_v1", JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
