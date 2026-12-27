"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import {
  AlertTriangle,
  BookOpen,
  Building2,
  Lock,
  Mail,
  MessageCircle,
  User,
  UserPlus,
} from "lucide-react";
import { CminioLogo } from "@/components/CminioLogo";
import { auth } from "@/lib/firebase";
import {
  createCondominiumInDb,
  fetchCondoApartmentsForFirstAccess,
  resolveUserProfile,
  saveUserProfile,
  SUPER_ADMIN_EMAIL,
  updateApartmentInDb,
} from "@/lib/firestore-service";
import {
  Apartment,
  Condominium,
  PlatformConfig,
  UserProfile,
} from "@/types/minio";

interface LoginScreenProps {
  condos: Condominium[];
  initialCondoNumber?: string;
  initialMode?: "login" | "first_access";
  platformConfig?: PlatformConfig;
  onLogin: (user: UserProfile) => void;
}

export function LoginScreen({
  condos,
  initialCondoNumber = "",
  initialMode = "login",
  platformConfig,
  onLogin,
}: LoginScreenProps) {
  const [mode, setMode] = useState<"login" | "first_access">(initialMode);
  const isCondoLocked = Boolean(initialCondoNumber.trim());

  useEffect(() => {
    if (initialMode === "first_access") {
      setMode("first_access");
    }
  }, [initialMode]);
  const [condoNumber, setCondoNumber] = useState(initialCondoNumber);
  const [newCondoName, setNewCondoName] = useState("");
  const [newSindicoName, setNewSindicoName] = useState("");
  const [sindicoTermsAccepted, setSindicoTermsAccepted] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [resetMsg, setResetMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Estados do Primeiro Acesso do Residente
  const [condoApts, setCondoApts] = useState<Apartment[]>([]);
  const [loadingApts, setLoadingApts] = useState(false);
  const [selectedAptId, setSelectedAptId] = useState("");
  const [residentType, setResidentType] = useState<
    "proprietario" | "inquilino"
  >("proprietario");
  const [ownerName, setOwnerName] = useState("");
  const [ownerCpf, setOwnerCpf] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [residentName, setResidentName] = useState("");
  const [residentCpf, setResidentCpf] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const matchedCondo = condos.find((c) => c.number === condoNumber.trim());
  const selectedApt = condoApts.find((a) => a.id === selectedAptId);
  const isAptOccupied = Boolean(
    selectedApt && (selectedApt.activated || selectedApt.residentEmail)
  );

  useEffect(() => {
    if (mode !== "first_access" || !matchedCondo) {
      setCondoApts([]);
      return;
    }
    let active = true;
    setLoadingApts(true);
    fetchCondoApartmentsForFirstAccess(matchedCondo.id)
      .then((list) => {
        if (active) setCondoApts(list);
      })
      .finally(() => {
        if (active) setLoadingApts(false);
      });
    return () => {
      active = false;
    };
  }, [mode, matchedCondo]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Informe seu e-mail e senha para entrar.");
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );
      const profile = await resolveUserProfile(cred.user.uid, normalizedEmail);

      if (!profile) {
        setError(
          "Sua conta ainda não está vinculada a nenhum condomínio. Fale com o Síndico ou Super Admin."
        );
        return;
      }

      if (
        profile.role !== "super_admin" &&
        condoNumber.trim() &&
        profile.condoNumber &&
        profile.condoNumber !== condoNumber.trim()
      ) {
        setError(
          `Este e-mail pertence ao Condomínio #${profile.condoNumber}, e não ao #${condoNumber.trim()}.`
        );
        return;
      }

      onLogin(profile);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        if (normalizedEmail === SUPER_ADMIN_EMAIL) {
          setError(
            "Super Admin não encontrado ou senha incorreta. Confira se criou criedivulguee@gmail.com no Firebase Authentication."
          );
        } else {
          setError(
            "E-mail ou senha inválidos. Confira os dados e tente novamente."
          );
        }
      } else {
        setError("Não foi possível entrar agora. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSindicoSelfRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const cleanCondoName = newCondoName.trim();
    const cleanSindicoName = newSindicoName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanCondoName) {
      setError("Informe o nome do seu condomínio.");
      return;
    }
    if (!cleanSindicoName) {
      setError("Informe o seu nome (Síndico).");
      return;
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Informe um e-mail válido.");
      return;
    }
    if (cleanEmail.endsWith("@cminio.com.br")) {
      setError("Informe o seu e-mail pessoal ou profissional definitivo.");
      return;
    }
    if (password.length < 6) {
      setError("Crie uma senha com pelo menos 6 caracteres.");
      return;
    }
    if (!sindicoTermsAccepted) {
      setError(
        "Marque a confirmação de que você é candidato(a) ou já síndico(a) do condomínio informado."
      );
      return;
    }

    setLoading(true);
    try {
      const maxNum = condos.reduce((acc, c) => {
        const parsed = parseInt(c.number.replace(/\D/g, ""), 10);
        return Number.isFinite(parsed) && parsed > acc ? parsed : acc;
      }, 0);
      const generatedNumber = String(maxNum + 1).padStart(3, "0");

      const cred = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );

      const newCondo: Condominium = {
        id: `condo-${generatedNumber}-${Date.now()}`,
        number: generatedNumber,
        name: cleanCondoName,
        sindicoName: cleanSindicoName,
        sindicoEmail: cleanEmail,
        pixKey: "",
        whatsappGroupUrl: "",
        imageUrl: "/login-bg.jpg",
        monthlyFee: 100,
        dueDay: platformConfig?.defaultDueDay ?? 10,
        extraFeeDueDay: platformConfig?.defaultDueDay ?? 10,
        billingCycle: "mensal",
        appFeePerApt: 0,
        sindicoSharePerApt: 0,
        trialEndsAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ).toISOString(),
        isActive: true,
        maintenanceMode: false,
        noticeBoard: "",
        createdAt: new Date().toISOString().slice(0, 10),
      };

      await createCondominiumInDb(newCondo);

      const profile: UserProfile = {
        uid: cred.user.uid,
        name: cleanSindicoName,
        email: cleanEmail,
        role: "sindico",
        condoId: newCondo.id,
        condoNumber: newCondo.number,
      };
      await saveUserProfile(profile);
      onLogin(profile);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/email-already-in-use") {
        setError(
          "Este e-mail já possui uma conta. Volte para 'Já tenho acesso' ou use outro e-mail."
        );
      } else {
        setError(
          "Não foi possível criar o condomínio agora. Confira os dados e tente novamente."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleFirstAccessSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!matchedCondo) {
      setError("Informe um número de condomínio válido.");
      return;
    }
    if (!selectedApt) {
      setError("Selecione o número do seu apartamento.");
      return;
    }
    if (isAptOccupied) {
      setError(
        "Este apartamento já foi ocupado por outro acesso. Informe ao Síndico para corrigir."
      );
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Informe um e-mail válido para seu acesso.");
      return;
    }
    if (password.length < 6) {
      setError("Crie uma senha com pelo menos 6 caracteres.");
      return;
    }

    const finalOwnerName =
      residentType === "proprietario"
        ? ownerName.trim() || residentName.trim()
        : ownerName.trim() || "Proprietário (a informar)";
    const finalResidentName =
      residentType === "proprietario"
        ? ownerName.trim() || residentName.trim()
        : residentName.trim();

    if (!finalResidentName) {
      setError("Informe o seu nome completo.");
      return;
    }
    if (!termsAccepted) {
      setError("Você precisa ler e marcar ciência dos termos para continuar.");
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );
      const nowIso = new Date().toLocaleString("pt-BR");

      await updateApartmentInDb(selectedApt.id, {
        residentType,
        ownerName: finalOwnerName,
        ownerCpf: ownerCpf.trim(),
        ownerPhone: ownerPhone.trim(),
        residentName: finalResidentName,
        residentCpf:
          residentType === "proprietario"
            ? ownerCpf.trim()
            : residentCpf.trim(),
        residentEmail: cleanEmail,
        activated: true,
        activatedAt: nowIso,
        termsAcceptedAt: nowIso,
      });

      const profile: UserProfile = {
        uid: cred.user.uid,
        name: finalResidentName,
        email: cleanEmail,
        role: "residente",
        condoId: matchedCondo.id,
        condoNumber: matchedCondo.number,
        apartmentNumber: selectedApt.number,
        residentType,
      };
      await saveUserProfile(profile);
      onLogin(profile);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/email-already-in-use") {
        setError(
          "Este e-mail já possui uma conta. Volte para 'Entrar' ou use outro e-mail."
        );
      } else {
        setError(
          "Não foi possível concluir seu primeiro acesso. Confira os dados e tente novamente."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError("");
    setResetMsg("");
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError(
        "Digite seu e-mail acima antes de clicar em 'Esqueci minha senha'."
      );
      return;
    }
    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
      setResetMsg(
        `Enviamos um link de redefinição de senha para ${normalizedEmail}. Verifique sua caixa de entrada ou spam.`
      );
    } catch {
      setError(
        "Não foi possível enviar o e-mail de recuperação. Confira o endereço."
      );
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative bg-cover bg-center"
      style={{ backgroundImage: "url('/login-bg.jpg')" }}
    >
      <div className="absolute inset-0 bg-[#142d21]/82 backdrop-blur-[2px]" />
      <div className="w-full max-w-md space-y-4 relative z-10">
        {/* Card com Foto e Número Único do Condomínio */}
        <div className="chalk-card overflow-hidden">
          {matchedCondo ? (
            <div className="relative h-44 sm:h-48 w-full bg-[#142d21]">
              <img
                src={matchedCondo.imageUrl}
                alt={matchedCondo.name}
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#142d21] via-[#142d21]/40 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                <h1 className="text-xl font-extrabold text-white leading-tight">
                  {matchedCondo.name}
                </h1>
                <div className="shrink-0 flex flex-col items-end gap-1.5">
                  {matchedCondo.whatsappGroupUrl && (
                    <a
                      href={matchedCondo.whatsappGroupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 rounded-full bg-[#25D366] text-[#0b2617] font-bold px-3 py-1.5 text-xs shadow"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Grupo
                    </a>
                  )}
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#f4d35e] text-[#183628] text-xs font-extrabold tracking-wide">
                    CONDOMÍNIO #{matchedCondo.number}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center bg-[#142d21] border-b border-white/10 flex flex-col items-center">
              <CminioLogo size={56} className="mb-2" />
              <h1 className="text-2xl font-black tracking-wider text-[#f4f7f2]">
                C<span className="text-[#f4d35e]">MINIO</span>
              </h1>
              <p className="text-xs text-[#c2d4c8] mt-0.5">
                Regulação e Gestão simples para condomínios populares
              </p>
            </div>
          )}

          {/* Alternador Entrar / Primeiro Acesso */}
          <div className="grid grid-cols-2 border-b border-white/10 bg-[#142d21]/70 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`py-2.5 cursor-pointer transition ${mode === "login"
                  ? "text-[#f4d35e] border-b-2 border-[#f4d35e] bg-[#204634]/50"
                  : "text-[#c2d4c8]"
                }`}
            >
              Já tenho acesso
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("first_access");
                setError("");
              }}
              className={`py-2.5 flex items-center justify-center gap-1 cursor-pointer transition ${mode === "first_access"
                  ? "text-[#f4d35e] border-b-2 border-[#f4d35e] bg-[#204634]/50"
                  : "text-[#c2d4c8]"
                }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              {isCondoLocked ? "Primeiro Acesso" : "Solicitar / Testar"}
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                  {isCondoLocked
                    ? "Número do Condomínio (fixo pelo link)"
                    : "Número do Condomínio"}
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-[#f4d35e] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={condoNumber}
                    readOnly={isCondoLocked}
                    tabIndex={isCondoLocked ? -1 : undefined}
                    onChange={(e) => {
                      if (!isCondoLocked) setCondoNumber(e.target.value);
                    }}
                    placeholder="Ex: 1042 (Super Admin pode deixar vazio)"
                    className={`chalk-input w-full pl-9 pr-9 py-2.5 text-sm font-bold tracking-wider ${isCondoLocked ? "cursor-not-allowed opacity-85" : ""
                      }`}
                  />
                  {isCondoLocked && (
                    <Lock className="w-3.5 h-3.5 text-[#c2d4c8]/70 absolute right-3 top-3.5" />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                  Seu E-mail
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#c2d4c8] absolute left-3 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seunome@email.com"
                    className="chalk-input w-full pl-9 pr-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                  Sua Senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#c2d4c8] absolute left-3 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="chalk-input w-full pl-9 pr-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs text-[#fb7185] bg-[#fb7185]/10 border border-[#fb7185]/30 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              {resetMsg && (
                <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-lg px-3 py-2">
                  {resetMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#f4d35e] text-[#183628] font-extrabold py-3 text-sm hover:brightness-105 active:scale-[0.99] transition cursor-pointer disabled:opacity-50"
              >
                {loading ? "Entrando..." : "Entrar no CMINIO"}
              </button>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="w-full text-center text-xs text-[#c2d4c8] hover:text-[#f4d35e] underline cursor-pointer pt-1"
              >
                Esqueci minha senha
              </button>
            </form>
          ) : !isCondoLocked ? (
            <form
              onSubmit={handleSindicoSelfRegister}
              className="p-5 space-y-3 max-h-[65vh] overflow-y-auto"
            >
              <div className="bg-[#142d21] border border-[#f4d35e]/30 rounded-xl p-3.5 space-y-2.5 text-xs">
                <div>
                  <strong className="text-[#f4d35e] text-sm block">
                    Comece em 3 passos simples (1 mês grátis)
                  </strong>
                  <p className="text-[#c2d4c8] leading-snug mt-0.5">
                    Documentação pronta para regularizar a sindicância,
                    organizar pagamentos via Pix e dar transparência ao
                    condomínio.
                  </p>
                </div>

                <div className="space-y-1.5 text-[11px] text-[#c2d4c8]">
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-[#f4d35e] text-[#183628] font-black flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      1
                    </span>
                    <span>
                      <strong className="text-[#f4f7f2]">
                        Crie o condomínio em segundos:
                      </strong>{" "}
                      informe o nome do prédio, seu nome, e-mail e senha. O
                      número único é gerado automaticamente.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-[#f4d35e] text-[#183628] font-black flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      2
                    </span>
                    <span>
                      <strong className="text-[#f4f7f2]">
                        Configure Pix, grupo e apartamentos:
                      </strong>{" "}
                      insira sua chave Pix, o link do WhatsApp e os números dos
                      apartamentos.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-[#f4d35e] text-[#183628] font-black flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      3
                    </span>
                    <span>
                      <strong className="text-[#f4f7f2]">
                        Fixe o convite no grupo do WhatsApp:
                      </strong>{" "}
                      os moradores entram pelo link no Primeiro Acesso, com
                      documentos e prestação de contas.
                    </span>
                  </div>
                </div>

                <div className="pt-1 border-t border-white/10">
                  <Link
                    href="/manual"
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#f4d35e] hover:underline"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Ler Manual Completo
                  </Link>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                  Nome do Condomínio
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-[#f4d35e] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={newCondoName}
                    onChange={(e) => setNewCondoName(e.target.value)}
                    placeholder="Ex: Residencial Jardim das Flores"
                    className="chalk-input w-full pl-9 pr-3 py-2.5 text-sm font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                  Seu Nome (Síndico)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#c2d4c8] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={newSindicoName}
                    onChange={(e) => setNewSindicoName(e.target.value)}
                    placeholder="Ex: João Silva"
                    className="chalk-input w-full pl-9 pr-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                  Seu E-mail
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#c2d4c8] absolute left-3 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seunome@email.com"
                    className="chalk-input w-full pl-9 pr-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                  Crie sua Senha (mín. 6 caracteres)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#c2d4c8] absolute left-3 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="chalk-input w-full pl-9 pr-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#c2d4c8] bg-[#142d21] border border-white/10 rounded-xl p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sindicoTermsAccepted}
                  onChange={(e) => setSindicoTermsAccepted(e.target.checked)}
                  className="mt-0.5 accent-[#f4d35e] shrink-0"
                />
                <span className="leading-snug">
                  Declaro ser candidato(a) ou já síndico(a) do condomínio
                  informado, iniciando a organização inicial com 1 mês gratuito
                  de teste no CMINIO.
                </span>
              </label>

              {error && (
                <p className="text-xs text-[#fb7185] bg-[#fb7185]/10 border border-[#fb7185]/30 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#f4d35e] text-[#183628] font-extrabold py-3 text-sm hover:brightness-105 active:scale-[0.99] transition cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? "Criando seu condomínio..."
                  : "Criar Condomínio e Testar Grátis"}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleFirstAccessSubmit}
              className="p-5 space-y-3 max-h-[70vh] overflow-y-auto"
            >
              <div>
                <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                  {isCondoLocked
                    ? "Número do Condomínio (fixo pelo link)"
                    : "Número do Condomínio"}
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-[#f4d35e] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={condoNumber}
                    readOnly={isCondoLocked}
                    tabIndex={isCondoLocked ? -1 : undefined}
                    onChange={(e) => {
                      if (!isCondoLocked) {
                        setCondoNumber(e.target.value);
                        setSelectedAptId("");
                      }
                    }}
                    placeholder="Digite o nº do condomínio (ex: 1042)"
                    className={`chalk-input w-full pl-9 pr-9 py-2.5 text-sm font-bold tracking-wider ${isCondoLocked ? "cursor-not-allowed opacity-85" : ""
                      }`}
                  />
                  {isCondoLocked && (
                    <Lock className="w-3.5 h-3.5 text-[#c2d4c8]/70 absolute right-3 top-3.5" />
                  )}
                </div>
              </div>

              {matchedCondo && (
                <div>
                  <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                    Selecione seu Apartamento
                  </label>
                  <select
                    value={selectedAptId}
                    onChange={(e) => setSelectedAptId(e.target.value)}
                    className="chalk-input w-full px-3 py-2.5 text-sm"
                  >
                    <option value="">
                      {loadingApts
                        ? "Carregando apartamentos..."
                        : condoApts.length === 0
                          ? "Nenhum apartamento cadastrado pelo Síndico"
                          : "Escolha o número do seu apartamento..."}
                    </option>
                    {condoApts.map((a) => {
                      const occupied = Boolean(a.activated || a.residentEmail);
                      return (
                        <option key={a.id} value={a.id}>
                          Apto {a.number}{" "}
                          {occupied ? "(Já ocupado)" : "(Disponível)"}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {selectedApt && isAptOccupied && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs space-y-2">
                  <div className="flex items-start gap-2 text-rose-300 font-bold">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      O Apto {selectedApt.number} já foi ocupado por outro
                      acesso.
                    </span>
                  </div>
                  <p className="text-[#c2d4c8]">
                    Se alguém selecionou o seu apartamento por erro, informe ao
                    Síndico ({matchedCondo?.sindicoName}) para liberar a unidade
                    no painel dele.
                  </p>
                  {matchedCondo?.whatsappGroupUrl && (
                    <a
                      href={matchedCondo.whatsappGroupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] text-[#0b2617] font-bold px-3 py-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Avisar Síndico no Grupo WhatsApp
                    </a>
                  )}
                </div>
              )}

              {selectedApt && !isAptOccupied && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                      Você é:
                    </label>
                    <select
                      value={residentType}
                      onChange={(e) =>
                        setResidentType(
                          e.target.value as "proprietario" | "inquilino"
                        )
                      }
                      className="chalk-input w-full px-3 py-2 text-sm font-semibold"
                    >
                      <option value="proprietario">
                        Proprietário(a) morador(a)
                      </option>
                      <option value="inquilino">Inquilino(a)</option>
                    </select>
                  </div>

                  {residentType === "proprietario" ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Seu nome completo"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="chalk-input w-full px-3 py-2 text-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Seu CPF (opcional)"
                          value={ownerCpf}
                          onChange={(e) => setOwnerCpf(e.target.value)}
                          className="chalk-input px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="WhatsApp (opcional)"
                          value={ownerPhone}
                          onChange={(e) => setOwnerPhone(e.target.value)}
                          className="chalk-input px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Seu nome completo (Inquilino)"
                        value={residentName}
                        onChange={(e) => setResidentName(e.target.value)}
                        className="chalk-input w-full px-3 py-2 text-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Seu CPF (opcional)"
                          value={residentCpf}
                          onChange={(e) => setResidentCpf(e.target.value)}
                          className="chalk-input px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Nome do Proprietário (se souber)"
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          className="chalk-input px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  )}

                  <input
                    type="email"
                    placeholder="Seu e-mail para acesso"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="chalk-input w-full px-3 py-2 text-sm"
                  />
                  <input
                    type="password"
                    placeholder="Crie sua senha (mín. 6 caracteres)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="chalk-input w-full px-3 py-2 text-sm"
                  />

                  <label className="flex items-start gap-2 p-3 rounded-xl bg-[#142d21] border border-[#f4d35e]/30 text-[11px] text-[#c2d4c8] leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 shrink-0"
                    />
                    <span>
                      Ao acessar, você confirma que forneceu suas informações
                      corretamente e que{" "}
                      <strong className="text-[#f4d35e]">
                        {matchedCondo?.sindicoName}
                      </strong>{" "}
                      deste condomínio{" "}
                      <strong className="text-[#f4f7f2]">
                        {matchedCondo?.name}
                      </strong>{" "}
                      é reconhecido atualmente como o administrador temporário
                      ou oficial desta unidade (em processo de eleição ou já
                      estabelecido), e que a intenção de sua inclusão neste
                      sistema é organizar e lhe proporcionar transparência e
                      segurança na administração desta unidade (seus dados serão
                      usados exclusivamente para essa finalidade).
                    </span>
                  </label>
                </>
              )}

              {error && (
                <p className="text-xs text-[#fb7185] bg-[#fb7185]/10 border border-[#fb7185]/30 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              {selectedApt && !isAptOccupied && (
                <button
                  type="submit"
                  disabled={loading || !termsAccepted}
                  className="w-full rounded-xl bg-[#f4d35e] text-[#183628] font-extrabold py-3 text-sm hover:brightness-105 transition cursor-pointer disabled:opacity-40"
                >
                  {loading
                    ? "Criando acesso..."
                    : "Ativar Minha Conta e Entrar"}
                </button>
              )}
            </form>
          )}
        </div>

        <div className="text-center">
          <Link
            href="/manual"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f4d35e] hover:underline bg-[#142d21]/80 px-4 py-2 rounded-full border border-[#f4d35e]/30"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Ler Manual Completo
          </Link>
        </div>
      </div>
    </div>
  );
}
