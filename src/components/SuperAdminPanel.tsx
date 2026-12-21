"use client";

import React, { useState } from "react";
import {
  Bot,
  Building2,
  DollarSign,
  PlusCircle,
  Power,
  Shield,
} from "lucide-react";
import { InstagramShell, NavItem } from "@/components/InstagramShell";
import { MinioState } from "@/lib/demo-store";
import {
  createCondominiumInDb,
  provisionAuthUser,
  saveUserProfile,
  updateCondominiumInDb,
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
        appFeePerApt: 6.5,
        sindicoSharePerApt: 2.5,
        billingCycle,
        sindicoEmail: cleanEmail,
        sindicoName: sindicoName.trim() || "Síndico",
        createdAt: new Date().toISOString().slice(0, 10),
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

  async function handleUpdatePricing(
    condoId: string,
    patch: Partial<
      Pick<Condominium, "appFeePerApt" | "sindicoSharePerApt" | "billingCycle">
    >
  ) {
    await updateCondominiumInDb(condoId, patch);
  }

  return (
    <InstagramShell
      user={user}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={onLogout}
    >
      {/* CONDOMÍNIOS + CRIAR CONTA DO SÍNDICO */}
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
                <div key={c.id} className="chalk-card p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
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

                    <button
                      type="button"
                      onClick={() => handleToggleActive(c)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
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
              );
            })}
          </div>
        </div>
      )}

      {/* FINANCEIRO DO APP (R$ 6,50 / R$ 2,50) */}
      {activeTab === "financeiro" && (
        <div className="space-y-4">
          <div className="chalk-card p-4">
            <h2 className="text-lg font-extrabold text-[#f4f7f2] flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#f4d35e]" />
              Financeiro da Plataforma (Por Apartamento)
            </h2>
            <p className="text-xs text-[#c2d4c8]">
              Configure o valor por apartamento (padrão R$ 6,50) e a parte de
              repasse (R$ 2,50) no plano mensal ou anual.
            </p>
          </div>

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
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-[#f4f7f2]">
                    #{c.number} — {c.name} ({aptCount} aptos)
                  </h3>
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
