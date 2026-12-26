export type UserRole = "residente" | "sindico" | "super_admin";

export type PaymentStatus = "pago" | "a_vencer" | "vencido";

export type PaymentType =
  | "condominio"
  | "taxa_app"
  | "taxa_extra"
  | "pendencia_individual";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  condoId?: string;
  condoNumber?: string;
  apartmentNumber?: string;
  residentType?: "proprietario" | "inquilino";
  residentOnboardingDone?: boolean;
}

export interface Condominium {
  id: string;
  number: string; // Número único fixo do condomínio (ex: "1042")
  name: string;
  imageUrl: string; // Foto/identidade exibida no login e header
  whatsappGroupUrl: string;
  pixKey: string;
  monthlyFee: number;
  dueDay: number;
  extraFeeDueDay: number;
  isActive: boolean;
  appFeePerApt: number; // Padrão: 6.50
  sindicoSharePerApt: number; // Padrão: 2.50
  billingCycle: "mensal" | "anual";
  sindicoEmail: string;
  sindicoName: string;
  maintenanceMode?: boolean;
  maintenanceMessage?: string;
  noticeBoard?: string;
  noticeUpdatedAt?: string;
  sindicoOnboardingDone?: boolean;
  trialEndsAt?: string;
  createdAt: string;
}

export interface ApartmentOccupationHistory {
  previousResident: string;
  previousEmail: string;
  reason: string;
  date: string;
}

export interface Apartment {
  id: string;
  condoId: string;
  number: string;
  residentType?: "proprietario" | "inquilino";
  ownerName: string;
  ownerCpf?: string;
  ownerPhone?: string;
  residentName: string;
  residentCpf?: string;
  residentEmail: string;
  activated?: boolean;
  activatedAt?: string;
  termsAcceptedAt?: string;
  occupationHistory?: ApartmentOccupationHistory[];
  hidden: boolean; // Regra: síndico pode adicionar ou esconder, nunca deletar
}

export interface PaymentRecord {
  id: string;
  condoId: string;
  apartmentNumber: string;
  residentName: string;
  type: PaymentType;
  title: string;
  monthRef: string;
  amount: number;
  dueDate: string;
  status: PaymentStatus;
  pixReceiptText?: string; // Comprovante/código ou observação
  pixReceiptFileUrl?: string; // Foto ou PDF do comprovante no Storage
  pixPaidAt?: string;
  confirmedBySindico: boolean;
  confirmedAt?: string;
  agreementId?: string;
}

export interface BudgetAgainstReason {
  uid: string;
  apartmentNumber: string;
  residentName: string;
  reason: string;
  at: string;
}

export interface BudgetProposal {
  id: string;
  condoId: string;
  title: string;
  description: string;
  amount: number;
  deadline: string;
  votesFor: number;
  votesAgainst: number;
  votedBy?: Record<string, "for" | "against">;
  againstReasons?: BudgetAgainstReason[];
  status: "aberto" | "aprovado" | "rejeitado";
}

export interface EventAcknowledgement {
  uid: string;
  name: string;
  apartmentNumber: string;
  at: string;
}

export interface CondoEvent {
  id: string;
  condoId: string;
  title: string;
  description: string;
  date: string;
  isMandatoryAssembly: boolean;
  acknowledgedBy?: EventAcknowledgement[];
  attendees: string[];
  minutesLabel?: string; // Ata anexada
  minutesUrl?: string;
  audioLabel?: string; // Áudio da reunião
  audioUrl?: string;
}

export type OfficialDocCategory =
  | "estatuto"
  | "regimento_interno"
  | "eleicao"
  | "convocacao_assembleia"
  | "ata_assembleia"
  | "procuracao"
  | "notificacao"
  | "autorizacao_reforma"
  | "planta_padrao"
  | "planta_excecao";

export interface CondoDocumentHistoryEntry {
  version: number;
  date: string;
  title: string;
  fileUrl: string;
}

export interface CondoDocument {
  id: string;
  condoId: string;
  category: OfficialDocCategory | "despesa_nota";
  title: string;
  description?: string;
  fileUrl: string;
  amount?: number;
  uploadedAt: string;
  updatedAt?: string;
  history?: CondoDocumentHistoryEntry[];
}

export interface SindicoNote {
  id: string;
  condoId: string;
  title: string;
  content: string;
  goalDate?: string;
  done: boolean;
}

export interface PlatformConfig {
  superAdminPixKey: string;
  monthlyPlanPrice: number;
  annualPlanPrice: number;
  defaultDueDay: number;
  supportWhatsapp?: string;
}

export interface PlatformInvoice {
  id: string;
  condoId: string;
  condoNumber: string;
  condoName: string;
  monthRef: string;
  billingCycle?: "mensal" | "anual";
  dueDate?: string;
  amount: number;
  sindicoShare?: number;
  netAmount?: number;
  status: "pago" | "pendente";
  receiptText?: string;
  paidAt?: string;
  confirmedAt?: string;
}

export interface CondoOccurrence {
  id: string;
  condoId: string;
  apartmentNumber: string;
  residentName: string;
  title: string;
  description: string;
  status: "aberta" | "resolvida";
  createdAt: string;
  resolvedAt?: string;
}

export interface CondoAgreement {
  id: string;
  condoId: string;
  apartmentNumber: string;
  residentName: string;
  title: string;
  terms: string;
  totalAmount: number;
  installments: number;
  firstDueDate: string;
  createdAt: string;
  residentAcceptedAt?: string;
}



