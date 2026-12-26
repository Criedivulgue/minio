"use client";

import React, { useState } from "react";
import {
  sendPasswordResetEmail,
  updatePassword,
  verifyBeforeUpdateEmail,
} from "firebase/auth";
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Home,
  Lock,
  Megaphone,
  MessageCircle,
  MessageSquareWarning,
  NotebookPen,
  Pencil,
  Plus,
  Receipt,
  Settings,
  Share2,
  Upload,
  Volume2,
  Wallet,
} from "lucide-react";
import { InstagramShell, NavItem } from "@/components/InstagramShell";
import { MonthlyCashSummary } from "@/components/MonthlyCashSummary";
import { auth } from "@/lib/firebase";
import { MinioState } from "@/lib/demo-store";
import { resizeCondoCoverImage } from "@/lib/image-utils";
import {
  buildAgreementDocumentText,
  buildOfficialDocTemplate,
  downloadTextFile,
  OFFICIAL_DOC_LABELS,
  OFFICIAL_DOC_OPTIONS,
} from "@/lib/doc-templates";
import {
  createAgreementInDb,
  createApartmentInDb,
  createBudgetInDb,
  createDocumentInDb,
  createEventInDb,
  createNoteInDb,
  createPaymentInDb,
  createPlatformInvoiceInDb,
  provisionAuthUser,
  saveUserProfile,
  updateApartmentInDb,
  updateCondominiumInDb,
  updateDocumentInDb,
  updateEventInDb,
  updateNoteInDb,
  updateOccurrenceInDb,
  updatePaymentInDb,
  updatePlatformInvoiceInDb,
  uploadCondoFile,
} from "@/lib/firestore-service";
import {
  CondoDocument,
  Condominium,
  OfficialDocCategory,
  UserProfile,
} from "@/types/minio";

interface SindicoPanelProps {
  user: UserProfile;
  condo: Condominium;
  state: MinioState;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onLogout: () => void;
}

