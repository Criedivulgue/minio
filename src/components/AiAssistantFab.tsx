"use client";

import React, { useState } from "react";
import { Bot, Send, X, Sparkles } from "lucide-react";
import { Condominium, UserProfile } from "@/types/minio";

interface AiAssistantFabProps {
  user: UserProfile;
  condo?: Condominium;
  questionsUsedToday: number;
  onConsumeQuestion: () => void;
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
}: AiAssistantFabProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      from: "ai",
      text: `Olá, ${user.name.split(" ")[0]}! Sou a IA do Mínio. Você tem até ${MAX_DAILY_QUESTIONS} perguntas por dia. Como posso ajudar?`,
    },
  ]);

  const remaining = Math.max(0, MAX_DAILY_QUESTIONS - questionsUsedToday);

  function buildSmartReply(question: string): string {
    const q = question.toLowerCase();
    if (q.includes("pix") || q.includes("pagar") || q.includes("pagamento")) {
      if (condo) {
        return `O pagamento vai direto para o Pix do síndico (${condo.pixKey}). Valor atual do condomínio: R$ ${condo.monthlyFee.toFixed(2)}, com vencimento todo dia ${condo.dueDay}. Após pagar, registre o comprovante na aba Home!`;
      }
      return "Para pagar, clique no item em aberto na aba Home, copie a chave Pix do síndico e registre o comprovante.";
    }
    if (q.includes("whatsapp") || q.includes("grupo")) {
      return "Você pode voltar ao grupo do WhatsApp a qualquer momento clicando no botão verde 'Grupo WhatsApp' no topo da tela.";
    }
    if (q.includes("estatuto") || q.includes("planta") || q.includes("documento")) {
      return "Os documentos oficiais (Estatuto, Ofício de Eleição e Plantas) ficam disponíveis na aba Estatuto para todos os moradores.";
    }
    if (q.includes("evento") || q.includes("assembleia")) {
      return "As assembleias obrigatórias e reuniões ficam na aba Eventos, onde você pode confirmar presença e consultar atas e áudios.";
    }
    if (user.role === "super_admin") {
      return `No painel Super Admin você gerencia os condomínios, ativa/desativa o acesso, define mensalidade (atual R$ 6,50/apto com R$ 2,50 de repasse) e acompanha o uso da IA.`;
    }
    return `Entendi sua dúvida sobre "${question}". No Mínio, tudo fica organizado nas abas: Home (pagamentos), Eventos, Despesas/Notas e Estatuto. Se precisar falar com os vizinhos, use o botão do Grupo WhatsApp no topo!`;
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || remaining <= 0) return;

    onConsumeQuestion();
    const reply = buildSmartReply(trimmed);
    setMessages((prev) => [
      ...prev,
      { from: "user", text: trimmed },
      { from: "ai", text: reply },
    ]);
    setInput("");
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
        <span className="text-sm">IA ({remaining}/3)</span>
      </button>

      {open && (
        <div className="fixed bottom-36 right-4 md:bottom-20 md:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm chalk-card overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-[#152e22] border-b border-white/15">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#f4d35e]" />
              <div>
                <p className="text-sm font-bold text-[#f4f7f2]">IA Mínio</p>
                <p className="text-[11px] text-[#c2d4c8]">
                  Restam {remaining} de {MAX_DAILY_QUESTIONS} perguntas hoje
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
          </div>

          <form
            onSubmit={handleSend}
            className="p-2.5 border-t border-white/15 bg-[#152e22] flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={remaining <= 0}
              placeholder={
                remaining > 0
                  ? "Pergunte sobre Pix, estatuto..."
                  : "Limite de 3 perguntas hoje atingido"
              }
              className="chalk-input flex-1 px-3 py-2 text-sm disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={remaining <= 0 || !input.trim()}
              className="rounded-xl bg-[#f4d35e] text-[#183628] px-3 py-2 font-semibold disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
