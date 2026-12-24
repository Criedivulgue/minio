"use client";

import React, { useEffect, useState } from "react";
import { Bot, Send, X, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { Condominium, UserProfile } from "@/types/minio";

export interface OnboardingGuideConfig {
  stepNumber: number;
  totalSteps: number;
  statusBadge?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  isCompleted?: boolean;
  completedMessage?: string;
  onDismissCompleted?: () => void;
}

interface AiAssistantFabProps {
  user: UserProfile;
  condo?: Condominium;
  questionsUsedToday: number;
  onConsumeQuestion: () => Promise<void> | void;
  onboarding?: OnboardingGuideConfig;
}

interface ChatMsg {
  from: "user" | "ai";
  text: string;
}

const MAX_DAILY_QUESTIONS = 3;

export function AiAssistantFab({
  user,
  condo,
  questionsUsedToday,
  onConsumeQuestion,
  onboarding,
}: AiAssistantFabProps) {
  const isGuidedMode = Boolean(onboarding);
  const [open, setOpen] = useState(isGuidedMode);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      from: "ai",
      text: `Olá, ${user.name.split(" ")[0]}! Sou a IA do CMINIO. Você tem até ${MAX_DAILY_QUESTIONS} perguntas por dia. Como posso ajudar?`,
    },
  ]);

  useEffect(() => {
    if (isGuidedMode) {
      setOpen(true);
    }
  }, [isGuidedMode]);

  const remaining = Math.max(0, MAX_DAILY_QUESTIONS - questionsUsedToday);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || remaining <= 0 || loading || isGuidedMode) return;

    setInput("");
    setMessages((prev) => [...prev, { from: "user", text: trimmed }]);
    setLoading(true);

    try {
      await onConsumeQuestion();
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          role: user.role,
          userName: user.name,
          condo: condo
            ? {
                number: condo.number,
                name: condo.name,
                pixKey: condo.pixKey,
                monthlyFee: condo.monthlyFee,
                dueDay: condo.dueDay,
              }
            : undefined,
        }),
      });
      const data = (await res.json()) as { reply?: string };
      setMessages((prev) => [
        ...prev,
        {
          from: "ai",
          text:
            data.reply ||
            "Não consegui gerar a resposta agora. Tente novamente mais tarde.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          from: "ai",
          text: "Erro de conexão ao consultar a IA. Tente novamente.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir IA de atendimento"
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 flex items-center gap-2 rounded-full bg-[#f4d35e] px-4 py-3 text-[#183628] font-semibold shadow-xl hover:brightness-105 active:scale-95 transition cursor-pointer"
      >
        <Bot className="w-5 h-5" />
        <span className="text-sm">
          {isGuidedMode && !onboarding?.isCompleted
            ? `Guia (${onboarding?.stepNumber}/${onboarding?.totalSteps})`
            : `IA (${remaining}/3)`}
        </span>
      </button>

      {open && (
        <div className="fixed bottom-36 right-4 md:bottom-20 md:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm chalk-card overflow-hidden flex flex-col border border-[#f4d35e]/40">
          <div className="flex items-center justify-between px-4 py-3 bg-[#152e22] border-b border-white/15">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#f4d35e]" />
              <div>
                <p className="text-sm font-bold text-[#f4f7f2]">
                  {isGuidedMode ? "Guia Inicial CMINIO" : "IA CMINIO"}
                </p>
                <p className="text-[11px] text-[#c2d4c8]">
                  {isGuidedMode
                    ? onboarding?.isCompleted
                      ? "Configuração inicial concluída!"
                      : `Passo ${onboarding?.stepNumber} de ${onboarding?.totalSteps} (obrigatório)`
                    : `Restam ${remaining} de ${MAX_DAILY_QUESTIONS} perguntas hoje`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/10 text-[#c2d4c8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isGuidedMode && onboarding ? (
            <div className="p-4 space-y-3 text-sm">
              {onboarding.isCompleted ? (
                <>
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-[#f4f7f2] leading-relaxed flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{onboarding.completedMessage}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onboarding.onDismissCompleted}
                    className="w-full rounded-xl bg-[#f4d35e] text-[#183628] font-extrabold py-2.5 text-sm cursor-pointer hover:brightness-105"
                  >
                    Entendi, ativar IA CMINIO
                  </button>
                </>
              ) : (
                <>
                  {onboarding.statusBadge && (
                    <div className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[11px] font-extrabold text-center uppercase tracking-wide">
                      {onboarding.statusBadge}
                    </div>
                  )}
                  <div className="p-3 rounded-xl bg-[#152e22] text-[#f4f7f2] border border-white/10 leading-relaxed">
                    {onboarding.message}
                  </div>
                  {onboarding.actionLabel && onboarding.onAction && (
                    <button
                      type="button"
                      onClick={onboarding.onAction}
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#f4d35e] text-[#183628] font-extrabold py-2.5 text-xs cursor-pointer hover:brightness-105"
                    >
                      {onboarding.actionLabel}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            <>
              <div className="p-3 space-y-2.5 max-h-64 overflow-y-auto text-sm">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl leading-relaxed ${
                      m.from === "user"
                        ? "bg-[#2b5e46] text-white ml-6"
                        : "bg-[#152e22] text-[#f4f7f2] mr-6 border border-white/10"
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
                {loading && (
                  <div className="p-2.5 rounded-xl bg-[#152e22] text-[#c2d4c8] mr-6 border border-white/10 text-xs">
                    Pensando...
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSend}
                className="p-2.5 border-t border-white/15 bg-[#152e22] flex gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={remaining <= 0 || loading}
                  placeholder={
                    remaining > 0
                      ? "Pergunte sobre Pix, estatuto..."
                      : "Limite de 3 perguntas hoje atingido"
                  }
                  className="chalk-input flex-1 px-3 py-2 text-sm disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={remaining <= 0 || loading || !input.trim()}
                  className="rounded-xl bg-[#f4d35e] text-[#183628] px-3 py-2 font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