export function SindicoPanel({
  user,
  condo,
  state,
  activeTab: controlledTab,
  onTabChange,
  onLogout,
}: SindicoPanelProps) {
  const [internalTab, setInternalTab] = useState("home");
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: string) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  const [aptNumber, setAptNumber] = useState("");
  const [residentType, setResidentType] = useState<
    "proprietario" | "inquilino"
  >("proprietario");
  const [ownerName, setOwnerName] = useState("");
  const [ownerCpf, setOwnerCpf] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [residentName, setResidentName] = useState("");
  const [residentCpf, setResidentCpf] = useState("");
  const [residentEmail, setResidentEmail] = useState("");
  const [residentPassword, setResidentPassword] = useState("");
  const [initDebtTitle, setInitDebtTitle] = useState("");
  const [initDebtAmount, setInitDebtAmount] = useState("");
  const [initDebtDueDate, setInitDebtDueDate] = useState("");
  const [aptMsg, setAptMsg] = useState("");

  // Acordo / Débito individual parcelado
  const [indAptNumber, setIndAptNumber] = useState("");
  const [indTitle, setIndTitle] = useState("");
  const [indTotalAmount, setIndTotalAmount] = useState("");
  const [indInstallments, setIndInstallments] = useState("1");
  const [indFirstDueDate, setIndFirstDueDate] = useState("");
  const [indTerms, setIndTerms] = useState("");
  const [indMsg, setIndMsg] = useState("");

  // Documentos oficiais
  const [docCategory, setDocCategory] =
    useState<OfficialDocCategory>("regimento_interno");
  const [docTitle, setDocTitle] = useState("");
  const [docDesc, setDocDesc] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docMsg, setDocMsg] = useState("");

  // Financeiro: mensalidades, taxa extra, orçamento, despesa/nota
  const [genMsg, setGenMsg] = useState("");
  const [extraTitle, setExtraTitle] = useState("");
  const [extraAmount, setExtraAmount] = useState("");
  const [budgetTitle, setBudgetTitle] = useState("");
  const [budgetDesc, setBudgetDesc] = useState("");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [budgetDeadline, setBudgetDeadline] = useState("");

  const [expTitle, setExpTitle] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expFile, setExpFile] = useState<File | null>(null);

  // Eventos
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventDesc, setEventDesc] = useState("");
  const [eventMandatory, setEventMandatory] = useState(false);

  // Planos
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteDate, setNoteDate] = useState("");
  const [copiedLetter, setCopiedLetter] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedAdminPix, setCopiedAdminPix] = useState(false);
  const [copiedContractText, setCopiedContractText] = useState(false);
  const [platformReceipt, setPlatformReceipt] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<
    "todos" | "pendente" | "vencido" | "pago"
  >("todos");
  const [editingAptId, setEditingAptId] = useState<string | null>(null);
  const [editResidentType, setEditResidentType] = useState<
    "proprietario" | "inquilino"
  >("proprietario");
  const [editOwnerName, setEditOwnerName] = useState("");
  const [editOwnerCpf, setEditOwnerCpf] = useState("");
  const [editOwnerPhone, setEditOwnerPhone] = useState("");
  const [editResidentName, setEditResidentName] = useState("");
  const [editResidentCpf, setEditResidentCpf] = useState("");
  const [editResidentEmail, setEditResidentEmail] = useState("");
  const [releasingAptId, setReleasingAptId] = useState<string | null>(null);
  const [releaseReason, setReleaseReason] = useState("");
  const [noticeText, setNoticeText] = useState(condo.noticeBoard || "");
  const [noticeSavedMsg, setNoticeSavedMsg] = useState("");
  const [newEmailInput, setNewEmailInput] = useState("");
  const [emailMsg, setEmailMsg] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passMsg, setPassMsg] = useState("");

  const navItems: NavItem[] = [
    { id: "home", label: "Pagamentos", icon: <Home className="w-5 h-5" /> },
    { id: "config", label: "Config", icon: <Settings className="w-5 h-5" /> },
    {
      id: "financeiro",
      label: "Financeiro",
      icon: <Wallet className="w-5 h-5" />,
    },
    {
      id: "eventos",
      label: "Eventos",
      icon: <CalendarPlus className="w-5 h-5" />,
    },
    {
      id: "planos",
      label: "Planos",
      icon: <NotebookPen className="w-5 h-5" />,
    },
  ];

  const today = new Date().toISOString().slice(0, 10);
  const currentMonthRef = today.slice(0, 7);

  const condoPayments = state.payments.filter((p) => p.condoId === condo.id);
  const filteredPayments = condoPayments.filter((p) => {
    const isOverdue = p.status !== "pago" && p.dueDate < today;
    if (paymentFilter === "pago") return p.status === "pago";
    if (paymentFilter === "vencido") return isOverdue;
    if (paymentFilter === "pendente") return p.status !== "pago" && !isOverdue;
    return true;
  });
  const condoApts = state.apartments.filter((a) => a.condoId === condo.id);
  const condoEvents = state.events.filter((e) => e.condoId === condo.id);
  const condoNotes = state.notes.filter((n) => n.condoId === condo.id);
  const condoDocs = state.documents.filter((d) => d.condoId === condo.id);
  const condoExpenses = condoDocs.filter((d) => d.category === "despesa_nota");
  const condoBudgets = state.budgets.filter((b) => b.condoId === condo.id);
  const condoOccurrences = (state.occurrences || []).filter(
    (o) => o.condoId === condo.id
  );
  const condoAgreements = (state.agreements || []).filter(
    (a) => a.condoId === condo.id
  );
  const myPlatformInvoices = (state.platformInvoices || []).filter(
    (inv) => inv.condoId === condo.id
  );

  const originUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://cminio.com.br";

  const inviteLetter = `CONVITE DE BOAS-VINDAS — ${condo.name.toUpperCase()} (Condomínio #${condo.number})

Olá, moradores!
Para garantir mais TRANSPARÊNCIA, ORGANIZAÇÃO e SEGURANÇA no nosso condomínio, agora usamos o CMINIO junto com nosso Grupo Oficial no WhatsApp.

• Acesse por este link (fixado no topo do grupo): ${originUrl}/?condo=${condo.number}
• Número do Condomínio: ${condo.number}

No primeiro acesso, basta tocar em "Primeiro Acesso", selecionar o número do seu apartamento e criar seu e-mail e senha. Lá dentro você acompanha seus pagamentos, avisos, eventos e documentos do prédio!

Um abraço,
${condo.sindicoName} — Síndico(a)`;

  async function uploadFileSafe(path: string, file: File): Promise<string> {
    try {
      return await uploadCondoFile(path, file);
    } catch {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("Falha ao ler arquivo"));
        };
        reader.onerror = () => reject(new Error("Falha ao ler arquivo"));
        reader.readAsDataURL(file);
      });
    }
  }

  async function handleConfirmPix(paymentId: string) {
    await updatePaymentInDb(paymentId, {
      status: "pago",
      confirmedBySindico: true,
      confirmedAt: today,
    });
  }

  async function handleGenerateMonthlyCharges() {
    setGenMsg("");
    const activeApts = condoApts.filter((a) => !a.hidden);
    if (activeApts.length === 0) {
      setGenMsg("Cadastre ao menos 1 apartamento ativo em Config.");
      return;
    }

    const dueDateStr = `${currentMonthRef}-${String(condo.dueDay).padStart(2, "0")}`;
    let createdCount = 0;

    for (const apt of activeApts) {
      const hasCondo = condoPayments.some(
        (p) =>
          p.apartmentNumber === apt.number &&
          p.monthRef === currentMonthRef &&
          p.type === "condominio"
      );
      if (!hasCondo) {
        await createPaymentInDb({
          id: `pay-condo-${currentMonthRef}-${apt.number}-${Date.now()}`,
          condoId: condo.id,
          apartmentNumber: apt.number,
          residentName: apt.residentName || "Aguardando 1º acesso",
          type: "condominio",
          title: `Condomínio ${currentMonthRef}`,
          monthRef: currentMonthRef,
          amount: condo.monthlyFee,
          dueDate: dueDateStr,
          status: dueDateStr < today ? "vencido" : "a_vencer",
          confirmedBySindico: false,
        });
        createdCount++;
      }
    }

    setGenMsg(
      createdCount > 0
        ? `${createdCount} cobrança(s) gerada(s) para ${currentMonthRef}!`
        : `As cobranças de ${currentMonthRef} já foram geradas para todos os apartamentos.`
    );
  }

  async function updateCondoField(patch: Partial<Condominium>) {
    await updateCondominiumInDb(condo.id, patch);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const optimized = await resizeCondoCoverImage(file);
    const url = await uploadFileSafe(
      `condos/${condo.id}/cover-${Date.now()}-${optimized.name}`,
      optimized
    );
    await updateCondoField({ imageUrl: url });
  }

  async function handlePublishOfficialDoc(e: React.FormEvent) {
    e.preventDefault();
    setDocMsg("");
    if (!docFile) {
      setDocMsg("Selecione o arquivo antes de publicar.");
      return;
    }
    const baseLabel = OFFICIAL_DOC_LABELS[docCategory];
    const finalTitle = docTitle.trim()
      ? `${baseLabel} — ${docTitle.trim()}`
      : baseLabel;

    const url = await uploadFileSafe(
      `condos/${condo.id}/docs/${Date.now()}-${docFile.name}`,
      docFile
    );

    const existingDoc = condoDocs.find((d) => d.category === docCategory);
    if (existingDoc) {
      const prevHistory = existingDoc.history || [];
      const nextHistory = [
        ...prevHistory,
        {
          version: prevHistory.length + 1,
          date: existingDoc.updatedAt || existingDoc.uploadedAt,
          title: existingDoc.title,
          fileUrl: existingDoc.fileUrl,
        },
      ];
      await updateDocumentInDb(existingDoc.id, {
        title: finalTitle,
        description: docDesc.trim(),
        fileUrl: url,
        updatedAt: today,
        history: nextHistory,
      });
      setDocMsg(
        `Nova versão publicada (v${nextHistory.length + 1})! Versão anterior salva no histórico.`
      );
    } else {
      await createDocumentInDb({
        id: `doc-${Date.now()}`,
        condoId: condo.id,
        category: docCategory,
        title: finalTitle,
        description: docDesc.trim(),
        fileUrl: url,
        uploadedAt: today,
        updatedAt: today,
        history: [],
      });
      setDocMsg("Documento publicado para todos os moradores!");
    }

    setDocTitle("");
    setDocDesc("");
    setDocFile(null);
  }

  async function handleAddApartment(e: React.FormEvent) {
    e.preventDefault();
    setAptMsg("");
    if (!aptNumber.trim()) {
      setAptMsg("Informe o número do apartamento.");
      return;
    }

    const finalOwnerName = ownerName.trim() || residentName.trim();
    const finalResidentName =
      residentType === "proprietario"
        ? finalOwnerName
        : residentName.trim() || finalOwnerName;

    const cleanEmail = residentEmail.trim().toLowerCase();
    const aptId = `apt-${condo.id}-${aptNumber.trim()}-${Date.now()}`;
    const finalResidentCpf =
      residentType === "proprietario" ? ownerCpf.trim() : residentCpf.trim();
    const hasLogin = Boolean(cleanEmail && residentPassword.length >= 6);

    await createApartmentInDb({
      id: aptId,
      condoId: condo.id,
      number: aptNumber.trim(),
      residentType,
      ownerName: finalOwnerName,
      ownerCpf: ownerCpf.trim(),
      ownerPhone: ownerPhone.trim(),
      residentName: finalResidentName,
      residentCpf: finalResidentCpf,
      residentEmail: cleanEmail,
      activated: hasLogin,
      ...(hasLogin ? { activatedAt: today } : {}),
      hidden: false,
    });

    if (hasLogin) {
      const uid = await provisionAuthUser(cleanEmail, residentPassword);
      await saveUserProfile({
        uid: uid || `res-${aptId}`,
        name: finalResidentName || `Morador Apto ${aptNumber.trim()}`,
        email: cleanEmail,
        role: "residente",
        condoId: condo.id,
        condoNumber: condo.number,
        apartmentNumber: aptNumber.trim(),
        residentType,
      });
      setAptMsg(`Apto ${aptNumber.trim()} e login do morador criados!`);
    } else {
      setAptMsg(
        `Apto ${aptNumber.trim()} cadastrado! O morador poderá preencher os dados e ativar pelo Primeiro Acesso.`
      );
    }

    const debtVal = parseFloat(initDebtAmount);
    if (initDebtTitle.trim() && !isNaN(debtVal) && debtVal > 0) {
      const dueStr = initDebtDueDate || today;
      await createPaymentInDb({
        id: `pay-init-${aptNumber.trim()}-${Date.now()}`,
        condoId: condo.id,
        apartmentNumber: aptNumber.trim(),
        residentName: finalResidentName,
        type: "pendencia_individual",
        title: initDebtTitle.trim(),
        monthRef: dueStr.slice(0, 7),
        amount: debtVal,
        dueDate: dueStr,
        status: dueStr < today ? "vencido" : "a_vencer",
        confirmedBySindico: false,
      });
    }

    setAptNumber("");
    setResidentType("proprietario");
    setOwnerName("");
    setOwnerCpf("");
    setOwnerPhone("");
    setResidentName("");
    setResidentCpf("");
    setResidentEmail("");
    setResidentPassword("");
    setInitDebtTitle("");
    setInitDebtAmount("");
    setInitDebtDueDate("");
  }

  async function handleToggleHideApt(aptId: string, currentlyHidden: boolean) {
    await updateApartmentInDb(aptId, { hidden: !currentlyHidden });
  }

  async function handleCreateIndividualAgreement(e: React.FormEvent) {
    e.preventDefault();
    setIndMsg("");
    const total = parseFloat(indTotalAmount);
    const count = Math.max(1, parseInt(indInstallments, 10) || 1);
    const apt = condoApts.find((a) => a.number === indAptNumber);

    if (!apt || !indTitle.trim() || isNaN(total) || total <= 0) {
      setIndMsg(
        "Selecione o apartamento, informe o motivo e um valor válido."
      );
      return;
    }

    const firstDue = indFirstDueDate || today;
    const agreementId = `agr-${apt.number}-${Date.now()}`;
    const baseParcel = Math.floor((total / count) * 100) / 100;
    const lastParcel = Number(
      (total - baseParcel * (count - 1)).toFixed(2)
    );

    const defaultTerms =
      indTerms.trim() ||
      `Fica acordado entre o Síndico e o(a) morador(a) do Apto ${apt.number} (${apt.residentName}) o pagamento do débito "${indTitle.trim()}" no valor total de R$ ${total.toFixed(2)}, dividido em ${count} parcela(s) mensais via Pix direto ao Síndico.`;

    await createAgreementInDb({
      id: agreementId,
      condoId: condo.id,
      apartmentNumber: apt.number,
      residentName: apt.residentName,
      title: indTitle.trim(),
      terms: defaultTerms,
      totalAmount: total,
      installments: count,
      firstDueDate: firstDue,
      createdAt: today,
    });

    const [y, m, d] = firstDue.split("-").map((n) => parseInt(n, 10));
    await Promise.all(
      Array.from({ length: count }).map((_, idx) => {
        const dueObj = new Date(y, m - 1 + idx, d);
        const dueStr = `${dueObj.getFullYear()}-${String(dueObj.getMonth() + 1).padStart(2, "0")}-${String(dueObj.getDate()).padStart(2, "0")}`;
        const amount = idx === count - 1 ? lastParcel : baseParcel;
        return createPaymentInDb({
          id: `pay-ind-${agreementId}-${idx + 1}`,
          condoId: condo.id,
          apartmentNumber: apt.number,
          residentName: apt.residentName,
          type: "pendencia_individual",
          title:
            count > 1
              ? `${indTitle.trim()} (Parcela ${idx + 1}/${count})`
              : indTitle.trim(),
          monthRef: dueStr.slice(0, 7),
          amount,
          dueDate: dueStr,
          status: dueStr < today ? "vencido" : "a_vencer",
          confirmedBySindico: false,
          agreementId,
        });
      })
    );

    setIndTitle("");
    setIndTotalAmount("");
    setIndInstallments("1");
    setIndFirstDueDate("");
    setIndTerms("");
    setIndMsg(
      `Acordo registrado e ${count} parcela(s) gerada(s) exclusivamente para o Apto ${apt.number}!`
    );
  }

  async function handleAddExtraFee(e: React.FormEvent) {
    e.preventDefault();
    const val = parseFloat(extraAmount);
    if (!extraTitle.trim() || isNaN(val)) return;

    const activeApts = condoApts.filter((a) => !a.hidden);
    const dueDateStr = `${currentMonthRef}-${String(condo.extraFeeDueDay).padStart(2, "0")}`;
    await Promise.all(
      activeApts.map((a, idx) =>
        createPaymentInDb({
          id: `pay-extra-${Date.now()}-${idx}`,
          condoId: condo.id,
          apartmentNumber: a.number,
          residentName: a.residentName,
          type: "taxa_extra",
          title: extraTitle.trim(),
          monthRef: currentMonthRef,
          amount: val,
          dueDate: dueDateStr,
          status: dueDateStr < today ? "vencido" : "a_vencer",
          confirmedBySindico: false,
        })
      )
    );
    setExtraTitle("");
    setExtraAmount("");
  }

  async function handleAddBudget(e: React.FormEvent) {
    e.preventDefault();
    const val = parseFloat(budgetAmount);
    if (!budgetTitle.trim() || isNaN(val)) return;
    await createBudgetInDb({
      id: `bud-${Date.now()}`,
      condoId: condo.id,
      title: budgetTitle.trim(),
      description:
        budgetDesc.trim() ||
        "Sem quórum ou votos contrários até o prazo, será considerado aprovado.",
      amount: val,
      deadline: budgetDeadline || today,
      votesFor: 0,
      votesAgainst: 0,
      status: "aberto",
    });
    setBudgetTitle("");
    setBudgetDesc("");
    setBudgetAmount("");
    setBudgetDeadline("");
  }

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    const val = parseFloat(expAmount);
    if (!expTitle.trim() || isNaN(val)) return;
    const url = expFile
      ? await uploadFileSafe(
          `condos/${condo.id}/expenses/${Date.now()}-${expFile.name}`,
          expFile
        )
      : "#";
    await createDocumentInDb({
      id: `exp-${Date.now()}`,
      condoId: condo.id,
      category: "despesa_nota",
      title: expTitle.trim(),
      description: expDesc.trim(),
      amount: val,
      fileUrl: url,
      uploadedAt: today,
    });
    setExpTitle("");
    setExpDesc("");
    setExpAmount("");
    setExpFile(null);
  }

  async function handleAddEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!eventTitle.trim() || !eventDate.trim()) return;
    await createEventInDb({
      id: `evt-${Date.now()}`,
      condoId: condo.id,
      title: eventTitle.trim(),
      description: eventDesc.trim(),
      date: eventDate.trim(),
      isMandatoryAssembly: eventMandatory,
      attendees: [],
    });
    setEventTitle("");
    setEventDate("");
    setEventDesc("");
    setEventMandatory(false);
  }

  async function handleEventAttachment(
    eventId: string,
    kind: "minutes" | "audio",
    file: File
  ) {
    const url = await uploadFileSafe(
      `condos/${condo.id}/events/${eventId}-${kind}-${file.name}`,
      file
    );
    if (kind === "minutes") {
      await updateEventInDb(eventId, {
        minutesLabel: file.name,
        minutesUrl: url,
      });
    } else {
      await updateEventInDb(eventId, {
        audioLabel: file.name,
        audioUrl: url,
      });
    }
  }

  async function handleToggleSindicoPresence(
    eventId: string,
    attendees: string[],
    label: string
  ) {
    const exists = attendees.includes(label);
    const updated = exists
      ? attendees.filter((a) => a !== label)
      : [...attendees, label];
    await updateEventInDb(eventId, { attendees: updated });
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    await createNoteInDb({
      id: `note-${Date.now()}`,
      condoId: condo.id,
      title: noteTitle.trim(),
      content: noteContent.trim(),
      goalDate: noteDate || undefined,
      done: false,
    });
    setNoteTitle("");
    setNoteContent("");
    setNoteDate("");
  }

  return (
    <InstagramShell
      user={user}
      condo={condo}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={onLogout}
    >
      {/* HOME: BAIXA MANUAL DE PIX + GERAR MENSALIDADES */}
      {activeTab === "home" && (
        <div className="space-y-4">
          <div className="chalk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#f4f7f2]">
                Pagamentos dos Moradores (Baixa Manual Pix)
              </h2>
              <p className="text-xs text-[#c2d4c8]">
                Confirme na sua conta bancária e dê baixa manualmente aqui.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateMonthlyCharges}
              className="rounded-xl bg-[#f4d35e] text-[#183628] font-extrabold px-3.5 py-2 text-xs hover:brightness-105 cursor-pointer shrink-0"
            >
              + Gerar Mensalidades ({currentMonthRef})
            </button>
          </div>

          {genMsg && (
            <p className="text-xs text-[#f4d35e] bg-[#142d21] border border-[#f4d35e]/30 rounded-xl px-3.5 py-2.5">
              {genMsg}
            </p>
          )}

          {/* Filtro rápido de pagamentos */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "todos", label: "Todos" },
                { id: "pendente", label: "A vencer" },
                { id: "vencido", label: "Vencidos" },
                { id: "pago", label: "Pagos" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPaymentFilter(f.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  paymentFilter === f.id
                    ? "bg-[#f4d35e] text-[#183628]"
                    : "bg-[#204634] text-[#c2d4c8] border border-white/10"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredPayments.length === 0 && (
            <div className="chalk-card p-6 text-center text-sm text-[#c2d4c8]">
              Nenhum pagamento encontrado neste filtro.
            </div>
          )}

          {filteredPayments.map((p) => {
            const isOverdue = p.status !== "pago" && p.dueDate < today;
            const apt = condoApts.find(
              (a) => a.number === p.apartmentNumber
            );
            const isTenant = apt?.residentType === "inquilino";
            return (
              <div
                key={p.id}
                className="chalk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-[#26533e] text-[#f4d35e] text-xs font-bold">
                      Apto {p.apartmentNumber}
                    </span>
                    <span className="text-sm font-bold text-[#f4f7f2]">
                      {p.residentName}
                    </span>
                    {apt && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          isTenant
                            ? "bg-sky-500/20 text-sky-300"
                            : "bg-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        {isTenant ? "Inquilino" : "Proprietário"}
                      </span>
                    )}
                    {p.type === "pendencia_individual" && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[10px] font-bold">
                        DÉBITO INDIVIDUAL
                      </span>
                    )}
                    {isOverdue && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                        VENCIDO
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#c2d4c8] mt-1">
                    {p.title} • R$ {p.amount.toFixed(2)} • Venc: {p.dueDate}
                  </p>
                  {p.pixReceiptText && (
                    <p className="text-xs text-[#f4d35e] mt-1">
                      Recibo informado: {p.pixReceiptText}
                    </p>
                  )}
                  {p.pixReceiptFileUrl && (
                    <a
                      href={p.pixReceiptFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs text-emerald-300 underline mt-1"
                    >
                      Abrir Comprovante Anexado
                    </a>
                  )}
                </div>

                {p.status === "pago" ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 bg-emerald-500/20 px-3 py-1.5 rounded-xl">
                    <CheckCircle2 className="w-4 h-4" /> Baixa Confirmada
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleConfirmPix(p.id)}
                    className="rounded-xl bg-emerald-400 text-[#142d21] font-extrabold px-4 py-2 text-xs hover:brightness-105 cursor-pointer shrink-0"
                  >
                    Dar Baixa Manual
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* CONFIG */}
      {activeTab === "config" && (
        <div className="space-y-5">
          <div className="chalk-card p-4 space-y-3">
            <h2 className="text-lg font-extrabold text-[#f4f7f2]">
              Configurações do Condomínio #{condo.number}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#c2d4c8] mb-1">
                  Nome do Condomínio
                </label>
                <input
                  type="text"
                  value={condo.name}
                  onChange={(e) => updateCondoField({ name: e.target.value })}
                  placeholder="Ex: Residencial Jardim das Flores"
                  className="chalk-input w-full px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs text-[#c2d4c8] mb-1">
                  Chave Pix do Síndico
                </label>
                <input
                  type="text"
                  value={condo.pixKey}
                  onChange={(e) => updateCondoField({ pixKey: e.target.value })}
                  className="chalk-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#c2d4c8] mb-1">
                  Link do Grupo WhatsApp
                </label>
                <input
                  type="url"
                  value={condo.whatsappGroupUrl}
                  onChange={(e) =>
                    updateCondoField({ whatsappGroupUrl: e.target.value })
                  }
                  className="chalk-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#c2d4c8] mb-1">
                  Valor Condomínio (R$)
                </label>
                <input
                  type="number"
                  value={condo.monthlyFee}
                  onChange={(e) =>
                    updateCondoField({
                      monthlyFee: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="chalk-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#c2d4c8] mb-1">
                  Dia Vencimento Mensal
                </label>
                <input
                  type="number"
                  min={1}
                  max={28}
                  value={condo.dueDay}
                  onChange={(e) =>
                    updateCondoField({ dueDay: parseInt(e.target.value) || 10 })
                  }
                  className="chalk-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#c2d4c8] mb-1">
                Imagem do Condomínio (aparece na tela de login)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="text-xs text-[#c2d4c8] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#f4d35e] file:text-[#183628] file:font-bold cursor-pointer"
              />
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <p className="text-xs font-bold text-[#f4d35e] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Alterar E-mail e Senha Temporários de Acesso
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={newEmailInput}
                  onChange={(e) => setNewEmailInput(e.target.value)}
                  placeholder={`Novo e-mail real (atual: ${user.email})`}
                  className="chalk-input flex-1 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    setEmailMsg("");
                    const clean = newEmailInput.trim().toLowerCase();
                    if (!clean || !clean.includes("@")) {
                      setEmailMsg("Informe um e-mail válido.");
                      return;
                    }
                    if (clean.endsWith("@cminio.com.br")) {
                      setEmailMsg(
                        "Informe um e-mail pessoal real (não é permitido usar @cminio.com.br)."
                      );
                      return;
                    }
                    try {
                      if (auth.currentUser) {
                        await verifyBeforeUpdateEmail(auth.currentUser, clean);
                        await updateCondominiumInDb(condo.id, {
                          sindicoEmail: clean,
                        });
                        await saveUserProfile({
                          ...user,
                          email: clean,
                        });
                        setNewEmailInput("");
                        setEmailMsg(
                          `Enviamos um link de confirmação para ${clean}. Clique nele para concluir a troca!`
                        );
                      }
                    } catch {
                      setEmailMsg(
                        "Por segurança, saia e entre novamente antes de trocar o e-mail."
                      );
                    }
                  }}
                  className="rounded-xl bg-[#26533e] text-[#f4d35e] border border-[#f4d35e]/30 font-bold px-3.5 py-2 text-xs cursor-pointer shrink-0"
                >
                  Atualizar E-mail
                </button>
              </div>
              {emailMsg && (
                <p className="text-xs text-emerald-300">{emailMsg}</p>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Nova senha (mín. 6 caracteres)"
                  className="chalk-input flex-1 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    setPassMsg("");
                    if (newPassword.length < 6) {
                      setPassMsg("A nova senha deve ter pelo menos 6 caracteres.");
                      return;
                    }
                    try {
                      if (auth.currentUser) {
                        await updatePassword(auth.currentUser, newPassword);
                        setNewPassword("");
                        setPassMsg("Senha alterada com sucesso!");
                      }
                    } catch {
                      if (user.email) {
                        await sendPasswordResetEmail(auth, user.email);
                        setPassMsg(
                          `Enviamos um link de alteração de senha para ${user.email}.`
                        );
                      }
                    }
                  }}
                  className="rounded-xl bg-[#26533e] text-[#f4d35e] border border-[#f4d35e]/30 font-bold px-3.5 py-2 text-xs cursor-pointer shrink-0"
                >
                  Alterar Senha
                </button>
              </div>
              {passMsg && <p className="text-xs text-emerald-300">{passMsg}</p>}
            </div>
          </div>

          {/* Quadro de Recados na Home dos Moradores */}
          <div className="chalk-card p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-[#f4f7f2] flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#f4d35e]" />
                Quadro de Recados (Fixado na Home dos Moradores)
              </h3>
              <span className="text-[11px] text-[#c2d4c8] shrink-0">
                {noticeText.length}/200
              </span>
            </div>
            <textarea
              value={noticeText}
              maxLength={200}
              onChange={(e) => setNoticeText(e.target.value.slice(0, 200))}
              placeholder="Ex: Limpeza da caixa d'água amanhã às 8h. Evite desperdício."
              className="chalk-input w-full px-3 py-2 text-sm"
              rows={2}
            />
            {noticeSavedMsg && (
              <p className="text-xs text-emerald-300">{noticeSavedMsg}</p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await updateCondoField({
                    noticeBoard: noticeText.trim().slice(0, 200),
                    noticeUpdatedAt: today,
                  });
                  setNoticeSavedMsg("Recado publicado na Home dos moradores!");
                  setTimeout(() => setNoticeSavedMsg(""), 2500);
                }}
                className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-xs cursor-pointer"
              >
                Publicar Recado
              </button>
              {condo.noticeBoard && (
                <button
                  type="button"
                  onClick={async () => {
                    setNoticeText("");
                    await updateCondoField({
                      noticeBoard: "",
                      noticeUpdatedAt: "",
                    });
                    setNoticeSavedMsg("Recado removido.");
                    setTimeout(() => setNoticeSavedMsg(""), 2500);
                  }}
                  className="rounded-xl bg-white/10 text-[#f4f7f2] font-bold px-4 py-2 text-xs cursor-pointer"
                >
                  Limpar Recado
                </button>
              )}
            </div>
          </div>

          {/* Publicar Documentos Oficiais */}
          <form
            onSubmit={handlePublishOfficialDoc}
            className="chalk-card p-4 space-y-3"
          >
            <h3 className="font-bold text-[#f4f7f2] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#f4d35e]" />
              Regimento, Eleição, Planta (gerados automaticamente) Quer alterar?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={docCategory}
                onChange={(e) =>
                  setDocCategory(e.target.value as OfficialDocCategory)
                }
                className="chalk-input px-3 py-2 text-sm"
              >
                {OFFICIAL_DOC_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Subtítulo (opcional)"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Descrição curta (opcional)"
              value={docDesc}
              onChange={(e) => setDocDesc(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
            />
            <input
              type="file"
              accept=".pdf,image/*,.txt,.doc,.docx"
              onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              className="text-xs text-[#c2d4c8] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#26533e] file:text-[#f4d35e] file:font-bold cursor-pointer"
            />
            {docMsg && <p className="text-xs text-[#f4d35e]">{docMsg}</p>}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const tpl = buildOfficialDocTemplate(
                    docCategory,
                    condo,
                    condoApts.filter((a) => !a.hidden)
                  );
                  downloadTextFile(tpl.filename, tpl.content);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#26533e] text-[#f4d35e] border border-[#f4d35e]/30 font-bold px-4 py-2 text-sm cursor-pointer hover:brightness-110"
              >
                <Download className="w-4 h-4" />
                Baixar Modelo
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-sm cursor-pointer"
              >
                Publicar Documento
              </button>
            </div>
            {condoDocs.filter((d) => d.category !== "despesa_nota").length >
              0 && (
              <div className="pt-2 border-t border-white/10 space-y-1.5">
                <p className="text-[11px] font-bold text-[#f4d35e]">
                  Documentos publicados (histórico protegido, sem exclusão):
                </p>
                <div className="max-h-36 overflow-y-auto pr-1 space-y-1.5">
                  {condoDocs
                    .filter((d) => d.category !== "despesa_nota")
                    .map((d) => (
                      <div
                        key={d.id}
                        className="text-[11px] text-[#c2d4c8] flex items-center justify-between gap-2 bg-[#142d21] px-2.5 py-1.5 rounded-lg"
                      >
                        <span className="truncate font-semibold text-[#f4f7f2]">
                          {d.title}
                        </span>
                        <span className="shrink-0">
                          Última alteração: {d.updatedAt || d.uploadedAt}
                          {d.history && d.history.length > 0
                            ? ` (${d.history.length + 1} versões)`
                            : ""}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </form>

          {/* Modelo do Texto de Convite e Link Direto */}
          <div className="chalk-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-[#f4f7f2] flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-[#f4d35e]" />
                Texto para Convidar Moradores
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `${originUrl}/?condo=${condo.number}`
                    );
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 2000);
                  }}
                  className="flex items-center gap-1 rounded-lg bg-[#26533e] text-[#f4d35e] px-3 py-1.5 text-xs font-bold cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {copiedLink ? "Link Copiado!" : "Copiar Link"}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(inviteLetter)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 rounded-lg bg-[#25D366] text-[#0b2617] px-3 py-1.5 text-xs font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(inviteLetter);
                    setCopiedLetter(true);
                    setTimeout(() => setCopiedLetter(false), 2000);
                  }}
                  className="flex items-center gap-1 rounded-lg bg-[#f4d35e] text-[#183628] px-3 py-1.5 text-xs font-bold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedLetter ? "Copiado!" : "Copiar Texto"}
                </button>
              </div>
            </div>
            <pre className="whitespace-pre-wrap text-xs bg-[#142d21] p-3 rounded-xl border border-white/10 text-[#c2d4c8] font-sans leading-relaxed">
              {inviteLetter}
            </pre>
          </div>

          {/* Apartamentos */}
          <div className="chalk-card p-4 space-y-3">
            <div>
              <h3 className="font-bold text-[#f4f7f2]">
                Apartamentos, Proprietários e Residentes
              </h3>
              <p className="text-[11px] text-[#c2d4c8]">
                Você pode cadastrar apenas o Número do Apartamento (o próprio
                morador preenche os dados no Primeiro Acesso) e nunca é
                permitido deletar uma unidade.
              </p>
            </div>

            <form
              onSubmit={handleAddApartment}
              className="grid grid-cols-1 sm:grid-cols-2 gap-2"
            >
              <input
                type="text"
                placeholder="Nº Apto (ex: 101)"
                value={aptNumber}
                onChange={(e) => setAptNumber(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <select
                value={residentType}
                onChange={(e) =>
                  setResidentType(
                    e.target.value as "proprietario" | "inquilino"
                  )
                }
                className="chalk-input px-3 py-2 text-sm font-semibold"
              >
                <option value="proprietario">Quem mora: Proprietário</option>
                <option value="inquilino">Quem mora: Inquilino</option>
              </select>

              <div className="sm:col-span-2 bg-[#142d21] p-3 rounded-xl border border-white/10 space-y-2">
                <p className="text-[11px] font-bold text-emerald-300">
                  Dados do Proprietário (sempre registrado na unidade):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Nome do Proprietário"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="chalk-input px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="CPF do Proprietário"
                    value={ownerCpf}
                    onChange={(e) => setOwnerCpf(e.target.value)}
                    className="chalk-input px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Telefone/WhatsApp Prop."
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    className="chalk-input px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              {residentType === "inquilino" && (
                <div className="sm:col-span-2 bg-[#142d21] p-3 rounded-xl border border-sky-400/20 space-y-2">
                  <p className="text-[11px] font-bold text-sky-300">
                    Dados do Inquilino (quem mora e acessa o app):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Nome do Inquilino"
                      value={residentName}
                      onChange={(e) => setResidentName(e.target.value)}
                      className="chalk-input px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="CPF do Inquilino"
                      value={residentCpf}
                      onChange={(e) => setResidentCpf(e.target.value)}
                      className="chalk-input px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              )}

              <input
                type="email"
                placeholder={
                  residentType === "inquilino"
                    ? "E-mail do Inquilino"
                    : "E-mail do Proprietário"
                }
                value={residentEmail}
                onChange={(e) => setResidentEmail(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="password"
                placeholder="Senha inicial de acesso (mín. 6)"
                value={residentPassword}
                onChange={(e) => setResidentPassword(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <div className="sm:col-span-2 bg-[#142d21] p-3 rounded-xl border border-white/10 space-y-2">
                <p className="text-[11px] font-bold text-[#f4d35e]">
                  Pendência / Débito inicial deste apartamento (opcional):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Ex: Pintura saldo anterior"
                    value={initDebtTitle}
                    onChange={(e) => setInitDebtTitle(e.target.value)}
                    className="chalk-input px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Valor (R$)"
                    value={initDebtAmount}
                    onChange={(e) => setInitDebtAmount(e.target.value)}
                    className="chalk-input px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="date"
                    value={initDebtDueDate}
                    onChange={(e) => setInitDebtDueDate(e.target.value)}
                    className="chalk-input px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
              {aptMsg && (
                <p className="sm:col-span-2 text-xs text-[#f4d35e]">{aptMsg}</p>
              )}
              <button
                type="submit"
                className="sm:col-span-2 flex items-center justify-center gap-1 rounded-xl bg-[#f4d35e] text-[#183628] font-bold py-2 text-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Adicionar Apartamento
              </button>
            </form>

            <div className="space-y-2 pt-2">
              {condoApts.map((a) => {
                const isTenant = a.residentType === "inquilino";
                const isOccupied = Boolean(a.activated || a.residentEmail);
                return (
                  <div
                    key={a.id}
                    className={`p-2.5 rounded-xl bg-[#142d21] border border-white/10 text-xs space-y-2 ${
                      a.hidden ? "opacity-50" : ""
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-[#f4d35e]">
                            Apto {a.number}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                              isOccupied
                                ? isTenant
                                  ? "bg-sky-500/20 text-sky-300"
                                  : "bg-emerald-500/20 text-emerald-300"
                                : "bg-amber-400/20 text-amber-200"
                            }`}
                          >
                            {isOccupied
                              ? isTenant
                                ? "Inquilino"
                                : "Proprietário"
                              : "Aguardando 1º Acesso"}
                          </span>
                          {a.residentName && (
                            <span className="font-semibold text-[#f4f7f2]">
                              {a.residentName}
                            </span>
                          )}
                        </div>
                        {a.ownerName && (
                          <p className="text-[11px] text-[#c2d4c8]">
                            Prop: {a.ownerName}
                            {a.ownerCpf ? ` • CPF: ${a.ownerCpf}` : ""}
                            {a.ownerPhone ? ` • Tel: ${a.ownerPhone}` : ""}
                          </p>
                        )}
                        {a.termsAcceptedAt && (
                          <p className="text-[10px] text-emerald-300/80">
                            Termos aceitos em {a.termsAcceptedAt}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isOccupied && (
                          <button
                            type="button"
                            onClick={() => {
                              setReleasingAptId(
                                releasingAptId === a.id ? null : a.id
                              );
                              setReleaseReason("");
                            }}
                            className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-300 font-bold cursor-pointer"
                          >
                            Corrigir Ocupação
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAptId(
                              editingAptId === a.id ? null : a.id
                            );
                            setEditResidentType(
                              a.residentType || "proprietario"
                            );
                            setEditOwnerName(a.ownerName);
                            setEditOwnerCpf(a.ownerCpf || "");
                            setEditOwnerPhone(a.ownerPhone || "");
                            setEditResidentName(a.residentName);
                            setEditResidentCpf(a.residentCpf || "");
                            setEditResidentEmail(a.residentEmail || "");
                          }}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 text-[#f4d35e] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" /> Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleHideApt(a.id, a.hidden)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[#f4f7f2] cursor-pointer"
                        >
                          {a.hidden ? (
                            <>
                              <Eye className="w-3.5 h-3.5" /> Mostrar
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" /> Esconder
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {releasingAptId === a.id && (
                      <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-400/30 space-y-2">
                        <p className="text-[11px] font-bold text-rose-300">
                          Liberar ocupação errada do Apto {a.number} (fica
                          registrado no histórico):
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={releaseReason}
                            onChange={(e) => setReleaseReason(e.target.value)}
                            placeholder="Motivo (ex: Morador do 102 ocupou por erro)"
                            className="chalk-input flex-1 px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            disabled={!releaseReason.trim()}
                            onClick={async () => {
                              const prevHistory = a.occupationHistory || [];
                              await updateApartmentInDb(a.id, {
                                activated: false,
                                residentEmail: "",
                                residentName: "",
                                residentCpf: "",
                                ownerName: "",
                                ownerCpf: "",
                                ownerPhone: "",
                                termsAcceptedAt: "",
                                occupationHistory: [
                                  ...prevHistory,
                                  {
                                    previousResident:
                                      a.residentName || a.ownerName || "---",
                                    previousEmail: a.residentEmail || "---",
                                    reason: releaseReason.trim(),
                                    date: new Date().toLocaleString("pt-BR"),
                                  },
                                ],
                              });
                              setReleasingAptId(null);
                              setReleaseReason("");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-500 text-white font-bold cursor-pointer disabled:opacity-40"
                          >
                            Confirmar Liberação
                          </button>
                        </div>
                      </div>
                    )}

                    {a.occupationHistory && a.occupationHistory.length > 0 && (
                      <div className="bg-black/20 rounded-lg p-2 space-y-1 max-h-24 overflow-y-auto text-[10px] text-[#c2d4c8]">
                        <p className="font-bold text-[#f4d35e]">
                          Histórico de correções de ocupação:
                        </p>
                        {a.occupationHistory
                          .slice()
                          .reverse()
                          .map((h, idx) => (
                            <p key={idx}>
                              • {h.date}: liberado de {h.previousResident} (
                              {h.previousEmail}) — Motivo: {h.reason}
                            </p>
                          ))}
                      </div>
                    )}
                    {editingAptId === a.id && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-white/10">
                        <select
                          value={editResidentType}
                          onChange={(e) =>
                            setEditResidentType(
                              e.target.value as "proprietario" | "inquilino"
                            )
                          }
                          className="chalk-input px-2.5 py-1.5 text-xs sm:col-span-2"
                        >
                          <option value="proprietario">
                            Quem mora: Proprietário
                          </option>
                          <option value="inquilino">
                            Quem mora: Inquilino
                          </option>
                        </select>
                        <input
                          type="text"
                          value={editOwnerName}
                          onChange={(e) => setEditOwnerName(e.target.value)}
                          placeholder="Proprietário"
                          className="chalk-input px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={editOwnerCpf}
                          onChange={(e) => setEditOwnerCpf(e.target.value)}
                          placeholder="CPF Proprietário"
                          className="chalk-input px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={editOwnerPhone}
                          onChange={(e) => setEditOwnerPhone(e.target.value)}
                          placeholder="Tel. Proprietário"
                          className="chalk-input px-2.5 py-1.5 text-xs"
                        />
                        {editResidentType === "inquilino" && (
                          <>
                            <input
                              type="text"
                              value={editResidentName}
                              onChange={(e) =>
                                setEditResidentName(e.target.value)
                              }
                              placeholder="Nome Inquilino"
                              className="chalk-input px-2.5 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              value={editResidentCpf}
                              onChange={(e) =>
                                setEditResidentCpf(e.target.value)
                              }
                              placeholder="CPF Inquilino"
                              className="chalk-input px-2.5 py-1.5 text-xs"
                            />
                          </>
                        )}
                        <input
                          type="email"
                          value={editResidentEmail}
                          onChange={(e) => setEditResidentEmail(e.target.value)}
                          placeholder="E-mail de acesso"
                          className="chalk-input px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            const finalOwner =
                              editOwnerName.trim() || a.ownerName;
                            const finalResident =
                              editResidentType === "proprietario"
                                ? finalOwner
                                : editResidentName.trim() || a.residentName;
                            await updateApartmentInDb(a.id, {
                              residentType: editResidentType,
                              ownerName: finalOwner,
                              ownerCpf: editOwnerCpf.trim(),
                              ownerPhone: editOwnerPhone.trim(),
                              residentName: finalResident,
                              residentCpf:
                                editResidentType === "proprietario"
                                  ? editOwnerCpf.trim()
                                  : editResidentCpf.trim(),
                              residentEmail: editResidentEmail
                                .trim()
                                .toLowerCase(),
                            });
                            setEditingAptId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#f4d35e] text-[#183628] font-bold cursor-pointer sm:col-span-2"
                        >
                          Salvar Alterações
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* FINANCEIRO */}
      {activeTab === "financeiro" && (
        <div className="space-y-5">
          <MonthlyCashSummary
            payments={condoPayments}
            expenses={condoExpenses}
            monthRef={currentMonthRef}
          />

          {/* Acordo / Débito Exclusivo por Apartamento */}
          <form
            onSubmit={handleCreateIndividualAgreement}
            className="chalk-card p-4 space-y-3"
          >
            <div>
              <h2 className="text-base font-extrabold text-[#f4f7f2]">
                Acordo / Débito Individual por Residente
              </h2>
              <p className="text-xs text-[#c2d4c8]">
                Gere um documento de acordo e divida em parcelas mensais
                exclusivas para um apartamento.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={indAptNumber}
                onChange={(e) => setIndAptNumber(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              >
                <option value="">Selecione o apartamento...</option>
                {condoApts
                  .filter((a) => !a.hidden)
                  .map((a) => (
                    <option key={a.id} value={a.number}>
                      Apto {a.number} — {a.residentName}
                    </option>
                  ))}
              </select>
              <input
                type="text"
                placeholder="Motivo (ex: Pintura do prédio)"
                value={indTitle}
                onChange={(e) => setIndTitle(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Valor total (R$)"
                value={indTotalAmount}
                onChange={(e) => setIndTotalAmount(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  max={24}
                  placeholder="Parcelas"
                  value={indInstallments}
                  onChange={(e) => setIndInstallments(e.target.value)}
                  className="chalk-input px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  value={indFirstDueDate}
                  onChange={(e) => setIndFirstDueDate(e.target.value)}
                  className="chalk-input px-3 py-2 text-sm"
                />
              </div>
            </div>
            {parseFloat(indTotalAmount) > 0 && (
              <p className="text-xs text-[#f4d35e] font-bold">
                Prévia: {Math.max(1, parseInt(indInstallments, 10) || 1)}x de R${" "}
                {(
                  parseFloat(indTotalAmount) /
                  Math.max(1, parseInt(indInstallments, 10) || 1)
                ).toFixed(2)}
              </p>
            )}
            <textarea
              placeholder="Detalhes do acordo combinado entre Síndico e Residente (ex: pagamento todo dia 10 via Pix...)"
              value={indTerms}
              onChange={(e) => setIndTerms(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
              rows={2}
            />
            {indMsg && <p className="text-xs text-emerald-300">{indMsg}</p>}
            <button
              type="submit"
              className="rounded-xl bg-[#f4d35e] text-[#183628] font-extrabold px-4 py-2 text-sm cursor-pointer"
            >
              Gerar Acordo e Parcelas
            </button>

            {condoAgreements.length > 0 && (
              <div className="pt-2 border-t border-white/10 space-y-2">
                <p className="text-xs font-bold text-[#f4d35e]">
                  Documentos de Acordo Firmados:
                </p>
                {condoAgreements.map((agr) => (
                  <div
                    key={agr.id}
                    className="chalk-card-soft p-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#f4f7f2]">
                        Apto {agr.apartmentNumber} ({agr.residentName}) —{" "}
                        {agr.title}
                      </p>
                      <p className="text-[#c2d4c8]">
                        R$ {agr.totalAmount.toFixed(2)} em {agr.installments}x •{" "}
                        {agr.residentAcceptedAt
                          ? `Aceito em ${agr.residentAcceptedAt}`
                          : "Aguardando aceite do residente"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        downloadTextFile(
                          `acordo-apto-${agr.apartmentNumber}.txt`,
                          buildAgreementDocumentText(agr, condo)
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#26533e] text-[#f4d35e] font-bold cursor-pointer shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" /> Baixar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </form>

          <form onSubmit={handleAddExtraFee} className="chalk-card p-4 space-y-3">
            <h2 className="text-base font-extrabold text-[#f4f7f2]">
              Lançar Taxa Extra para Todos os Aptos
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Descrição da taxa extra"
                value={extraTitle}
                onChange={(e) => setExtraTitle(e.target.value)}
                className="chalk-input sm:col-span-2 px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Valor (R$)"
                value={extraAmount}
                onChange={(e) => setExtraAmount(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-sm cursor-pointer"
            >
              Publicar Taxa Extra
            </button>
          </form>

          <form onSubmit={handleAddBudget} className="chalk-card p-4 space-y-3">
            <h2 className="text-base font-extrabold text-[#f4f7f2]">
              Publicar Orçamento para Votação Online
            </h2>
            <input
              type="text"
              placeholder="Título do orçamento"
              value={budgetTitle}
              onChange={(e) => setBudgetTitle(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
            />
            <textarea
              placeholder="Descrição (se não houver quórum nem contrários, fica aprovado)"
              value={budgetDesc}
              onChange={(e) => setBudgetDesc(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
              rows={2}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Valor total (R$)"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={budgetDeadline}
                onChange={(e) => setBudgetDeadline(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-emerald-400 text-[#142d21] font-bold px-4 py-2 text-sm cursor-pointer"
            >
              Abrir Votação
            </button>
          </form>

          {condoBudgets.length > 0 && (
            <div className="chalk-card p-4 space-y-2.5">
              <h3 className="text-sm font-extrabold text-[#f4d35e]">
                Orçamentos Publicados (Placar em Tempo Real)
              </h3>
              <div className="space-y-2">
                {condoBudgets.map((b) => {
                  const autoApproved =
                    b.status === "aberto" &&
                    b.deadline < today &&
                    b.votesAgainst === 0;
                  return (
                    <div
                      key={b.id}
                      className="chalk-card-soft p-3 space-y-2 text-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-[#f4f7f2]">
                            {b.title} — R$ {b.amount.toFixed(2)}
                          </p>
                          <p className="text-[#c2d4c8]">
                            Prazo: {b.deadline} • A favor: {b.votesFor} | Contra:{" "}
                            {b.votesAgainst}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full font-bold self-start sm:self-center ${
                            autoApproved || b.status === "aprovado"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-[#26533e] text-[#f4d35e]"
                          }`}
                        >
                          {autoApproved || b.status === "aprovado"
                            ? "Aprovado"
                            : "Em votação"}
                        </span>
                      </div>
                      {b.againstReasons && b.againstReasons.length > 0 && (
                        <div className="bg-[#142d21] rounded-lg p-2 border border-white/10 space-y-1 max-h-28 overflow-y-auto text-[11px]">
                          <p className="font-bold text-rose-300">
                            Justificativas dos votos contrários:
                          </p>
                          {b.againstReasons.map((r, idx) => (
                            <p key={idx} className="text-[#c2d4c8]">
                              <strong className="text-[#f4f7f2]">
                                Apto {r.apartmentNumber} ({r.residentName}):
                              </strong>{" "}
                              {r.reason}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={handleAddExpense} className="chalk-card p-4 space-y-3">
            <h2 className="text-base font-extrabold text-[#f4f7f2] flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#f4d35e]" />
              Lançar Despesa / Recibo / Nota Fiscal
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Título da despesa"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                className="chalk-input sm:col-span-2 px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Valor (R$)"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Detalhes da nota/serviço"
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
            />
            <input
              type="file"
              accept=".pdf,image/*"
              onChange={(e) => setExpFile(e.target.files?.[0] || null)}
              className="text-xs text-[#c2d4c8] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#26533e] file:text-[#f4d35e] file:font-bold cursor-pointer"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-sm cursor-pointer"
            >
              Publicar Despesa
            </button>
          </form>

          {/* Assinatura do App Mínio (Pagamento ao Super Admin) */}
          {(() => {
            const cfg = state.platformConfig || {
              superAdminPixKey: state.superAdminPixKey || "",
              monthlyPlanPrice: 80,
              annualPlanPrice: 800,
              defaultDueDay: 10,
            };
            const isAnnual = condo.billingCycle === "anual";
            const planAmount = isAnnual
              ? cfg.annualPlanPrice
              : cfg.monthlyPlanPrice;
            const officialAmount = Number((planAmount * 1.3).toFixed(2));
            const sindicoCommission = Number(
              (officialAmount - planAmount).toFixed(2)
            );
            const trialDate =
              condo.trialEndsAt ||
              new Date(
                new Date(condo.createdAt || today).getTime() +
                  30 * 24 * 60 * 60 * 1000
              )
                .toISOString()
                .slice(0, 10);
            const periodKey = isAnnual ? today.slice(0, 4) : currentMonthRef;
            const dueStr = `${currentMonthRef}-${String(cfg.defaultDueDay).padStart(2, "0")}`;
            const currentInvoiceId = `inv-${condo.id}-${periodKey}`;
            const currentInvoice = myPlatformInvoices.find(
              (inv) => inv.id === currentInvoiceId || inv.monthRef === periodKey
            );

            const contractText = `COMUNICADO DE TRANSPARÊNCIA E ORGANIZAÇÃO — ${condo.name.toUpperCase()} (#${condo.number})

Prezados moradores e proprietários,
Para organizar as contas, cobranças via Pix, atas, assembleias e documentos oficiais do nosso condomínio com total transparência, estamos contratando a plataforma CMINIO.

• Plano selecionado: ${isAnnual ? "Anual" : "Mensal"}
• Valor oficial do sistema para o condomínio: R$ ${officialAmount.toFixed(2)} (${isAnnual ? "por ano" : "por mês"})
• 1º mês gratuito para implantação e testes de todos os moradores.

Com o CMINIO, cada morador acompanha em tempo real tudo o que entra e sai do caixa, vota em orçamentos e acessa todos os documentos oficiais diretamente pelo celular.

Atenciosamente,
${condo.sindicoName} — Síndico(a)`;

            return (
              <div className="chalk-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#f4f7f2]">
                    Assinatura do Aplicativo CMINIO (Pagamento ao Super Admin)
                  </h2>
                  <span className="px-2.5 py-1 rounded-full bg-[#26533e] text-[#f4d35e] text-xs font-extrabold uppercase">
                    Plano {condo.billingCycle}
                  </span>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-400/30 rounded-xl p-2.5 text-[11px] text-emerald-200">
                  <strong>1º mês ativo para testes até {trialDate}.</strong>{" "}
                  Realize abaixo o primeiro pagamento para ativar o{" "}
                  {isAnnual ? "ano" : "mês"} subsequente.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="chalk-card-soft p-2.5">
                    <p className="text-[#c2d4c8]">Valor Real (você paga)</p>
                    <p className="font-extrabold text-sm text-[#f4d35e]">
                      R$ {planAmount.toFixed(2)}
                    </p>
                    <p className="text-[10px] text-[#c2d4c8]">
                      Vencimento dia {cfg.defaultDueDay}
                    </p>
                  </div>
                  <div className="chalk-card-soft p-2.5">
                    <p className="text-[#c2d4c8]">
                      Valor Oficial (+30% Residentes)
                    </p>
                    <p className="font-extrabold text-sm text-[#f4f7f2]">
                      R$ {officialAmount.toFixed(2)}
                    </p>
                    <p className="text-[10px] text-[#c2d4c8]">
                      Apresentado ao condomínio
                    </p>
                  </div>
                  <div className="chalk-card-soft p-2.5 border border-emerald-400/20">
                    <p className="text-[#c2d4c8]">Sua Comissão (30%)</p>
                    <p className="font-extrabold text-sm text-emerald-300">
                      R$ {sindicoCommission.toFixed(2)}
                    </p>
                    <p className="text-[10px] text-[#c2d4c8]">
                      Diferença que fica com você
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#142d21] p-3 rounded-xl border border-white/10">
                  <div className="text-xs text-[#c2d4c8]">
                    Apresente o sistema aos moradores com o{" "}
                    <strong className="text-[#f4f7f2]">
                      Valor Oficial (R$ {officialAmount.toFixed(2)})
                    </strong>
                    :
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(contractText);
                      setCopiedContractText(true);
                      setTimeout(() => setCopiedContractText(false), 2500);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#26533e] text-[#f4d35e] border border-[#f4d35e]/30 px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedContractText
                      ? "Texto de Contratação Copiado!"
                      : "Copiar Texto de Contratação"}
                  </button>
                </div>

                <div className="bg-[#142d21] p-3 rounded-xl border border-white/10 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#c2d4c8]">
                      Chave Pix do Super Admin:
                    </p>
                    <code className="text-xs font-mono font-bold text-[#f4d35e] truncate block">
                      {cfg.superAdminPixKey ||
                        "Ainda não cadastrada pelo Admin"}
                    </code>
                  </div>
                  {cfg.superAdminPixKey && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(cfg.superAdminPixKey);
                        setCopiedAdminPix(true);
                        setTimeout(() => setCopiedAdminPix(false), 2000);
                      }}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-[#f4d35e] text-[#183628] text-xs font-bold cursor-pointer"
                    >
                      {copiedAdminPix ? "Copiado!" : "Copiar Pix"}
                    </button>
                  )}
                </div>

                {/* Pagamento do período atual (sem duplicidade) */}
                <div className="chalk-card-soft p-3 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#f4f7f2]">
                      Período Atual ({periodKey}) — R$ {planAmount.toFixed(2)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold ${
                        currentInvoice?.status === "pago"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-400/20 text-amber-200"
                      }`}
                    >
                      {currentInvoice?.status === "pago"
                        ? "Pago"
                        : currentInvoice?.receiptText
                          ? "Aguardando confirmação"
                          : "Pendente"}
                    </span>
                  </div>

                  {currentInvoice?.receiptText && (
                    <p className="text-[11px] text-[#f4d35e]">
                      Comprovante enviado: {currentInvoice.receiptText}
                    </p>
                  )}

                  {currentInvoice?.status !== "pago" && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Código/comprovante do Pix"
                        value={platformReceipt}
                        onChange={(e) => setPlatformReceipt(e.target.value)}
                        className="chalk-input flex-1 px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!platformReceipt.trim()) return;
                          if (currentInvoice) {
                            await updatePlatformInvoiceInDb(
                              currentInvoice.id,
                              {
                                receiptText: platformReceipt.trim(),
                                paidAt: today,
                              }
                            );
                          } else {
                            await createPlatformInvoiceInDb({
                              id: currentInvoiceId,
                              condoId: condo.id,
                              condoNumber: condo.number,
                              condoName: condo.name,
                              monthRef: periodKey,
                              billingCycle: condo.billingCycle,
                              dueDate: dueStr,
                              amount: planAmount,
                              status: "pendente",
                              receiptText: platformReceipt.trim(),
                              paidAt: today,
                            });
                          }
                          setPlatformReceipt("");
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-400 text-[#142d21] font-bold cursor-pointer"
                      >
                        Informar Pix
                      </button>
                    </div>
                  )}
                </div>

                {myPlatformInvoices.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-white/10">
                    <p className="text-[11px] font-bold text-[#c2d4c8]">
                      Histórico de Pagamentos do App:
                    </p>
                    {myPlatformInvoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between text-[11px] text-[#c2d4c8]"
                      >
                        <span>
                          {inv.monthRef} — R$ {inv.amount.toFixed(2)}
                        </span>
                        <span
                          className={
                            inv.status === "pago"
                              ? "text-emerald-300 font-bold"
                              : "text-amber-200"
                          }
                        >
                          {inv.status === "pago"
                            ? `Pago (${inv.confirmedAt || inv.paidAt || ""})`
                            : "Pendente"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* EVENTOS + ANEXAR ATA E ÁUDIO */}
      {activeTab === "eventos" && (
        <div className="space-y-4">
          <form onSubmit={handleAddEvent} className="chalk-card p-4 space-y-3">
            <h2 className="text-base font-extrabold text-[#f4f7f2]">
              Criar Evento ou Assembleia
            </h2>
            <input
              type="text"
              placeholder="Título do evento"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Data e hora (ex: 2027-01-12 19:30)"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
            />
            <textarea
              placeholder="Pauta / descrição"
              value={eventDesc}
              onChange={(e) => setEventDesc(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
              rows={2}
            />
            <label className="flex items-center gap-2 text-xs text-[#f4d35e] font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={eventMandatory}
                onChange={(e) => setEventMandatory(e.target.checked)}
              />
              Assembleia Constituinte / Obrigatória
            </label>
            <button
              type="submit"
              className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-sm cursor-pointer"
            >
              Publicar Evento
            </button>
          </form>

          {condoEvents.map((ev) => {
            const acks = ev.acknowledgedBy || [];
            const activeApts = condoApts.filter((a) => !a.hidden);

            return (
              <div key={ev.id} className="chalk-card p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm text-[#f4f7f2]">
                    {ev.title}
                  </h3>
                  <span className="text-xs text-[#f4d35e]">{ev.date}</span>
                </div>
                <p className="text-xs text-[#c2d4c8]">
                  Sinalizações de ciência: {acks.length} • Presenças
                  confirmadas no dia: {ev.attendees.length}
                </p>

                {/* Lista de Sinalizações de Ciência + Confirmação de Presença */}
                <div className="bg-[#142d21] rounded-xl p-3 border border-white/10 space-y-2">
                  <p className="text-[11px] font-bold text-[#f4d35e]">
                    Sinalizações de Ciência e Lista de Presença (Síndico
                    confirma no dia):
                  </p>
                  {acks.length === 0 && activeApts.length === 0 && (
                    <p className="text-xs text-[#c2d4c8]">
                      Nenhuma sinalização de ciência recebida ainda.
                    </p>
                  )}

                  <div className="space-y-1.5">
                    {acks.map((ack) => {
                      const label = `Apt ${ack.apartmentNumber} - ${ack.name}`;
                      const present = ev.attendees.includes(label);
                      return (
                        <div
                          key={ack.uid}
                          className="flex items-center justify-between gap-2 text-xs bg-[#204634]/70 px-2.5 py-1.5 rounded-lg"
                        >
                          <div>
                            <span className="font-bold text-[#f4f7f2]">
                              Apto {ack.apartmentNumber} — {ack.name}
                            </span>
                            <span className="block text-[10px] text-[#c2d4c8]">
                              Ciência em {ack.at}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleSindicoPresence(
                                ev.id,
                                ev.attendees,
                                label
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer shrink-0 ${
                              present
                                ? "bg-emerald-400 text-[#142d21]"
                                : "bg-white/10 text-[#f4d35e]"
                            }`}
                          >
                            {present
                              ? "Presença Confirmada"
                              : "Confirmar Presença"}
                          </button>
                        </div>
                      );
                    })}

                    {activeApts
                      .filter(
                        (a) =>
                          !acks.some(
                            (ack) => ack.apartmentNumber === a.number
                          )
                      )
                      .map((a) => {
                        const label = `Apt ${a.number} - ${a.residentName}`;
                        const present = ev.attendees.includes(label);
                        return (
                          <div
                            key={a.id}
                            className="flex items-center justify-between gap-2 text-xs bg-white/5 px-2.5 py-1.5 rounded-lg"
                          >
                            <div>
                              <span className="font-semibold text-[#c2d4c8]">
                                Apto {a.number} — {a.residentName}
                              </span>
                              <span className="block text-[10px] text-[#c2d4c8]/70">
                                Sem sinalização prévia de ciência
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleSindicoPresence(
                                  ev.id,
                                  ev.attendees,
                                  label
                                )
                              }
                              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer shrink-0 ${
                                present
                                  ? "bg-emerald-400 text-[#142d21]"
                                  : "bg-white/10 text-[#c2d4c8]"
                              }`}
                            >
                              {present
                                ? "Presença Confirmada"
                                : "Confirmar Presença"}
                            </button>
                          </div>
                        );
                      })}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#26533e] text-xs font-bold text-[#f4d35e] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {ev.minutesLabel ? `Ata: ${ev.minutesLabel}` : "Anexar Ata"}
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleEventAttachment(ev.id, "minutes", f);
                      }}
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#26533e] text-xs font-bold text-emerald-300 cursor-pointer">
                    <Volume2 className="w-3.5 h-3.5" />
                    {ev.audioLabel
                      ? `Áudio: ${ev.audioLabel}`
                      : "Anexar Áudio"}
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleEventAttachment(ev.id, "audio", f);
                      }}
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PLANEJAMENTO */}
      {activeTab === "planos" && (
        <div className="space-y-4">
          <form onSubmit={handleAddNote} className="chalk-card p-4 space-y-3">
            <h2 className="text-base font-extrabold text-[#f4f7f2]">
              Planejamento do Síndico (Metas e Datas)
            </h2>
            <input
              type="text"
              placeholder="Meta ou plano"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
            />
            <textarea
              placeholder="Anotações livres..."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
              rows={2}
            />
            <div className="flex gap-2">
              <input
                type="date"
                value={noteDate}
                onChange={(e) => setNoteDate(e.target.value)}
                className="chalk-input flex-1 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-sm cursor-pointer"
              >
                Salvar Plano
              </button>
            </div>
          </form>

          {condoNotes.map((n) => (
            <div
              key={n.id}
              className={`chalk-card p-4 flex items-start justify-between gap-3 ${
                n.done ? "opacity-60" : ""
              }`}
            >
              <div className="space-y-1">
                <h3
                  className={`font-bold text-sm text-[#f4f7f2] ${
                    n.done ? "line-through" : ""
                  }`}
                >
                  {n.title}
                </h3>
                {n.goalDate && (
                  <span className="inline-block text-xs text-[#f4d35e]">
                    Meta: {n.goalDate}
                  </span>
                )}
                <p className="text-xs text-[#c2d4c8]">{n.content}</p>
              </div>
              <button
                type="button"
                onClick={() => updateNoteInDb(n.id, { done: !n.done })}
                className={`shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  n.done
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-white/10 text-[#f4f7f2]"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {n.done ? "Concluído" : "Concluir"}
              </button>
            </div>
          ))}

          {/* Ocorrências Registradas pelos Moradores */}
          <div className="chalk-card p-4 space-y-3">
            <h3 className="text-base font-extrabold text-[#f4f7f2] flex items-center gap-2">
              <MessageSquareWarning className="w-5 h-5 text-[#f4d35e]" />
              Ocorrências dos Moradores
            </h3>
            {condoOccurrences.length === 0 ? (
              <p className="text-xs text-[#c2d4c8]">
                Nenhuma ocorrência registrada pelos moradores até o momento.
              </p>
            ) : (
              <div className="space-y-2">
                {condoOccurrences.map((occ) => (
                  <div
                    key={occ.id}
                    className="chalk-card-soft p-3 flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="px-2 py-0.5 rounded-full bg-[#26533e] text-[#f4d35e] font-bold">
                        Apto {occ.apartmentNumber}
                      </span>{" "}
                      <span className="font-bold text-[#f4f7f2]">
                        {occ.residentName}
                      </span>
                      <p className="font-bold text-sm text-[#f4f7f2] mt-1">
                        {occ.title}
                      </p>
                      {occ.description && (
                        <p className="text-[#c2d4c8] mt-0.5">
                          {occ.description}
                        </p>
                      )}
                      <p className="text-[10px] text-[#c2d4c8] mt-1">
                        Aberta em {occ.createdAt}
                        {occ.resolvedAt ? ` • Resolvida em ${occ.resolvedAt}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateOccurrenceInDb(occ.id, {
                          status:
                            occ.status === "resolvida" ? "aberta" : "resolvida",
                          resolvedAt:
                            occ.status === "resolvida" ? undefined : today,
                        })
                      }
                      className={`shrink-0 px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                        occ.status === "resolvida"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-[#f4d35e] text-[#183628]"
                      }`}
                    >
                      {occ.status === "resolvida"
                        ? "Resolvida"
                        : "Marcar Resolvida"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </InstagramShell>
  );
}
