export type UserRole = "residente" | "sindico" | "super_admin";

export type PaymentStatus = "pago" | "a_vencer" | "vencido";

export type PaymentType = "condominio" | "taxa_app" | "taxa_extra";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  condoId?: string;
  condoNumber?: string;
  apartmentNumber?: string;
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
  createdAt: string;
}

export interface Apartment {
  id: string;
  condoId: string;
  number: string;
  ownerName: string;
  residentName: string;
  residentEmail: string;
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
  pixReceiptText?: string; // Comprovante/código ou URL do recibo
  pixPaidAt?: string;
  confirmedBySindico: boolean;
  confirmedAt?: string;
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
  status: "aberto" | "aprovado" | "rejeitado";
}

export interface CondoEvent {
  id: string;
  condoId: string;
  title: string;
  description: string;
  date: string;
  isMandatoryAssembly: boolean;
  attendees: string[];
  minutesLabel?: string; // Ata anexada
  audioLabel?: string; // Áudio da reunião
}

export interface CondoDocument {
  id: string;
  condoId: string;
  category:
    | "estatuto"
    | "eleicao"
    | "planta_padrao"
    | "planta_excecao"
    | "despesa_nota";
  title: string;
  description?: string;
  fileUrl: string;
  amount?: number;
  uploadedAt: string;
}

export interface SindicoNote {
  id: string;
  condoId: string;
  title: string;
  content: string;
  goalDate?: string;
  done: boolean;
}
