"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  DollarSign,
  ImagePlus,
  LogIn,
  MessageCircle,
  Pencil,
  PlusCircle,
  Power,
  Shield,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import { InstagramShell, NavItem } from "@/components/InstagramShell";
import { MinioState } from "@/lib/demo-store";
import { resizeCondoCoverImage } from "@/lib/image-utils";
import {
  createCondominiumInDb,
  deleteCondominiumCascadeInDb,
  provisionAuthUser,
  savePlatformConfig,
  saveUserProfile,
  updateCondominiumInDb,
  updatePlatformInvoiceInDb,
  uploadCondoFile,
} from "@/lib/firestore-service";
import { Condominium, UserProfile } from "@/types/minio";

interface SuperAdminPanelProps {
  user: UserProfile;
  state: MinioState;
  onLogout: () => void;
  onAccessAsSindico?: (condo: Condominium) => void;
}

export function SuperAdminPanel({
  user,
  state,
  onLogout,
  onAccessAsSindico,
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
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  const cfg = state.platformConfig || {
    superAdminPixKey: state.superAdminPixKey || "",
    monthlyPlanPrice: 80,
    annualPlanPrice: 800,
    defaultDueDay: 10,
    supportWhatsapp: "",
  };

  const [pixInput, setPixInput] = useState(cfg.superAdminPixKey);
  const [monthlyPriceInput, setMonthlyPriceInput] = useState(
    String(cfg.monthlyPlanPrice)
  );
  const [annualPriceInput, setAnnualPriceInput] = useState(
    String(cfg.annualPlanPrice)
  );
  const [dueDayInput, setDueDayInput] = useState(String(cfg.defaultDueDay));
  const [whatsappInput, setWhatsappInput] = useState(cfg.supportWhatsapp || "");
  const [cfgSavedMsg, setCfgSavedMsg] = useState("");
  const [deletingCondo, setDeletingCondo] = useState<Condominium | null>(null);
  const [confirmDeleteText, setConfirmDeleteText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedInviteId, setCopiedInviteId] = useState<string | null>(null);
  const [editingCondoId, setEditingCondoId] = useState<string | null>(null);
  const [editingCondoName, setEditingCondoName] = useState("");
  const [savingRename, setSavingRename] = useState(false);

  function suggestSindicoEmail(fullName: string): string {
    const tokens = fullName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .trim()
      .split(/\s+/)
      .filter((t) => t && !["sr", "sra", "dr", "dra"].includes(t));
    const first = tokens[0] || "";
    return first ? `sindicancia${first}@cminio.com.br` : "";
  }

  function buildSindicoInviteText(c: Condominium): string {
    const baseUrl =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://cminio.com.br";
    return `Olá, ${c.sindicoName}! Tudo bem?\n\nEncontrei uma solução simples e imediata para simplificar a regulamentação de sua sindicância e a gestão do condomínio *${c.name} (#${c.number})*.\n\nJá vem com documentação pronta para regularizar a sindicância e organizar as dívidas do condomínio: basta inserir os números dos apartamentos e fixar o convite no grupo de WhatsApp. Pronto! É gratuito para testar por 1 mês e, quando quiser adotar é um valor mínimo, além disso você recebe 30% de volta por sua indicação e uso — tudo resolvido de forma simples, fácil e lucrativa.\n\n• Acesse pelo link: ${baseUrl}/?condo=${c.number}\n• E-mail temporário de acesso: ${c.sindicoEmail}\n• Atenção: este e-mail e a senha inicial são temporários — altere ambos logo no primeiro acesso na aba Config.\n\nTente! Se precisar de minha ajuda, estarei aqui para isso. Boa gestão e obrigado por sua atenção!`;
  }

  useEffect(() => {
    setPixInput(cfg.superAdminPixKey);
    setMonthlyPriceInput(String(cfg.monthlyPlanPrice));
    setAnnualPriceInput(String(cfg.annualPlanPrice));
    setDueDayInput(String(cfg.defaultDueDay));
    setWhatsappInput(cfg.supportWhatsapp || "");
  }, [
    cfg.superAdminPixKey,
    cfg.monthlyPlanPrice,
    cfg.annualPlanPrice,
    cfg.defaultDueDay,
    cfg.supportWhatsapp,
  ]);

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
      let imageUrl =
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80";

      if (newImageFile) {
        const optimized = await resizeCondoCoverImage(newImageFile);
        try {
          imageUrl = await uploadCondoFile(
            `condos/${condoId}/cover-${Date.now()}-${optimized.name}`,
            optimized
          );
        } catch {
          imageUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve(
                typeof reader.result === "string" ? reader.result : imageUrl
              );
            reader.readAsDataURL(optimized);
          });
        }
      }

      const trialEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);

      const newCondo: Condominium = {
        id: condoId,
        number: newNumber.trim(),
        name: newName.trim(),
        imageUrl,
        whatsappGroupUrl: "",
        pixKey: "",
        monthlyFee: 100,
        dueDay: 10,
        extraFeeDueDay: 20,
        isActive: true,
        maintenanceMode: false,
        maintenanceMessage:
          "Sistema em manutenção por pendência financeira. O Síndico deve regularizar via Pix.",
        appFeePerApt: 0,
        sindicoSharePerApt: 0,
        billingCycle,
        sindicoEmail: cleanEmail,
        sindicoName: sindicoName.trim() || "Síndico",
        trialEndsAt: trialEnd,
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
      setNewImageFile(null);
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

  async function handleSavePlatformConfig(e: React.FormEvent) {
    e.preventDefault();
    const monthly = Math.max(0, parseFloat(monthlyPriceInput) || 0);
    const annual = Math.max(0, parseFloat(annualPriceInput) || 0);
    const due = Math.min(28, Math.max(1, parseInt(dueDayInput, 10) || 10));

    await savePlatformConfig({
      superAdminPixKey: pixInput.trim(),
      monthlyPlanPrice: monthly,
      annualPlanPrice: annual,
      defaultDueDay: due,
      supportWhatsapp: whatsappInput.replace(/\D/g, ""),
    });
    setCfgSavedMsg("Configurações de cobrança salvas!");
    setTimeout(() => setCfgSavedMsg(""), 2500);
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
                onChange={(e) => {
                  const val = e.target.value;
                  setSindicoName(val);
                  if (
                    !sindicoEmail ||
                    sindicoEmail.endsWith("@cminio.com.br")
                  ) {
                    setSindicoEmail(suggestSindicoEmail(val));
                  }
                }}
                className="chalk-input px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="E-mail temporário (ex: sindicancianome@cminio.com.br)"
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
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#c2d4c8] mb-1">
                  Foto do Condomínio (opcional — exibida na tela de login)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setNewImageFile(e.target.files?.[0] || null)
                  }
                  className="text-xs text-[#c2d4c8] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#26533e] file:text-[#f4d35e] file:font-bold cursor-pointer"
                />
              </div>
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
                    <div className="flex items-start gap-3">
                      <img
                        src={c.imageUrl}
                        alt={c.name}
                        className="w-12 h-12 rounded-xl object-cover border border-[#f4d35e]/40 shrink-0 mt-0.5"
                      />
                      <div>
                        <span className="text-xs font-extrabold text-[#f4d35e]">
                          #{c.number} • {c.billingCycle.toUpperCase()}
                        </span>
                        {editingCondoId === c.id ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const trimmed = editingCondoName.trim();
                              if (!trimmed || savingRename) return;
                              setSavingRename(true);
                              try {
                                await updateCondominiumInDb(c.id, {
                                  name: trimmed,
                                });
                                setEditingCondoId(null);
                              } finally {
                                setSavingRename(false);
                              }
                            }}
                            className="flex flex-wrap items-center gap-1.5 mt-1 mb-1"
                          >
                            <input
                              type="text"
                              value={editingCondoName}
                              onChange={(e) =>
                                setEditingCondoName(e.target.value)
                              }
                              autoFocus
                              className="chalk-input px-2.5 py-1 text-sm font-bold text-[#f4f7f2] w-48 sm:w-64"
                              placeholder="Nome do condomínio"
                            />
                            <button
                              type="submit"
                              disabled={savingRename || !editingCondoName.trim()}
                              title="Salvar nome"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#f4d35e] text-[#183628] text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Salvar
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCondoId(null)}
                              title="Cancelar"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 text-[#c2d4c8] text-xs font-bold cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        ) : (
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-[#f4f7f2]">
                              {c.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCondoId(c.id);
                                setEditingCondoName(c.name);
                              }}
                              title="Alterar nome do condomínio"
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/5 hover:bg-white/15 text-[#c2d4c8] hover:text-[#f4d35e] text-[11px] cursor-pointer transition"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                        <p className="text-xs text-[#c2d4c8]">
                          Síndico: {c.sindicoName} ({c.sindicoEmail}) •{" "}
                          {aptCount} apto(s) ativos
                        </p>
                        <p className="text-[11px] text-[#c2d4c8] mt-1">
                          Link direto: <code>/?condo={c.number}</code>
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(
                                buildSindicoInviteText(c)
                              );
                              setCopiedInviteId(c.id);
                              setTimeout(() => setCopiedInviteId(null), 2000);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#26533e] text-[#f4d35e] text-[11px] font-bold cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            {copiedInviteId === c.id
                              ? "Convite Copiado!"
                              : "Copiar Convite do Síndico"}
                          </button>
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(buildSindicoInviteText(c))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#25D366] text-[#0b2617] text-[11px] font-bold"
                          >
                            <MessageCircle className="w-3 h-3" />
                            Chamar no WhatsApp
                          </a>
                          <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[#f4f7f2] text-[11px] font-bold cursor-pointer">
                            <ImagePlus className="w-3 h-3 text-[#f4d35e]" />
                            Alterar Foto
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const optimized =
                                  await resizeCondoCoverImage(file);
                                try {
                                  const url = await uploadCondoFile(
                                    `condos/${c.id}/cover-${Date.now()}-${optimized.name}`,
                                    optimized
                                  );
                                  await updateCondominiumInDb(c.id, {
                                    imageUrl: url,
                                  });
                                } catch {
                                  const reader = new FileReader();
                                  reader.onload = async () => {
                                    if (typeof reader.result === "string") {
                                      await updateCondominiumInDb(c.id, {
                                        imageUrl: reader.result,
                                      });
                                    }
                                  };
                                  reader.readAsDataURL(optimized);
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      {onAccessAsSindico && (
                        <button
                          type="button"
                          onClick={() => onAccessAsSindico(c)}
                          title="Entrar diretamente no painel deste Síndico"
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#f4d35e] text-[#183628] hover:brightness-105 cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          Acessar como Síndico
                        </button>
                      )}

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

                      <button
                        type="button"
                        onClick={() => {
                          setDeletingCondo(c);
                          setConfirmDeleteText("");
                        }}
                        title="Excluir condomínio permanentemente"
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-400/30 hover:bg-rose-500/25 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Excluir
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

      {/* FINANCEIRO: VALORES FIXOS MENSAL/ANUAL, VENCIMENTO PADRÃO E PIX */}
      {activeTab === "financeiro" && (
        <div className="space-y-5">
          <form
            onSubmit={handleSavePlatformConfig}
            className="chalk-card p-4 space-y-3"
          >
            <h2 className="text-base font-extrabold text-[#f4f7f2] flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#f4d35e]" />
              Valores Fixos da Assinatura, Vencimento e Pix
            </h2>
            <p className="text-xs text-[#c2d4c8]">
              Valores fixos cobrados ao Síndico (independente do número de
              apartamentos).
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[#c2d4c8] mb-1">
                  Sua Chave Pix para Receber dos Síndicos
                </label>
                <input
                  type="text"
                  value={pixInput}
                  onChange={(e) => setPixInput(e.target.value)}
                  placeholder="CPF, CNPJ, E-mail ou Chave Aleatória"
                  className="chalk-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[#c2d4c8] mb-1">
                  Pagamento Mensal (R$)
                </label>
                <input
                  type="number"
                  step="1"
                  value={monthlyPriceInput}
                  onChange={(e) => setMonthlyPriceInput(e.target.value)}
                  className="chalk-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[#c2d4c8] mb-1">
                  Pagamento Anual (R$)
                </label>
                <input
                  type="number"
                  step="1"
                  value={annualPriceInput}
                  onChange={(e) => setAnnualPriceInput(e.target.value)}
                  className="chalk-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[#c2d4c8] mb-1">
                  Dia Padrão de Vencimento (1 a 28)
                </label>
                <input
                  type="number"
                  min={1}
                  max={28}
                  value={dueDayInput}
                  onChange={(e) => setDueDayInput(e.target.value)}
                  className="chalk-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[#c2d4c8] mb-1">
                  WhatsApp de Contato / Solicitações (com DDD)
                </label>
                <input
                  type="text"
                  value={whatsappInput}
                  onChange={(e) => setWhatsappInput(e.target.value)}
                  placeholder="Ex: 5511999999999"
                  className="chalk-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            {cfgSavedMsg && (
              <p className="text-xs text-emerald-300">{cfgSavedMsg}</p>
            )}

            <button
              type="submit"
              className="rounded-xl bg-[#f4d35e] text-[#183628] font-bold px-4 py-2 text-sm cursor-pointer"
            >
              Salvar Configurações
            </button>
          </form>

          {/* Plano Ativo por Condomínio (Mensal ou Anual) */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-[#f4d35e]">
              Plano Ativo por Condomínio
            </h3>
            {state.condominiums.map((c) => {
              const planValue =
                c.billingCycle === "anual"
                  ? cfg.annualPlanPrice
                  : cfg.monthlyPlanPrice;

              return (
                <div
                  key={c.id}
                  className="chalk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="font-bold text-[#f4f7f2]">
                      #{c.number} — {c.name}
                    </h4>
                    <p className="text-xs text-[#c2d4c8]">
                      Síndico: {c.sindicoName} • Vencimento todo dia{" "}
                      {cfg.defaultDueDay}
                    </p>
                    <p className="text-sm font-extrabold text-[#f4d35e] mt-1">
                      {c.billingCycle === "anual"
                        ? `Anual: R$ ${planValue.toFixed(2)}`
                        : `Mensal: R$ ${planValue.toFixed(2)}`}
                    </p>
                  </div>

                  <select
                    value={c.billingCycle}
                    onChange={(e) =>
                      updateCondominiumInDb(c.id, {
                        billingCycle: e.target.value as "mensal" | "anual",
                      })
                    }
                    className="chalk-input px-3 py-2 text-xs font-bold shrink-0"
                  >
                    <option value="mensal">Ativar Plano Mensal</option>
                    <option value="anual">Ativar Plano Anual</option>
                  </select>
                </div>
              );
            })}
          </div>

          {/* Histórico de Pagamentos da Plataforma */}
          <div className="space-y-2.5">
            <h3 className="text-base font-extrabold text-[#f4f7f2]">
              Histórico de Pagamentos dos Síndicos
            </h3>
            {invoices.length === 0 && (
              <div className="chalk-card p-4 text-xs text-[#c2d4c8]">
                Nenhum pagamento de assinatura registrado pelos síndicos ainda.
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
                    Valor: R$ {inv.amount.toFixed(2)}
                    {inv.dueDate ? ` • Venc: ${inv.dueDate}` : ""}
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
      {/* Modal de PERIGO para exclusão de condomínio */}
      {deletingCondo && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="chalk-card w-full max-w-md p-5 space-y-4 border border-rose-400/50">
            <div className="flex items-center gap-2 text-rose-300 font-extrabold text-base">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>PERIGO: Excluir Condomínio #{deletingCondo.number}</span>
            </div>
            <p className="text-xs text-[#c2d4c8] leading-relaxed">
              Esta ação é <strong className="text-rose-300">irreversível</strong>{" "}
              e apagará permanentemente o condomínio{" "}
              <strong className="text-[#f4f7f2]">{deletingCondo.name}</strong>{" "}
              e todos os seus registros (apartamentos, pagamentos, orçamentos,
              eventos, documentos, planos, ocorrências, acordos e faturas).
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#f4d35e] mb-1">
                Para confirmar, digite o número do condomínio (
                {deletingCondo.number}):
              </label>
              <input
                type="text"
                value={confirmDeleteText}
                onChange={(e) => setConfirmDeleteText(e.target.value)}
                placeholder={deletingCondo.number}
                className="chalk-input w-full px-3 py-2 text-sm font-bold"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDeletingCondo(null)}
                disabled={isDeleting}
                className="flex-1 rounded-xl bg-white/10 text-white py-2.5 text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={
                  isDeleting ||
                  confirmDeleteText.trim() !== deletingCondo.number.trim()
                }
                onClick={async () => {
                  setIsDeleting(true);
                  try {
                    await deleteCondominiumCascadeInDb(deletingCondo.id);
                    setDeletingCondo(null);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="flex-1 rounded-xl bg-rose-600 text-white py-2.5 text-sm font-extrabold cursor-pointer disabled:opacity-40"
              >
                {isDeleting ? "Excluindo..." : "Excluir Permanentemente"}
              </button>
            </div>
          </div>
        </div>
      )}
    </InstagramShell>
  );
}
