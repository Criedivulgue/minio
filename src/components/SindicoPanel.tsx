"use client";

import React, { useState } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Copy,
  Eye,
  EyeOff,
  Home,
  NotebookPen,
  Plus,
  Settings,
  Wallet,
} from "lucide-react";
import { InstagramShell, NavItem } from "@/components/InstagramShell";
import { MinioState } from "@/lib/demo-store";
import {
  createApartmentInDb,
  createBudgetInDb,
  createEventInDb,
  createNoteInDb,
  createPaymentInDb,
  provisionAuthUser,
  saveUserProfile,
  updateApartmentInDb,
  updateCondominiumInDb,
  updatePaymentInDb,
  uploadCondoFile,
} from "@/lib/firestore-service";
import { Condominium, UserProfile } from "@/types/minio";

interface SindicoPanelProps {
  user: UserProfile;
  condo: Condominium;
  state: MinioState;
  onLogout: () => void;
}

export function SindicoPanel({
  user,
  condo,
  state,
  onLogout,
}: SindicoPanelProps) {
  const [activeTab, setActiveTab] = useState("home");

  const [aptNumber, setAptNumber] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [residentName, setResidentName] = useState("");
  const [residentEmail, setResidentEmail] = useState("");
  const [residentPassword, setResidentPassword] = useState("");
  const [aptMsg, setAptMsg] = useState("");

  const [extraTitle, setExtraTitle] = useState("");
  const [extraAmount, setExtraAmount] = useState("");
  const [budgetTitle, setBudgetTitle] = useState("");
  const [budgetDesc, setBudgetDesc] = useState("");
  const [budgetAmount, setBudgetAmount] = useState("");

  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventDesc, setEventDesc] = useState("");
  const [eventMandatory, setEventMandatory] = useState(false);

  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteDate, setNoteDate] = useState("");
  const [copiedLetter, setCopiedLetter] = useState(false);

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

  const condoPayments = state.payments.filter((p) => p.condoId === condo.id);
  const condoApts = state.apartments.filter((a) => a.condoId === condo.id);
  const condoEvents = state.events.filter((e) => e.condoId === condo.id);
  const condoNotes = state.notes.filter((n) => n.condoId === condo.id);

  const originUrl =
    typeof window !== "undefined" ? window.location.origin : "https://minio.app";

  const inviteLetter = `OFÍCIO DE BOAS-VINDAS — ${condo.name.toUpperCase()} (Condomínio #${condo.number})

Prezados moradores e proprietários,
Para garantir mais TRANSPARÊNCIA, ORGANIZAÇÃO e SEGURANÇA na gestão do nosso condomínio, agora utilizamos o aplicativo Mínio e nosso Grupo Oficial no WhatsApp.

• Grupo do WhatsApp: ${condo.whatsappGroupUrl || "(adicione o link nas configurações)"}
• Link do App Mínio (fixado no topo do grupo): ${originUrl}/?condo=${condo.number}
• Número do Condomínio: ${condo.number}
• Valor mensal do condomínio: R$ ${condo.monthlyFee.toFixed(2)} (vencimento dia ${condo.dueDay})
• Chave Pix do Síndico: ${condo.pixKey || "(adicione sua chave Pix)"}

Atenciosamente,
${condo.sindicoName} — Síndico`;

  async function handleConfirmPix(paymentId: string) {
    await updatePaymentInDb(paymentId, {
      status: "pago",
      confirmedBySindico: true,
      confirmedAt: new Date().toISOString().slice(0, 10),
    });
  }

  async function updateCondoField(patch: Partial<Condominium>) {
    await updateCondominiumInDb(condo.id, patch);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadCondoFile(
        `condos/${condo.id}/cover-${Date.now()}-${file.name}`,
        file
      );
      await updateCondoField({ imageUrl: url });
    } catch {
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === "string") {
          await updateCondoField({ imageUrl: reader.result });
        }
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleAddApartment(e: React.FormEvent) {
    e.preventDefault();
    setAptMsg("");
    if (!aptNumber.trim() || !residentName.trim()) return;

    const cleanEmail = residentEmail.trim().toLowerCase();
    const aptId = `apt-${condo.id}-${aptNumber.trim()}-${Date.now()}`;

    await createApartmentInDb({
      id: aptId,
      condoId: condo.id,
      number: aptNumber.trim(),
      ownerName: ownerName.trim() || residentName.trim(),
      residentName: residentName.trim(),
      residentEmail: cleanEmail,
      hidden: false,
    });

    if (cleanEmail && residentPassword.length >= 6) {
      const uid = await provisionAuthUser(cleanEmail, residentPassword);
      await saveUserProfile({
        uid: uid || `res-${aptId}`,
        name: residentName.trim(),
        email: cleanEmail,
        role: "residente",
        condoId: condo.id,
        condoNumber: condo.number,
        apartmentNumber: aptNumber.trim(),
      });
      setAptMsg(`Apto ${aptNumber.trim()} e login do morador criados!`);
    } else {
      setAptMsg(`Apto ${aptNumber.trim()} salvo no Firestore.`);
    }

    setAptNumber("");
    setOwnerName("");
    setResidentName("");
    setResidentEmail("");
    setResidentPassword("");
  }

  async function handleToggleHideApt(aptId: string, currentlyHidden: boolean) {
    await updateApartmentInDb(aptId, { hidden: !currentlyHidden });
  }

  async function handleAddExtraFee(e: React.FormEvent) {
    e.preventDefault();
    const val = parseFloat(extraAmount);
    if (!extraTitle.trim() || isNaN(val)) return;

    const activeApts = condoApts.filter((a) => !a.hidden);
    await Promise.all(
      activeApts.map((a, idx) =>
        createPaymentInDb({
          id: `pay-extra-${Date.now()}-${idx}`,
          condoId: condo.id,
          apartmentNumber: a.number,
          residentName: a.residentName,
          type: "taxa_extra",
          title: extraTitle.trim(),
          monthRef: new Date().toISOString().slice(0, 7),
          amount: val,
          dueDate: `2026-12-${String(condo.extraFeeDueDay).padStart(2, "0")}`,
          status: "a_vencer",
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
      deadline: "2027-01-10",
      votesFor: 0,
      votesAgainst: 0,
      status: "aberto",
    });
    setBudgetTitle("");
    setBudgetDesc("");
    setBudgetAmount("");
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
      {/* HOME: BAIXA MANUAL DE PIX */}
      {activeTab === "home" && (
        <div className="space-y-4">
          <div className="chalk-card p-4">
            <h2 className="text-lg font-extrabold text-[#f4f7f2]">
              Pagamentos dos Moradores (Baixa Manual Pix)
            </h2>
            <p className="text-xs text-[#c2d4c8]">
              Confirme na sua conta bancária e dê baixa manualmente aqui.
            </p>
          </div>

          {condoPayments.length === 0 && (
            <div className="chalk-card p-6 text-center text-sm text-[#c2d4c8]">
              Nenhum pagamento registrado ainda para este condomínio.
            </div>
          )}

          {condoPayments.map((p) => (
            <div
              key={p.id}
              className="chalk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-[#26533e] text-[#f4d35e] text-xs font-bold">
                    Apto {p.apartmentNumber}
                  </span>
                  <span className="text-sm font-bold text-[#f4f7f2]">
                    {p.residentName}
                  </span>
                </div>
                <p className="text-xs text-[#c2d4c8] mt-1">
                  {p.title} • R$ {p.amount.toFixed(2)} • Venc: {p.dueDate}
                </p>
                {p.pixReceiptText && (
                  <p className="text-xs text-[#f4d35e] mt-1">
                    Recibo informado: {p.pixReceiptText}
                  </p>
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
          ))}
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
                Imagem do Condomínio (enviada ao Storage)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="text-xs text-[#c2d4c8] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#f4d35e] file:text-[#183628] file:font-bold cursor-pointer"
              />
            </div>
          </div>

          <div className="chalk-card p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#f4f7f2] flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-[#f4d35e]" />
                Modelo de Ofício / Carta aos Moradores
              </h3>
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
                {copiedLetter ? "Copiado!" : "Copiar Ofício"}
              </button>
            </div>
            <pre className="whitespace-pre-wrap text-xs bg-[#142d21] p-3 rounded-xl border border-white/10 text-[#c2d4c8] font-sans leading-relaxed">
              {inviteLetter}
            </pre>
          </div>

          <div className="chalk-card p-4 space-y-3">
            <div>
              <h3 className="font-bold text-[#f4f7f2]">
                Apartamentos, Proprietários e Residentes
              </h3>
              <p className="text-[11px] text-[#c2d4c8]">
                Regra de segurança: você pode adicionar ou esconder, mas não é
                permitido deletar.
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
              <input
                type="text"
                placeholder="Proprietário"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Residente"
                value={residentName}
                onChange={(e) => setResidentName(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="E-mail do residente"
                value={residentEmail}
                onChange={(e) => setResidentEmail(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="password"
                placeholder="Senha inicial do residente (mín. 6)"
                value={residentPassword}
                onChange={(e) => setResidentPassword(e.target.value)}
                className="chalk-input px-3 py-2 text-sm sm:col-span-2"
              />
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
              {condoApts.map((a) => (
                <div
                  key={a.id}
                  className={`flex items-center justify-between p-2.5 rounded-xl bg-[#142d21] border border-white/10 text-xs ${
                    a.hidden ? "opacity-50" : ""
                  }`}
                >
                  <div>
                    <span className="font-bold text-[#f4d35e]">
                      Apto {a.number}
                    </span>{" "}
                    • Residente: {a.residentName} (Prop: {a.ownerName})
                  </div>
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
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FINANCEIRO */}
      {activeTab === "financeiro" && (
        <div className="space-y-5">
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
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Valor total (R$)"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                className="chalk-input flex-1 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-400 text-[#142d21] font-bold px-4 py-2 text-sm cursor-pointer"
              >
                Abrir Votação
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EVENTOS */}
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

          {condoEvents.map((ev) => (
            <div key={ev.id} className="chalk-card p-4 space-y-1.5">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm text-[#f4f7f2]">{ev.title}</h3>
                <span className="text-xs text-[#f4d35e]">{ev.date}</span>
              </div>
              <p className="text-xs text-[#c2d4c8]">
                Participação registrada: {ev.attendees.length} morador(es)
              </p>
            </div>
          ))}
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
            <div key={n.id} className="chalk-card p-4 space-y-1">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm text-[#f4f7f2]">{n.title}</h3>
                {n.goalDate && (
                  <span className="text-xs text-[#f4d35e]">
                    Meta: {n.goalDate}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#c2d4c8]">{n.content}</p>
            </div>
          ))}
        </div>
      )}
    </InstagramShell>
  );
}
