"use client";

import React, { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Copy,
  FileText,
  Home,
  Receipt,
  User,
  Volume2,
  AlertTriangle,
  Clock,
  ThumbsUp,
  ThumbsDown,
  QrCode,
  Megaphone,
  MessageSquareWarning,
  Download,
} from "lucide-react";
import { InstagramShell, NavItem } from "@/components/InstagramShell";
import { MonthlyCashSummary } from "@/components/MonthlyCashSummary";
import { MinioState } from "@/lib/demo-store";
import {
  buildAgreementDocumentText,
  buildOfficialDocTemplate,
  downloadTextFile,
  OFFICIAL_DOC_LABELS,
  OFFICIAL_DOC_OPTIONS,
} from "@/lib/doc-templates";
import {
  createOccurrenceInDb,
  updateAgreementInDb,
  updateBudgetInDb,
  updateEventInDb,
  updatePaymentInDb,
  uploadCondoFile,
} from "@/lib/firestore-service";
import {
  BudgetProposal,
  CondoEvent,
  Condominium,
  OfficialDocCategory,
  PaymentRecord,
  UserProfile,
} from "@/types/minio";

interface ResidentPanelProps {
  user: UserProfile;
  condo: Condominium;
  state: MinioState;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onLogout: () => void;
}

export function ResidentPanel({
  user,
  condo,
  state,
  activeTab: controlledTab,
  onTabChange,
  onLogout,
}: ResidentPanelProps) {
  const [internalTab, setInternalTab] = useState("home");
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: string) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(
    null
  );
  const [viewingReceipt, setViewingReceipt] = useState<PaymentRecord | null>(
    null
  );
  const [receiptCode, setReceiptCode] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploadingPix, setUploadingPix] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);
  const [occTitle, setOccTitle] = useState("");
  const [occDesc, setOccDesc] = useState("");
  const [occMsg, setOccMsg] = useState("");
  const [againstBudget, setAgainstBudget] = useState<BudgetProposal | null>(
    null
  );
  const [againstReason, setAgainstReason] = useState("");

  const navItems: NavItem[] = [
    { id: "home", label: "Home", icon: <Home className="w-5 h-5" /> },
    { id: "conta", label: "Conta", icon: <User className="w-5 h-5" /> },
    {
      id: "eventos",
      label: "Eventos",
      icon: <CalendarDays className="w-5 h-5" />,
    },
    {
      id: "despesas",
      label: "Despesas",
      icon: <Receipt className="w-5 h-5" />,
    },
    {
      id: "estatuto",
      label: "Estatuto",
      icon: <FileText className="w-5 h-5" />,
    },
  ];

  const today = new Date().toISOString().slice(0, 10);
  const currentMonthRef = today.slice(0, 7);

  const condoPayments = state.payments.filter(
    (p) => p.condoId === condo.id && p.type !== "taxa_app"
  );
  const myPayments = condoPayments.filter(
    (p) => p.apartmentNumber === (user.apartmentNumber || "101")
  );
  const myOccurrences = (state.occurrences || []).filter(
    (o) =>
      o.condoId === condo.id &&
      o.apartmentNumber === (user.apartmentNumber || "101")
  );
  const myAgreements = (state.agreements || []).filter(
    (a) =>
      a.condoId === condo.id &&
      a.apartmentNumber === (user.apartmentNumber || "101")
  );
  const condoEvents = state.events.filter((e) => e.condoId === condo.id);
  const condoDocs = state.documents.filter((d) => d.condoId === condo.id);
  const expenses = condoDocs.filter((d) => d.category === "despesa_nota");
  const officialDocs = condoDocs.filter((d) => d.category !== "despesa_nota");
  const condoBudgets = state.budgets.filter((b) => b.condoId === condo.id);

  function handleCopyPix() {
    navigator.clipboard?.writeText(condo.pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2000);
  }

  async function handleRegisterPixPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPayment) return;
    setUploadingPix(true);
    try {
      let fileUrl = selectedPayment.pixReceiptFileUrl;
      if (receiptFile) {
        try {
          fileUrl = await uploadCondoFile(
            `condos/${condo.id}/receipts/${selectedPayment.id}-${receiptFile.name}`,
            receiptFile
          );
        } catch {
          fileUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve(
                typeof reader.result === "string" ? reader.result : ""
              );
            reader.readAsDataURL(receiptFile);
          });
        }
      }

      const code =
        receiptCode.trim() ||
        `PIX-${Date.now().toString().slice(-6)}-APTO${user.apartmentNumber || "101"}`;

      await updatePaymentInDb(selectedPayment.id, {
        pixReceiptText: code,
        ...(fileUrl ? { pixReceiptFileUrl: fileUrl } : {}),
        pixPaidAt: today,
      });
      setReceiptCode("");
      setReceiptFile(null);
      setSelectedPayment(null);
    } finally {
      setUploadingPix(false);
    }
  }

  async function handleToggleAcknowledgement(ev: CondoEvent) {
    const current = ev.acknowledgedBy || [];
    const exists = current.some((a) => a.uid === user.uid);
    const updated = exists
      ? current.filter((a) => a.uid !== user.uid)
      : [
          ...current,
          {
            uid: user.uid,
            name: user.name,
            apartmentNumber: user.apartmentNumber || "101",
            at: new Date().toLocaleString("pt-BR"),
          },
        ];
    await updateEventInDb(ev.id, { acknowledgedBy: updated });
  }

  async function handleVoteBudget(
    budget: BudgetProposal,
    vote: "for" | "against",
    reason?: string
  ) {
    const voterKey = user.uid;
    const currentVotes = budget.votedBy || {};
    if (currentVotes[voterKey]) return;

    const nextReasons =
      vote === "against" && reason
        ? [
            ...(budget.againstReasons || []),
            {
              uid: user.uid,
              apartmentNumber: user.apartmentNumber || "101",
              residentName: user.name,
              reason: reason.trim(),
              at: new Date().toLocaleString("pt-BR"),
            },
          ]
        : budget.againstReasons;

    await updateBudgetInDb(budget.id, {
      votesFor: vote === "for" ? budget.votesFor + 1 : budget.votesFor,
      votesAgainst:
        vote === "against" ? budget.votesAgainst + 1 : budget.votesAgainst,
      votedBy: { ...currentVotes, [voterKey]: vote },
      ...(nextReasons ? { againstReasons: nextReasons } : {}),
    });
  }

  async function handleCreateOccurrence(e: React.FormEvent) {
    e.preventDefault();
    setOccMsg("");
    if (!occTitle.trim()) return;
    await createOccurrenceInDb({
      id: `occ-${Date.now()}`,
      condoId: condo.id,
      apartmentNumber: user.apartmentNumber || "101",
      residentName: user.name,
      title: occTitle.trim(),
      description: occDesc.trim(),
      status: "aberta",
      createdAt: today,
    });
    setOccTitle("");
    setOccDesc("");
    setOccMsg("Ocorrência enviada ao Síndico!");
  }

  const typeLabel: Record<PaymentRecord["type"], string> = {
    condominio: "Condomínio",
    taxa_app: "Taxa de App",
    taxa_extra: "Taxa Extra",
    pendencia_individual: "Acordo / Débito Individual",
  };

  return (
    <InstagramShell
      user={user}
      condo={condo}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={onLogout}
    >
      {/* HOME / HISTÓRICO DE PAGAMENTOS */}
      {activeTab === "home" && (
        <div className="space-y-4">
          {condo.noticeBoard && (
            <div className="chalk-card p-4 border-l-4 border-l-[#f4d35e] bg-[#1b3e2e] space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#f4d35e] uppercase tracking-wide">
                  <Megaphone className="w-4 h-4" /> Quadro de Recados do Síndico
                </span>
                {condo.noticeUpdatedAt && (
                  <span className="text-[10px] text-[#c2d4c8]">
                    {condo.noticeUpdatedAt}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#f4f7f2] whitespace-pre-line leading-relaxed">
                {condo.noticeBoard}
              </p>
            </div>
          )}

          {myAgreements.length > 0 && (
            <div className="chalk-card p-4 space-y-2.5">
              <h3 className="text-sm font-extrabold text-[#f4d35e]">
                Meus Acordos e Parcelamentos
              </h3>
              {myAgreements.map((agr) => (
                <div
                  key={agr.id}
                  className="chalk-card-soft p-3 space-y-2 text-xs"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-bold text-[#f4f7f2] text-sm">
                        {agr.title}
                      </p>
                      <p className="text-[#f4d35e] font-semibold">
                        Total: R$ {agr.totalAmount.toFixed(2)} em{" "}
                        {agr.installments}x • 1º venc: {agr.firstDueDate}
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
                  <p className="text-[#c2d4c8] whitespace-pre-line leading-relaxed">
                    {agr.terms}
                  </p>
                  <div className="pt-1">
                    {agr.residentAcceptedAt ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Acordo aceito em {agr.residentAcceptedAt}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          updateAgreementInDb(agr.id, {
                            residentAcceptedAt: new Date().toLocaleString(
                              "pt-BR"
                            ),
                          })
                        }
                        className="rounded-xl bg-emerald-400 text-[#142d21] font-extrabold px-3.5 py-1.5 cursor-pointer"
                      >
                        Concordo com os Termos do Acordo
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="chalk-card p-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#f4f7f2]">
                Histórico de Pagamentos
              </h2>
              <p className="text-xs text-[#c2d4c8]">
                Apto {user.apartmentNumber || "101"} • Vencimento mensal dia{" "}
                {condo.dueDay}
              </p>
            </div>
            <div className="flex gap-2 text-[11px] font-bold">
              <span className="px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Pago
              </span>
              <span className="px-2 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-300/30">
                A vencer
              </span>
              <span className="px-2 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30">
                Vencido
              </span>
            </div>
          </div>

          {myPayments.length === 0 && (
            <div className="chalk-card p-6 text-center text-sm text-[#c2d4c8]">
              Nenhum lançamento encontrado para o seu apartamento.
            </div>
          )}

          <div className="space-y-3">
            {myPayments.map((pay) => {
              const effectiveStatus =
                pay.status === "a_vencer" && pay.dueDate < today
                  ? "vencido"
                  : pay.status;

              const statusStyle =
                effectiveStatus === "pago"
                  ? {
                      border: "border-l-4 border-l-emerald-400",
                      badge: "bg-emerald-500/20 text-emerald-300",
                      icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
                      label: "Pago",
                    }
                  : effectiveStatus === "a_vencer"
                    ? {
                        border: "border-l-4 border-l-amber-300",
                        badge: "bg-amber-400/20 text-amber-200",
                        icon: <Clock className="w-4 h-4 text-amber-300" />,
                        label: "A vencer",
                      }
                    : {
                        border: "border-l-4 border-l-rose-400",
                        badge: "bg-rose-500/20 text-rose-300",
                        icon: (
                          <AlertTriangle className="w-4 h-4 text-rose-400" />
                        ),
                        label: "Vencido",
                      };

              return (
                <div
                  key={pay.id}
                  className={`chalk-card p-4 ${statusStyle.border} space-y-2.5`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#f4d35e] font-bold">
                        {typeLabel[pay.type]}
                      </span>
                      <h3 className="text-base font-bold text-[#f4f7f2]">
                        {pay.title}
                      </h3>
                      <p className="text-xs text-[#c2d4c8]">
                        Vencimento: {pay.dueDate}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-[#f4f7f2]">
                        R$ {pay.amount.toFixed(2)}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${statusStyle.badge}`}
                      >
                        {statusStyle.icon}
                        {statusStyle.label}
                      </span>
                    </div>
                  </div>

                  {(pay.pixReceiptText || pay.pixReceiptFileUrl) && (
                    <div className="text-xs bg-[#142d21] rounded-lg p-2.5 border border-white/10 text-[#c2d4c8] space-y-1">
                      {pay.pixReceiptText && (
                        <p>
                          <span className="font-bold text-[#f4d35e]">
                            Recibo Pix:{" "}
                          </span>
                          {pay.pixReceiptText}{" "}
                          {!pay.confirmedBySindico &&
                            "— Aguardando baixa do síndico"}
                        </p>
                      )}
                      {pay.pixReceiptFileUrl && (
                        <a
                          href={pay.pixReceiptFileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-emerald-300 underline font-semibold"
                        >
                          Abrir Comprovante Anexado
                        </a>
                      )}
                    </div>
                  )}

                  {effectiveStatus !== "pago" ? (
                    <button
                      type="button"
                      onClick={() => setSelectedPayment(pay)}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#f4d35e] text-[#183628] font-bold py-2.5 text-sm hover:brightness-105 cursor-pointer"
                    >
                      <QrCode className="w-4 h-4" />
                      {pay.pixReceiptText
                        ? "Atualizar Recibo Pix"
                        : "Pagar via Pix ao Síndico"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setViewingReceipt(pay)}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-bold py-2 text-xs hover:bg-emerald-500/30 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Ver Recibo de Quitação
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {selectedPayment && (
            <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
              <div className="chalk-card w-full max-w-md p-5 space-y-4">
                <h3 className="text-lg font-extrabold text-[#f4f7f2]">
                  Pagar via Pix — {selectedPayment.title}
                </h3>
                <div className="bg-[#142d21] rounded-xl p-3.5 border border-white/15 space-y-2">
                  <p className="text-xs text-[#c2d4c8]">
                    Transfira{" "}
                    <strong className="text-[#f4d35e]">
                      R$ {selectedPayment.amount.toFixed(2)}
                    </strong>{" "}
                    direto para a chave Pix do Síndico ({condo.sindicoName}):
                  </p>
                  <div className="flex items-center justify-between gap-2 bg-[#204634] px-3 py-2 rounded-lg">
                    <code className="text-sm font-mono font-bold text-[#f4f7f2] truncate">
                      {condo.pixKey || "Chave ainda não informada"}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyPix}
                      className="flex items-center gap-1 text-xs font-bold bg-[#f4d35e] text-[#183628] px-2.5 py-1 rounded-md cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedPix ? "Copiado!" : "Copiar"}
                    </button>
                  </div>
                </div>

                <form onSubmit={handleRegisterPixPayment} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                      Código / Observação do Pix
                    </label>
                    <input
                      type="text"
                      value={receiptCode}
                      onChange={(e) => setReceiptCode(e.target.value)}
                      placeholder="Cole o ID da transação ou observação"
                      className="chalk-input w-full px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                      Anexar Comprovante (Foto ou PDF)
                    </label>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) =>
                        setReceiptFile(e.target.files?.[0] || null)
                      }
                      className="text-xs text-[#c2d4c8] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#26533e] file:text-[#f4d35e] file:font-bold cursor-pointer"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPayment(null)}
                      className="flex-1 rounded-xl bg-white/10 text-white py-2.5 text-sm font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={uploadingPix}
                      className="flex-1 rounded-xl bg-emerald-400 text-[#142d21] py-2.5 text-sm font-extrabold cursor-pointer disabled:opacity-50"
                    >
                      {uploadingPix ? "Enviando..." : "Registrar Pagamento"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {viewingReceipt && (
            <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
              <div className="chalk-card w-full max-w-sm p-5 space-y-3 text-sm">
                <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-base">
                  <CheckCircle2 className="w-5 h-5" />
                  Recibo de Pagamento — CMINIO
                </div>
                <div className="bg-[#142d21] p-3.5 rounded-xl border border-white/10 space-y-1.5 text-xs">
                  <p>
                    <strong className="text-[#f4d35e]">Condomínio:</strong> #
                    {condo.number} — {condo.name}
                  </p>
                  <p>
                    <strong className="text-[#f4d35e]">Apartamento:</strong>{" "}
                    {viewingReceipt.apartmentNumber} ({viewingReceipt.residentName})
                  </p>
                  <p>
                    <strong className="text-[#f4d35e]">Referência:</strong>{" "}
                    {viewingReceipt.title}
                  </p>
                  <p>
                    <strong className="text-[#f4d35e]">Valor Pago:</strong> R${" "}
                    {viewingReceipt.amount.toFixed(2)}
                  </p>
                  <p>
                    <strong className="text-[#f4d35e]">Baixa Confirmada:</strong>{" "}
                    {viewingReceipt.confirmedAt || viewingReceipt.pixPaidAt || "Confirmado pelo Síndico"}
                  </p>
                  {viewingReceipt.pixReceiptText && (
                    <p>
                      <strong className="text-[#f4d35e]">ID/Recibo Pix:</strong>{" "}
                      {viewingReceipt.pixReceiptText}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setViewingReceipt(null)}
                  className="w-full rounded-xl bg-[#f4d35e] text-[#183628] font-bold py-2.5 text-sm cursor-pointer"
                >
                  Fechar Recibo
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CONTA */}
      {activeTab === "conta" && (() => {
        const myApt = state.apartments.find(
          (a) =>
            a.condoId === condo.id &&
            a.number === (user.apartmentNumber || "101")
        );
        const rType = myApt?.residentType || user.residentType || "proprietario";
        const isTenant = rType === "inquilino";
        return (
        <div className="space-y-4">
          <div className="chalk-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#f4f7f2]">
                Minha Conta
              </h2>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-extrabold uppercase ${
                  isTenant
                    ? "bg-sky-500/20 text-sky-300"
                    : "bg-emerald-500/20 text-emerald-300"
                }`}
              >
                {isTenant ? "Inquilino" : "Proprietário"}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="chalk-card-soft p-3">
                <p className="text-xs text-[#c2d4c8]">Morador</p>
                <p className="font-bold">{user.name}</p>
              </div>
              <div className="chalk-card-soft p-3">
                <p className="text-xs text-[#c2d4c8]">Apartamento</p>
                <p className="font-bold">Apto {user.apartmentNumber || "101"}</p>
              </div>
              <div className="chalk-card-soft p-3">
                <p className="text-xs text-[#c2d4c8]">E-mail</p>
                <p className="font-bold truncate">{user.email}</p>
              </div>
              <div className="chalk-card-soft p-3">
                <p className="text-xs text-[#c2d4c8]">Condomínio</p>
                <p className="font-bold">
                  #{condo.number} — {condo.name}
                </p>
              </div>
              {isTenant && myApt?.ownerName && (
                <div className="chalk-card-soft p-3 sm:col-span-2">
                  <p className="text-xs text-[#c2d4c8]">
                    Proprietário da Unidade
                  </p>
                  <p className="font-bold">{myApt.ownerName}</p>
                </div>
              )}
            </div>
          </div>

          {/* Registrar Ocorrência ao Síndico */}
          <form
            onSubmit={handleCreateOccurrence}
            className="chalk-card p-5 space-y-3"
          >
            <h3 className="text-base font-extrabold text-[#f4f7f2] flex items-center gap-2">
              <MessageSquareWarning className="w-5 h-5 text-[#f4d35e]" />
              Registrar Ocorrência ao Síndico
            </h3>
            <p className="text-xs text-[#c2d4c8]">
              Relate problemas do prédio (lâmpada queimada, portão, vazamento,
              barulho) diretamente ao Síndico.
            </p>
            <input
              type="text"
              placeholder="Assunto (ex: Lâmpada queimada no corredor)"
              value={occTitle}
              onChange={(e) => setOccTitle(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
            />
            <textarea
              placeholder="Descreva o local ou detalhes..."
              value={occDesc}
              onChange={(e) => setOccDesc(e.target.value)}
              className="chalk-input w-full px-3 py-2 text-sm"
              rows={2}
            />
            {occMsg && <p className="text-xs text-emerald-300">{occMsg}</p>}
            <button
              type="submit"
              className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-sm cursor-pointer"
            >
              Enviar Ocorrência
            </button>
          </form>

          {myOccurrences.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-[#f4f7f2]">
                Minhas Ocorrências
              </h3>
              {myOccurrences.map((occ) => (
                <div
                  key={occ.id}
                  className="chalk-card p-3.5 flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#f4f7f2]">{occ.title}</p>
                    {occ.description && (
                      <p className="text-[#c2d4c8] mt-0.5">{occ.description}</p>
                    )}
                    <p className="text-[10px] text-[#c2d4c8] mt-1">
                      Enviada em {occ.createdAt}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full font-bold shrink-0 ${
                      occ.status === "resolvida"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-amber-400/20 text-amber-200"
                    }`}
                  >
                    {occ.status === "resolvida" ? "Resolvida" : "Aberta"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        );
      })()}

      {/* EVENTOS */}
      {activeTab === "eventos" && (
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-[#f4f7f2]">
            Eventos e Assembleias
          </h2>
          {condoEvents.map((ev) => {
            const aptNum = user.apartmentNumber || "101";
            const label = `Apt ${aptNum} - ${user.name}`;
            const acks = ev.acknowledgedBy || [];
            const hasAcknowledged = acks.some((a) => a.uid === user.uid);
            const presenceConfirmed = ev.attendees.includes(label);

            return (
              <div key={ev.id} className="chalk-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    {ev.isMandatoryAssembly && (
                      <span className="inline-block text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30 mb-1">
                        ASSEMBLEIA OBRIGATÓRIA
                      </span>
                    )}
                    <h3 className="text-base font-bold text-[#f4f7f2]">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-[#f4d35e]">{ev.date}</p>
                  </div>

                  {presenceConfirmed ? (
                    <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 shrink-0">
                      Presença Confirmada
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleAcknowledgement(ev)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 ${
                        hasAcknowledged
                          ? "bg-emerald-400 text-[#142d21]"
                          : "bg-[#f4d35e] text-[#183628]"
                      }`}
                    >
                      {hasAcknowledged ? "Ciência Sinalizada" : "Sinalizar Ciência"}
                    </button>
                  )}
                </div>

                <div className="text-[11px] font-semibold">
                  Status:{" "}
                  {presenceConfirmed ? (
                    <span className="text-emerald-300">
                      Presença confirmada pelo Síndico no encontro
                    </span>
                  ) : hasAcknowledged ? (
                    <span className="text-[#f4d35e]">
                      Ciência sinalizada — aguardando confirmação de presença do Síndico no dia
                    </span>
                  ) : (
                    <span className="text-[#c2d4c8]">
                      Aguardando sua sinalização de ciência
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#c2d4c8]">{ev.description}</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {ev.minutesLabel && (
                    <a
                      href={ev.minutesUrl || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#142d21] border border-white/10 text-[#f4d35e] underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {ev.minutesLabel}
                    </a>
                  )}
                  {ev.audioLabel && (
                    <a
                      href={ev.audioUrl || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#142d21] border border-white/10 text-emerald-300 underline"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      {ev.audioLabel}
                    </a>
                  )}
                </div>
                <p className="text-[11px] text-[#c2d4c8]">
                  Ciências: {acks.length} • Presenças confirmadas pelo Síndico:{" "}
                  {ev.attendees.length}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* DESPESAS / VOTAÇÃO */}
      {activeTab === "despesas" && (
        <div className="space-y-5">
          <MonthlyCashSummary
            payments={condoPayments}
            expenses={expenses}
            monthRef={currentMonthRef}
          />

          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#f4f7f2]">
              Orçamentos para Votação Online
            </h2>
            {condoBudgets.map((b) => {
              const autoApproved =
                b.status === "aberto" &&
                b.deadline < today &&
                b.votesAgainst === 0;
              const isClosed = b.deadline < today || b.status !== "aberto";
              const myVote = b.votedBy?.[user.uid];

              return (
                <div key={b.id} className="chalk-card p-4 space-y-2.5">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-bold text-[#f4f7f2]">{b.title}</h3>
                      <p className="text-xs text-[#c2d4c8] mt-0.5">
                        {b.description}
                      </p>
                      {autoApproved && (
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                          APROVADO (Prazo encerrado sem votos contrários)
                        </span>
                      )}
                    </div>
                    <span className="text-base font-extrabold text-[#f4d35e] shrink-0">
                      R$ {b.amount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs gap-2">
                    <span className="text-[#c2d4c8]">
                      Prazo: {b.deadline} • A favor: {b.votesFor} | Contra:{" "}
                      {b.votesAgainst}
                    </span>
                    {myVote ? (
                      <span className="px-2.5 py-1 rounded-lg bg-[#26533e] text-[#f4d35e] font-bold">
                        Você votou: {myVote === "for" ? "A favor" : "Contra"}
                      </span>
                    ) : (
                      !isClosed && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleVoteBudget(b, "for")}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" /> Aprovar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAgainstBudget(b);
                              setAgainstReason("");
                            }}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 font-bold cursor-pointer"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" /> Contra
                          </button>
                        </div>
                      )
                    )}
                  </div>
                  {b.againstReasons && b.againstReasons.length > 0 && (
                    <div className="bg-[#142d21] rounded-xl p-2.5 border border-white/10 space-y-1 max-h-28 overflow-y-auto text-[11px]">
                      <p className="font-bold text-rose-300">
                        Justificativas dos votos contrários:
                      </p>
                      {b.againstReasons.map((r, idx) => (
                        <p key={idx} className="text-[#c2d4c8]">
                          <strong className="text-[#f4f7f2]">
                            Apto {r.apartmentNumber}:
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

          {againstBudget && (
            <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
              <div className="chalk-card w-full max-w-md p-5 space-y-3">
                <h3 className="text-base font-extrabold text-[#f4f7f2]">
                  Justificar Voto Contra — {againstBudget.title}
                </h3>
                <p className="text-xs text-[#c2d4c8]">
                  Informe o motivo para ajudar o Síndico a avaliar alternativas
                  ou novos orçamentos.
                </p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!againstReason.trim()) return;
                    await handleVoteBudget(
                      againstBudget,
                      "against",
                      againstReason
                    );
                    setAgainstBudget(null);
                    setAgainstReason("");
                  }}
                  className="space-y-3"
                >
                  <textarea
                    required
                    rows={3}
                    value={againstReason}
                    onChange={(e) => setAgainstReason(e.target.value)}
                    placeholder="Escreva sua justificativa..."
                    className="chalk-input w-full px-3 py-2 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAgainstBudget(null)}
                      className="flex-1 rounded-xl bg-white/10 text-white py-2 text-sm font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={!againstReason.trim()}
                      className="flex-1 rounded-xl bg-rose-500 text-white py-2 text-sm font-extrabold cursor-pointer disabled:opacity-40"
                    >
                      Confirmar Voto Contra
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#f4f7f2]">
              Despesas, Recibos e Notas Fiscais
            </h2>
            {expenses.map((doc) => (
              <div
                key={doc.id}
                className="chalk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-[#f4f7f2]">
                    {doc.title}
                  </h3>
                  <p className="text-xs text-[#c2d4c8]">{doc.description}</p>
                  <p className="text-[11px] text-[#c2d4c8] mt-1">
                    Data: {doc.uploadedAt}
                  </p>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  {doc.amount !== undefined && (
                    <p className="text-sm font-extrabold text-[#f4d35e]">
                      R$ {doc.amount.toFixed(2)}
                    </p>
                  )}
                  {doc.fileUrl && doc.fileUrl !== "#" && (
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs text-emerald-300 underline"
                    >
                      Ver Nota
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ESTATUTO */}
      {activeTab === "estatuto" && (
        <div className="space-y-3">
          <h2 className="text-lg font-extrabold text-[#f4f7f2]">
            Estatuto e Documentos Oficiais
          </h2>
          <p className="text-xs text-[#c2d4c8]">
            Arquivos públicos do condomínio disponibilizados pelo Síndico.
          </p>
          {officialDocs.map((doc) => (
            <div key={doc.id} className="chalk-card p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <FileText className="w-5 h-5 text-[#f4d35e] shrink-0 mt-0.5" />
                  <div>
                    <span className="inline-block text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#26533e] text-[#f4d35e] font-bold mb-1">
                      {OFFICIAL_DOC_LABELS[
                        doc.category as OfficialDocCategory
                      ] || "Documento"}
                    </span>
                    <h3 className="font-bold text-sm text-[#f4f7f2]">
                      {doc.title}
                    </h3>
                    {doc.description && (
                      <p className="text-xs text-[#c2d4c8]">
                        {doc.description}
                      </p>
                    )}
                    <p className="text-[11px] text-[#f4d35e] font-semibold mt-1">
                      Última alteração: {doc.updatedAt || doc.uploadedAt}
                      {doc.uploadedAt &&
                        doc.updatedAt &&
                        doc.updatedAt !== doc.uploadedAt &&
                        ` (1ª publicação: ${doc.uploadedAt})`}
                    </p>
                  </div>
                </div>
                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-[#26533e] hover:bg-[#2f664c] text-xs font-bold text-[#f4d35e]"
                >
                  Abrir
                </a>
              </div>

              {doc.history && doc.history.length > 0 && (
                <div className="bg-[#142d21] rounded-xl p-3 border border-white/10 space-y-1.5">
                  <p className="text-[11px] font-bold text-[#c2d4c8]">
                    Histórico de alterações anteriores:
                  </p>
                  <div className="max-h-36 overflow-y-auto pr-1 space-y-1.5">
                    {doc.history
                      .slice()
                      .reverse()
                      .map((h) => (
                        <div
                          key={`${doc.id}-v${h.version}`}
                          className="flex items-center justify-between gap-2 text-[11px] text-[#c2d4c8]"
                        >
                          <span className="truncate">
                            v{h.version} • {h.title} ({h.date})
                          </span>
                          <a
                            href={h.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#f4d35e] underline shrink-0"
                          >
                            Ver v{h.version}
                          </a>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {OFFICIAL_DOC_OPTIONS.filter(
            (opt) => !officialDocs.some((d) => d.category === opt.value)
          ).map((opt) => {
            const activeApts = state.apartments.filter(
              (a) => a.condoId === condo.id && !a.hidden
            );
            return (
              <div
                key={`default-${opt.value}`}
                className="chalk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-dashed border-white/25"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <FileText className="w-5 h-5 text-[#c2d4c8] shrink-0 mt-0.5" />
                  <div>
                    <span className="inline-block text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-[#c2d4c8] font-bold mb-1">
                      Modelo Padrão
                    </span>
                    <h3 className="font-bold text-sm text-[#f4f7f2]">
                      {opt.label}
                    </h3>
                    <p className="text-xs text-[#c2d4c8]">
                      Documento padrão do CMINIO disponível automaticamente até
                      o(a) Síndico(a) publicar uma versão personalizada.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const tpl = buildOfficialDocTemplate(
                      opt.value,
                      condo,
                      activeApts
                    );
                    downloadTextFile(tpl.filename, tpl.content);
                  }}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#26533e] hover:bg-[#2f664c] text-xs font-bold text-[#f4d35e] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Baixar
                </button>
              </div>
            );
          })}
        </div>
      )}
    </InstagramShell>
  );
}
