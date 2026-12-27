import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, Rocket } from "lucide-react";
import { CminioLogo } from "@/components/CminioLogo";

export const metadata: Metadata = {
  title: "Teste Gratuitamente | CMINIO",
  description:
    "Regulação e gestão simples para condomínios populares. Comece em 3 passos com 1 mês grátis.",
};

const THREE_STEPS = [
  {
    step: "1",
    title: "Crie o condomínio em segundos",
    desc: "Informe o nome do prédio, seu nome, e-mail e senha. O sistema gera o número do condomínio automaticamente.",
  },
  {
    step: "2",
    title: "Configure Pix, grupo e apartamentos",
    desc: "Insira sua chave Pix, o link do grupo do WhatsApp e os números dos apartamentos.",
  },
  {
    step: "3",
    title: "Fixe o convite no grupo do WhatsApp",
    desc: "Os moradores entram pelo link no Primeiro Acesso, e tudo fica organizado com documentos e prestação de contas.",
  },
];

export default function SolicitarPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative bg-cover bg-center"
      style={{ backgroundImage: "url('/login-bg.jpg')" }}
    >
      <div className="absolute inset-0 bg-[#142d21]/88 backdrop-blur-[2px]" />

      <div className="w-full max-w-lg relative z-10">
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
              Comece em 3 passos simples
            </h2>
            <p className="text-xs text-[#c2d4c8] leading-snug">
              Documentação pronta para regularizar a sindicância, organizar
              pagamentos via Pix e dar transparência ao condomínio.
            </p>
          </div>

          <div className="space-y-2.5">
            {THREE_STEPS.map((item) => (
              <div
                key={item.step}
                className="chalk-card-soft p-3 flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-[#f4d35e] text-[#183628] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#f4f7f2]">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-[#c2d4c8] leading-snug mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#142d21] rounded-xl px-3.5 py-2.5 border border-white/10 flex items-center gap-2 text-xs text-[#c2d4c8]">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong className="text-[#f4d35e]">1 mês gratuito</strong> para
              testar com todo o condomínio — sem cartão de crédito.
            </span>
          </div>

          <div className="space-y-2.5 pt-1">
            <Link
              href="/?primeiro-acesso=sindico"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#f4d35e] text-[#183628] font-extrabold py-3 px-5 text-sm hover:brightness-105 transition shadow-lg"
            >
              <Rocket className="w-4 h-4" />
              Teste Gratuitamente
            </Link>

            <div className="text-center">
              <Link
                href="/manual"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c2d4c8] hover:text-[#f4d35e] underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Ler Manual Completo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
