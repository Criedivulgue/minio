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
      icon: <FileText className="w-4 h-4 text-[#f4d35e] shrink-0" />,
      title: "Regulação da Sindicância",
      desc: "Ofício de Eleição, Regimento e Planta com histórico de versões.",
    },
    {
      icon: <QrCode className="w-4 h-4 text-[#f4d35e] shrink-0" />,
      title: "Pix Direto e Semáforo",
      desc: "Controle de mensalidades e acordos direto na conta do Síndico.",
    },
    {
      icon: <Vote className="w-4 h-4 text-[#f4d35e] shrink-0" />,
      title: "Contas Claras e Votações",
      desc: "Notas fiscais públicas, saldo mensal e votações online.",
    },
    {
      icon: <ShieldCheck className="w-4 h-4 text-[#f4d35e] shrink-0" />,
      title: "Link no Grupo do WhatsApp",
      desc: "Acesso com foto do prédio, sem burocracia e 1 mês grátis.",
    },
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative bg-cover bg-center"
      style={{ backgroundImage: "url('/login-bg.jpg')" }}
    >
      <div className="absolute inset-0 bg-[#142d21]/88 backdrop-blur-[2px]" />

      <div className="w-full max-w-xl relative z-10">
        <div className="chalk-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
            <div className="flex items-center gap-2.5">
              <CminioLogo size={42} />
              <div>
                <h1 className="text-xl font-black tracking-wider text-[#f4f7f2] leading-none">
                  C<span className="text-[#f4d35e]">MINIO</span>
                </h1>
                <p className="text-[11px] text-[#c2d4c8] mt-0.5">
                  Regulação e gestão simples para condomínios populares
                </p>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#c2d4c8] hover:text-[#f4d35e] shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar
            </Link>
          </div>

          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-extrabold text-[#f4f7f2]">
              Regulação e Gestão Simples para Condomínios Populares
            </h2>
            <p className="text-xs sm:text-sm text-[#c2d4c8] leading-snug">
              Documentação pronta para regularizar a sindicância, organizar
              dívidas e dar transparência total pelo link do grupo de WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {features.map((f, idx) => (
              <div key={idx} className="chalk-card-soft p-3 space-y-1">
                <div className="flex items-center gap-1.5">
                  {f.icon}
                  <h3 className="text-xs font-bold text-[#f4f7f2]">
                    {f.title}
                  </h3>
                </div>
                <p className="text-[11px] text-[#c2d4c8] leading-snug">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>

          {config && (
            <div className="bg-[#142d21] rounded-xl px-3.5 py-2.5 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-[#c2d4c8]">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Valor fixo por condomínio (1º mês grátis):</span>
              </div>
              <div className="flex gap-2.5 font-extrabold text-[#f4d35e]">
                <span>Mensal: R$ {config.monthlyPlanPrice.toFixed(2)}</span>
                <span>•</span>
                <span>Anual: R$ {config.annualPlanPrice.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#25D366] text-[#0b2617] font-extrabold py-3 px-5 text-sm hover:brightness-105 transition shadow-lg"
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
