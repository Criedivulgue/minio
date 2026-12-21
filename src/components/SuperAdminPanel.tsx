"use client";

import React, { useState } from "react";
import {
  Bot,
  Building2,
  CheckCircle2,
  DollarSign,
  PlusCircle,
  Power,
  Shield,
  Wrench,
} from "lucide-react";
import { InstagramShell, NavItem } from "@/components/InstagramShell";
import { MinioState } from "@/lib/demo-store";
import {
  createCondominiumInDb,
  createPlatformInvoiceInDb,
  provisionAuthUser,
  saveSuperAdminPixKey,
  saveUserProfile,
  updateCondominiumInDb,
  updatePlatformInvoiceInDb,
} from "@/lib/firestore-service";
import { Condominium, UserProfile } from "@/types/minio";

interface SuperAdminPanelProps {
  user: UserProfile;
  state: MinioState;
  onLogout: () => void;
}

export function SuperAdminPanel({
  user,
  state,
  onLogout,
}: SuperAdminPanelProps) {
  const [activeTab, setActiveTab] = useState("condos");

  const [newNumber, setNewNumber] = useState("");
  const [newName, setNewName] = useState("");
  const [sindicoName, setSindicoName] = useState("");
  const [sindicoEmail, setSindicoEmail] = useState("");
  const [sindicoPassword, setSindicoPassword] = useState("");
  const [billingCycle, setBillingCycle] = useState<"mensal" | "anual">(
    "mensal"
  );
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  const [pixInput, setPixInput] = useState(state.superAdminPixKey || "");
  const [pixSavedMsg, setPixSavedMsg] = useState("");

  const navItems: NavItem[] = [
    {
      id: "condos",
      label: "Condomínios",
      icon: <Building2 className="w-5 h-5" />,
    },
    {
      id: "financeiro",
      label: "Financeiro",
      icon: <DollarSign className="w-5 h-5" />,
    },
    { id: "ia", label: "Uso da IA", icon: <Bot className="w-5 h-5" /> },
  ];

  const today = new Date().toISOString().slice(0, 10);
  const currentMonthRef = today.slice(0, 7);
  const invoices = state.platformInvoices || [];

  async function handleCreateCondo(e: React.FormEvent) {
    e.preventDefault();
    setFeedback("");
    if (
      !newNumber.trim() ||
      !newName.trim() ||
      !sindicoEmail.trim() ||
      sindicoPassword.length < 6
    ) {
      setFeedback(
        "Preencha número, nome do condomínio, e-mail e senha inicial (mín. 6 caracteres) do Síndico."
      );
      return;
    }

    setSaving(true);
    try {
      const cleanEmail = sindicoEmail.trim().toLowerCase();
      const condoId = `condo-${newNumber.trim()}-${Date.now()}`;
      const newCondo: Condominium = {
        id: condoId,
        number: newNumber.trim(),
        name: newName.trim(),
        imageUrl:
          "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
        whatsappGroupUrl: "",
        pixKey: "",
        monthlyFee: 100,
        dueDay: 10,
        extraFeeDueDay: 20,
        isActive: true,
        maintenanceMode: false,
        maintenanceMessage:
          "Sistema em manutenção por pendência financeira. O Síndico deve regularizar via Pix.",
        appFeePerApt: 6.5,
        sindicoSharePerApt: 2.5,
        billingCycle,
        sindicoEmail: cleanEmail,
        sindicoName: sindicoName.trim() || "Síndico",
        createdAt: today,
      };

      const uid = await provisionAuthUser(cleanEmail, sindicoPassword);
      await createCondominiumInDb(newCondo);
      await saveUserProfile({
        uid: uid || `sindico-${condoId}`,
        name: newCondo.sindicoName,
        email: cleanEmail,
        role: "sindico",
        condoId,
        condoNumber: newCondo.number,
      });

      setNewNumber("");
      setNewName("");
      setSindicoName("");
      setSindicoEmail("");
      setSindicoPassword("");
      setFeedback(
        `Condomínio #${newCondo.number} e conta do Síndico (${cleanEmail}) criados no Firebase!`
      );
    } catch (err) {
      console.error(err);
      setFeedback("Erro ao criar condomínio no Firebase. Verifique o console.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(condo: Condominium) {
    await updateCondominiumInDb(condo.id, { isActive: !condo.isActive });
  }

  async function handleToggleMaintenance(condo: Condominium) {
    await updateCondominiumInDb(condo.id, {
      maintenanceMode: !condo.maintenanceMode,
      maintenanceMessage:
        condo.maintenanceMessage ||
        "Sistema em manutenção por pendência financeira. Regularize via Pix.",
    });
  }

  async function handleUpdatePricing(
    condoId: string,
    patch: Partial<
      Pick<Condominium, "appFeePerApt" | "sindicoSharePerApt" | "billingCycle">
    >
  ) {
    await updateCondominiumInDb(condoId, patch);
  }

  async function handleSaveSuperAdminPix(e: React.FormEvent) {
    e.preventDefault();
    await saveSuperAdminPixKey(pixInput.trim());
    setPixSavedMsg("Chave Pix do Super Admin salva!");
    setTimeout(() => setPixSavedMsg(""), 2500);
  }

  async function handleGeneratePlatformInvoice(condo: Condominium) {
    const aptCount = Math.max(
      1,
      state.apartments.filter((a) => a.condoId === condo.id && !a.hidden).length
    );
    const multiplier = condo.billingCycle === "anual" ? 12 : 1;
    const total = aptCount * condo.appFeePerApt * multiplier;
    const sindicoShare = aptCount * condo.sindicoSharePerApt * multiplier;
    await createPlatformInvoiceInDb({
      id: `inv-${condo.id}-${currentMonthRef}-${Date.now()}`,
      condoId: condo.id,
      condoNumber: condo.number,
      condoName: condo.name,
      monthRef: `${currentMonthRef} (${condo.billingCycle})`,
      amount: total,
      sindicoShare,
      netAmount: total - sindicoShare,
      status: "pendente",
    });
  }

  return (
    <InstagramShell
      user={user}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={onLogout}
    >
      {/* CONDOMÍNIOS + MANUTENÇÃO */}
      {activeTab === "condos" && (
        <div className="space-y-5">
          <form onSubmit={handleCreateCondo} className="chalk-card p-4 space-y-3">
            <div className="flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-[#f4d35e]" />
              <h2 className="text-base font-extrabold text-[#f4f7f2]">
                Criar Condomínio e Primeira Conta (Síndico)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Número único (ex: 1042)"
                value={newNumber}
                onChange={(e) => setNewNumber(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Nome do Condomínio"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Nome do Síndico"
                value={sindicoName}
                onChange={(e) => setSindicoName(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="E-mail de login do Síndico"
                value={sindicoEmail}
                onChange={(e) => setSindicoEmail(e.target.value)}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="password"
                placeholder="Senha inicial do Síndico (mín. 6)"
                value={sindicoPassword}
                onChange={(e) => setSindicoPassword(e.target.value)}
                className="chalk-input px-3 py-2 text-sm sm:col-span-2"
              />
            </div>

            {feedback && (
              <p className="text-xs text-[#f4d35e] bg-[#142d21] border border-[#f4d35e]/30 rounded-lg px-3 py-2">
                {feedback}
              </p>
            )}

            <div className="flex items-center justify-between gap-2">
              <select
                value={billingCycle}
                onChange={(e) =>
                  setBillingCycle(e.target.value as "mensal" | "anual")
                }
                className="chalk-input px-3 py-2 text-sm"
              >
                <option value="mensal">Plano Mensal</option>
                <option value="anual">Plano Anual</option>
              </select>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#f4d35e] text-[#183628] font-extrabold px-4 py-2 text-sm cursor-pointer disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Criar Condomínio + Síndico"}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {state.condominiums.length === 0 && (
              <div className="chalk-card p-6 text-center text-sm text-[#c2d4c8]">
                Nenhum condomínio cadastrado ainda. Crie o primeiro acima!
              </div>
            )}

            {state.condominiums.map((c) => {
              const aptCount = state.apartments.filter(
                (a) => a.condoId === c.id && !a.hidden
              ).length;
              return (
                <div key={c.id} className="chalk-card p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-extrabold text-[#f4d35e]">
                        #{c.number} • {c.billingCycle.toUpperCase()}
                      </span>
                      <h3 className="text-base font-bold text-[#f4f7f2]">
                        {c.name}
                      </h3>
                      <p className="text-xs text-[#c2d4c8]">
                        Síndico: {c.sindicoName} ({c.sindicoEmail}) •{" "}
                        {aptCount} apto(s) ativos
                      </p>
                      <p className="text-[11px] text-[#c2d4c8] mt-1">
                        Link direto: <code>/?condo={c.number}</code>
                      </p>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleMaintenance(c)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                          c.maintenanceMode
                            ? "bg-amber-400/20 text-amber-300 border border-amber-300/40"
                            : "bg-white/10 text-[#c2d4c8]"
                        }`}
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        {c.maintenanceMode ? "Em Manutenção" : "Manutenção"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleActive(c)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                          c.isActive
                            ? "bg-emerald-400/20 text-emerald-300 border border-emerald-400/30"
                            : "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        {c.isActive ? "Ativo" : "Desativado"}
                      </button>
                    </div>
                  </div>

                  {c.maintenanceMode && (
                    <div>
                      <label className="block text-[11px] text-amber-300 mb-1">
                        Aviso de Manutenção exibido ao condomínio:
                      </label>
                      <input
                        type="text"
                        value={c.maintenanceMessage || ""}
                        onChange={(e) =>
                          updateCondominiumInDb(c.id, {
                            maintenanceMessage: e.target.value,
                          })
                        }
                        className="chalk-input w-full px-3 py-1.5 text-xs"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FINANCEIRO DO APP + PIX SUPER ADMIN + HISTÓRICO */}
      {activeTab === "financeiro" && (
        <div className="space-y-5">
          <form
            onSubmit={handleSaveSuperAdminPix}
            className="chalk-card p-4 space-y-2.5"
          >
            <h2 className="text-base font-extrabold text-[#f4f7f2] flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#f4d35e]" />
              Sua Chave Pix para Receber dos Síndicos
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={pixInput || state.superAdminPixKey || ""}
                onChange={(e) => setPixInput(e.target.value)}
                placeholder="CPF, CNPJ, E-mail ou Chave Aleatória"
                className="chalk-input flex-1 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-sm cursor-pointer"
              >
                Salvar Pix
              </button>
            </div>
            {pixSavedMsg && (
              <p className="text-xs text-emerald-300">{pixSavedMsg}</p>
            )}
          </form>

          {state.condominiums.map((c) => {
            const aptCount = Math.max(
              1,
              state.apartments.filter((a) => a.condoId === c.id && !a.hidden)
                .length
            );
            const multiplier = c.billingCycle === "anual" ? 12 : 1;
            const totalBruto = aptCount * c.appFeePerApt * multiplier;
            const parteSindico = aptCount * c.sindicoSharePerApt * multiplier;
            const liquidoPlataforma = totalBruto - parteSindico;

            return (
              <div key={c.id} className="chalk-card p-4 space-y-3">
                <div className="flex justify-between items-center gap-2">
                  <h3 className="font-bold text-[#f4f7f2]">
                    #{c.number} — {c.name} ({aptCount} aptos)
                  </h3>
                  <div className="flex items-center gap-2">
                    <select
                      value={c.billingCycle}
                      onChange={(e) =>
                        handleUpdatePricing(c.id, {
                          billingCycle: e.target.value as "mensal" | "anual",
                        })
                      }
                      className="chalk-input px-2.5 py-1 text-xs"
                    >
                      <option value="mensal">Mensal</option>
                      <option value="anual">Anual</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleGeneratePlatformInvoice(c)}
                      className="rounded-lg bg-[#f4d35e] text-[#183628] font-bold px-2.5 py-1 text-xs cursor-pointer"
                    >
                      + Cobrança
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="block text-[#c2d4c8] mb-1">
                      Valor/Apto (R$)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={c.appFeePerApt}
                      onChange={(e) =>
                        handleUpdatePricing(c.id, {
                          appFeePerApt: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="chalk-input w-full px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[#c2d4c8] mb-1">
                      Parte R$ 2,50 / Apto
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={c.sindicoSharePerApt}
                      onChange={(e) =>
                        handleUpdatePricing(c.id, {
                          sindicoSharePerApt: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="chalk-input w-full px-3 py-1.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-xs">
                  <div className="chalk-card-soft p-2.5">
                    <p className="text-[#c2d4c8]">Bruto ({c.billingCycle})</p>
                    <p className="font-extrabold text-sm text-[#f4f7f2]">
                      R$ {totalBruto.toFixed(2)}
                    </p>
                  </div>
                  <div className="chalk-card-soft p-2.5">
                    <p className="text-[#c2d4c8]">Repasse R$ 2,50</p>
                    <p className="font-extrabold text-sm text-[#f4d35e]">
                      R$ {parteSindico.toFixed(2)}
                    </p>
                  </div>
                  <div className="chalk-card-soft p-2.5">
                    <p className="text-[#c2d4c8]">Líquido Mínio</p>
                    <p className="font-extrabold text-sm text-emerald-300">
                      R$ {liquidoPlataforma.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Histórico de Pagamentos da Plataforma */}
          <div className="space-y-2.5">
            <h3 className="text-base font-extrabold text-[#f4f7f2]">
              Histórico de Pagamentos do App (Síndicos → Super Admin)
            </h3>
            {invoices.length === 0 && (
              <div className="chalk-card p-4 text-xs text-[#c2d4c8]">
                Nenhuma cobrança gerada ainda. Clique em &quot;+ Cobrança&quot; em um condomínio acima.
              </div>
            )}
            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="chalk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-bold text-[#f4f7f2]">
                    #{inv.condoNumber} — {inv.condoName} ({inv.monthRef})
                  </p>
                  <p className="text-xs text-[#c2d4c8]">
                    Bruto: R$ {inv.amount.toFixed(2)} • Líquido Mínio: R${" "}
                    {inv.netAmount.toFixed(2)}
                  </p>
                  {inv.receiptText && (
                    <p className="text-xs text-[#f4d35e] mt-1">
                      Comprovante do Síndico: {inv.receiptText}
                    </p>
                  )}
                </div>

                {inv.status === "pago" ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 bg-emerald-500/20 px-3 py-1.5 rounded-xl shrink-0">
                    <CheckCircle2 className="w-4 h-4" /> Recebido
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      updatePlatformInvoiceInDb(inv.id, {
                        status: "pago",
                        confirmedAt: today,
                      })
                    }
                    className="rounded-xl bg-emerald-400 text-[#142d21] font-extrabold px-3.5 py-2 text-xs cursor-pointer shrink-0"
                  >
                    Confirmar Recebimento
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACOMPANHAMENTO DE USO DA IA */}
      {activeTab === "ia" && (
        <div className="space-y-4">
          <div className="chalk-card p-5 space-y-2">
            <h2 className="text-lg font-extrabold text-[#f4f7f2]">
              Acompanhamento de Uso da IA
            </h2>
            <p className="text-xs text-[#c2d4c8]">
              Limite ativo por usuário: 3 perguntas/dia.
            </p>
            <div className="chalk-card-soft p-4 mt-2 flex items-center justify-between">
              <span className="text-sm text-[#c2d4c8]">
                Total de perguntas respondidas
              </span>
              <span className="text-2xl font-extrabold text-[#f4d35e]">
                {state.totalAiQuestionsAllTime}
              </span>
            </div>
          </div>
        </div>
      )}
    </InstagramShell>
  );
}
