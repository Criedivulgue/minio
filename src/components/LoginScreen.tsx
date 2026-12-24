"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { Building2, Lock, Mail, MessageCircle } from "lucide-react";
import { CminioLogo } from "@/components/CminioLogo";
import { auth } from "@/lib/firebase";
import {
  resolveUserProfile,
  SUPER_ADMIN_EMAIL,
} from "@/lib/firestore-service";
import { Condominium, UserProfile } from "@/types/minio";

interface LoginScreenProps {
  condos: Condominium[];
  initialCondoNumber?: string;
  onLogin: (user: UserProfile) => void;
}

export function LoginScreen({
  condos,
  initialCondoNumber = "",
  onLogin,
}: LoginScreenProps) {
  const [condoNumber, setCondoNumber] = useState(initialCondoNumber);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [resetMsg, setResetMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const matchedCondo = condos.find((c) => c.number === condoNumber.trim());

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
          setError("E-mail ou senha inválidos. Confira os dados e tente novamente.");
        }
      } else {
        setError("Não foi possível entrar agora. Tente novamente.");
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
      setError("Digite seu e-mail acima antes de clicar em 'Esqueci minha senha'.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
      setResetMsg(
        `Enviamos um link de redefinição de senha para ${normalizedEmail}. Verifique sua caixa de entrada ou spam.`
      );
    } catch {
      setError("Não foi possível enviar o e-mail de recuperação. Confira o endereço.");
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
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#f4d35e] text-[#183628] text-xs font-extrabold tracking-wide mb-1">
                    CONDOMÍNIO #{matchedCondo.number}
                  </span>
                  <h1 className="text-xl font-extrabold text-white leading-tight">
                    {matchedCondo.name}
                  </h1>
                </div>
                {matchedCondo.whatsappGroupUrl && (
                  <a
                    href={matchedCondo.whatsappGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 flex items-center gap-1 rounded-full bg-[#25D366] text-[#0b2617] font-bold px-3 py-1.5 text-xs shadow"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Grupo
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6 text-center bg-[#142d21] border-b border-white/10 flex flex-col items-center">
              <CminioLogo size={56} className="mb-2" />
              <h1 className="text-2xl font-black tracking-wider text-[#f4f7f2]">
                C<span className="text-[#f4d35e]">MINIO</span>
              </h1>
              <p className="text-xs text-[#c2d4c8] mt-0.5">
                Gestão simples de condomínios populares
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#c2d4c8] mb-1">
                Número do Condomínio (fixo pelo link)
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-[#f4d35e] absolute left-3 top-3" />
                <input
                  type="text"
                  value={condoNumber}
                  onChange={(e) => setCondoNumber(e.target.value)}
                  placeholder="Ex: 1042 (Super Admin pode deixar vazio)"
                  className="chalk-input w-full pl-9 pr-3 py-2.5 text-sm font-bold tracking-wider"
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
        </div>

        <div className="text-center">
          <Link
            href="/solicitar"
            className="inline-block text-xs font-semibold text-[#f4d35e] hover:underline bg-[#142d21]/80 px-4 py-2 rounded-full border border-[#f4d35e]/30"
          >
            Solicite um CMINIO para seu condomínio →
          </Link>
        </div>
      </div>
    </div>
  );
}
