"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Vote,
} from "lucide-react";
import { CminioLogo } from "@/components/CminioLogo";
import { subscribePlatformConfig } from "@/lib/firestore-service";
import { PlatformConfig } from "@/types/minio";

export default function SolicitarPage() {
  const [config, setConfig] = useState<PlatformConfig | null>(null);

  useEffect(() => {
    const unsub = subscribePlatformConfig(setConfig);
    return () => unsub();
  }, []);

  const rawPhone = (config?.supportWhatsapp || "").replace(/\D/g, "");
  const formattedPhone = rawPhone.startsWith("55")
    ? rawPhone
    : rawPhone
      ? `55${rawPhone}`
      : "";

  const whatsappUrl = formattedPhone
    ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
        "Olá! Gostaria de solicitar um CMINIO para o meu condomínio."
      )}`
    : "";

  const features = [
    {
      icon: <QrCode className="w-5 h-5 text-[#f4d35e]" />,
      title: "Pix Direto e Semáforo Visual",
      desc: "Moradores veem Verde (Pago), Amarelo (A vencer) e Vermelho (Vencido), pagam direto ao Síndico e anexam o comprovante.",
    },
    {
      icon: <Vote className="w-5 h-5 text-[#f4d35e]" />,
      title: "Orçamentos e Prestação de Contas",
      desc: "Resumo de caixa mensal (Entrou x Saiu = Saldo), notas fiscais públicas e votação online com justificativa.",
    },
    {
      icon: <FileText className="w-5 h-5 text-[#f4d35e]" />,
      title: "Documentos e Acordos Organizados",
      desc: "Regimento Interno, Termo de Eleição assinado, Planta Padrão com histórico de versões e acordos parcelados.",
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#f4d35e]" />,
      title: "Integrado ao Grupo de WhatsApp",
      desc: "Link fixo no topo do grupo com foto do prédio na tela de login e entrada simples só com e-mail e senha.",
    },
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative bg-cover bg-center"
      style={{ backgroundImage: "url('/login-bg.jpg')" }}
    >
      <div className="absolute inset-0 bg-[#142d21]/88 backdrop-blur-[2px]" />

      <div className="w-full max-w-2xl relative z-10 space-y-5">
        <div className="chalk-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-center gap-3">
              <CminioLogo size={52} />
              <div>
                <h1 className="text-2xl font-black tracking-wider text-[#f4f7f2]">
                  C<span className="text-[#f4d35e]">MINIO</span>
                </h1>
                <p className="text-xs text-[#c2d4c8]">
                  Transparência, organização e segurança para condomínios
                  populares
                </p>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c2d4c8] hover:text-[#f4d35e] self-start sm:self-center"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao Login
            </Link>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#f4f7f2]">
              Leve o CMINIO para o seu condomínio
            </h2>
            <p className="text-sm text-[#c2d4c8] leading-relaxed">
              Criado especialmente para a realidade dos condomínios populares:
              funciona no celular e no computador, sem burocracia, com custo
              fixo acessível para o prédio e acesso direto pelo link do grupo de
              WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {features.map((f, idx) => (
              <div key={idx} className="chalk-card-soft p-3.5 space-y-1.5">
                <div className="flex items-center gap-2">
                  {f.icon}
                  <h3 className="text-sm font-bold text-[#f4f7f2]">
                    {f.title}
                  </h3>
                </div>
                <p className="text-xs text-[#c2d4c8] leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>

          {config && (
            <div className="bg-[#142d21] rounded-xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#c2d4c8]">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Valor fixo por condomínio (sem taxa por apartamento):
                </span>
              </div>
              <div className="flex gap-3 font-extrabold text-[#f4d35e]">
                <span>Mensal: R$ {config.monthlyPlanPrice.toFixed(2)}</span>
                <span>•</span>
                <span>Anual: R$ {config.annualPlanPrice.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="pt-2 space-y-2.5">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#25D366] text-[#0b2617] font-extrabold py-3.5 px-5 text-sm hover:brightness-105 transition shadow-lg"
              >
                <MessageCircle className="w-5 h-5" />
                Solicitar um CMINIO pelo WhatsApp
              </a>
            ) : (
              <div className="text-center text-xs text-[#f4d35e] bg-[#142d21] p-3 rounded-xl border border-[#f4d35e]/30">
                O WhatsApp de contato ainda está sendo configurado pelo Super
                Admin.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
