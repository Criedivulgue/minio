import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileText,
  Home,
  Megaphone,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { CminioLogo } from "@/components/CminioLogo";

export const metadata: Metadata = {
  title: "Manual de Uso — Moradores e Síndico",
  description:
    "Guia rápido e prático de uso do CMINIO para moradores/residentes e síndicos de condomínios populares.",
};

interface StepItem {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const RESIDENT_STEPS: StepItem[] = [
  {
    icon: <Users className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "1. Primeiro Acesso (Cadastro do Morador)",
    description:
      'Entre pelo link enviado no grupo do WhatsApp do condomínio e toque em "Primeiro Acesso". Selecione o número do seu apartamento, informe se você é Proprietário ou Inquilino (caso seja inquilino, informe também os dados do proprietário), crie seu próprio e-mail e senha e aceite o termo de ciência. Se o seu apartamento aparecer como "Já ocupado" por engano, avise o(a) Síndico(a) para liberar a unidade.',
  },
  {
    icon: <CreditCard className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "2. Pagamentos via Pix e Semáforo",
    description:
      'Na aba inicial ("Início" / "Conta"), você acompanha o status das mensalidades do seu apartamento e do prédio. Para pagar, copie a Chave Pix do(a) Síndico(a) exibida no painel, faça a transferência direto pelo seu banco e envie o comprovante no WhatsApp. Assim que o(a) Síndico(a) confirmar no banco, seu pagamento é marcado como Pago.',
  },
  {
    icon: <Calendar className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "3. Eventos, Votações e Atas",
    description:
      'Em "Eventos", veja assembleias, reuniões e votações de orçamentos abertas pelo(a) Síndico(a). Você pode votar "A Favor" ou "Contra" (ao votar Contra, informe uma justificativa) e acompanhar as atas registradas em texto ou áudio.',
  },
  {
    icon: <FileText className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "4. Despesas e Documentos Oficiais",
    description:
      'Em "Despesas", consulte todos os gastos lançados com notas/comprovantes e o saldo do condomínio. Em "Estatuto" (Documentos), acesse o Regimento Interno, o Ofício de Eleição e a Planta/Inventário, sempre com a data da última alteração e o histórico de versões anteriores.',
  },
  {
    icon: <Sparkles className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "5. Ocorrências e Assistente IA",
    description:
      "Precisa registrar uma sugestão, reclamação ou dúvida? Envie uma ocorrência diretamente pelo painel para o(a) Síndico(a) acompanhar, ou toque no botão da IA no canto inferior direito para tirar dúvidas rápidas sobre o funcionamento do prédio e do aplicativo.",
  },
];

const SINDICO_STEPS: StepItem[] = [
  {
    icon: <ShieldCheck className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "1. Primeiro Acesso e Troca de E-mail/Senha",
    description:
      "O acesso inicial enviado pelo Super Admin usa um e-mail e uma senha provisórios. Logo na primeira entrada, o Guia Inicial conduz você até a aba Config para cadastrar seu e-mail definitivo e alterar sua senha. Enquanto estiver usando o e-mail provisório, o sistema mantém o lembrete obrigatório ativo.",
  },
  {
    icon: <Building2 className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "2. Configurações Iniciais do Condomínio",
    description:
      "Na aba Config, preencha sua Chave Pix (para os moradores pagarem direto a você), o link do Grupo Oficial do WhatsApp, o valor da taxa mensal, o dia padrão de vencimento, o nome do condomínio e a foto da fachada (exibida na tela de login e no cartão de compartilhamento).",
  },
  {
    icon: <Home className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "3. Cadastrar Apartamentos e Convidar Moradores",
    description:
      'Ainda em Config, adicione os números dos apartamentos (você não precisa preencher os dados dos moradores — eles mesmos completam no Primeiro Acesso). Em seguida, use o bloco "Texto para Convidar Moradores" para copiar a mensagem pronta e fixá-la no topo do grupo do WhatsApp. Se algum morador selecionar o apartamento errado, use "Corrigir Ocupação" para liberar a unidade (a ação fica registrada no histórico).',
  },
  {
    icon: <CreditCard className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "4. Mensalidades e Baixa Manual Pix",
    description:
      'Na aba Pagamentos, clique em "+ Gerar Mensalidades" para lançar a cobrança do mês para todos os apartamentos ativos. Quando receber o Pix na sua conta bancária e conferir o comprovante, clique para dar baixa manual e atualizar o semáforo do morador.',
  },
  {
    icon: <FileText className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "5. Documentos Oficiais e Modelos Editáveis",
    description:
      "Em Config, você pode baixar os modelos prontos e editáveis (Regimento Interno, Ofício de Eleição já com a lista de apartamentos e Planta/Inventário) e publicar as versões oficiais. Os arquivos publicados nunca são apagados: novas publicações criam novas versões mantendo todo o histórico visível aos moradores.",
  },
  {
    icon: <Megaphone className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "6. Quadro de Recados, Eventos, Despesas e Planos",
    description:
      "Publique recados curtos (até 200 caracteres) para aparecerem fixados no topo da tela dos moradores; crie Eventos/Assembleias com votações e atas em texto ou áudio; lance Despesas com comprovante na aba Financeiro; e acompanhe ocorrências e metas na aba Planos.",
  },
  {
    icon: <CheckCircle2 className="w-4 h-4 text-[#f4d35e] shrink-0 mt-0.5" />,
    title: "7. Plano do Aplicativo CMINIO",
    description:
      "O condomínio já inicia com 1 mês gratuito para teste. Quando desejar contratar a sequência (mensal ou anual), acesse a área discreta do Plano CMINIO nas configurações: você paga apenas o valor com desconto de Síndico(a) e ainda recebe o texto pronto com o valor oficial para apresentar aos moradores, garantindo 30% de comissão por indicação e uso.",
  },
];

export default function ManualPage() {
  return (
    <div className="min-h-screen bg-[#142d21] text-[#f4f7f2] py-6 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Cabeçalho */}
        <div className="chalk-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CminioLogo size={44} />
              <div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#f4d35e]" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#f4d35e]">
                    Manual de Uso
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#f4f7f2]">
                  Como usar o C<span className="text-[#f4d35e]">MINIO</span>
                </h1>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 px-3.5 py-2 text-xs font-bold text-[#f4f7f2] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar ao CMINIO
            </Link>
          </div>

          <p className="text-xs sm:text-sm text-[#c2d4c8] leading-relaxed">
            Guia rápido em um só lugar para <strong>Moradores / Residentes</strong> e{" "}
            <strong>Síndicos</strong>. Escolha abaixo o perfil que deseja consultar:
          </p>

          <div className="flex flex-wrap gap-2">
            <a
              href="#moradores"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#26533e] border border-[#f4d35e]/40 px-4 py-2 text-xs font-bold text-[#f4d35e] hover:brightness-110 transition"
            >
              <Users className="w-3.5 h-3.5" />
              Manual dos Moradores
            </a>
            <a
              href="#sindico"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f4d35e] px-4 py-2 text-xs font-extrabold text-[#183628] hover:brightness-105 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Manual do Síndico
            </a>
          </div>
        </div>

        {/* Seção Moradores */}
        <section id="moradores" className="chalk-card p-5 space-y-4 scroll-mt-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Users className="w-5 h-5 text-[#f4d35e]" />
            <div>
              <h2 className="text-lg font-extrabold text-[#f4f7f2]">
                Manual dos Moradores / Residentes
              </h2>
              <p className="text-xs text-[#c2d4c8]">
                Como acessar seu apartamento, pagar via Pix, votar e acompanhar documentos.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {RESIDENT_STEPS.map((step) => (
              <div
                key={step.title}
                className="bg-[#142d21] border border-white/10 rounded-xl p-3.5 flex items-start gap-3"
              >
                {step.icon}
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#f4f7f2]">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[#c2d4c8] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Seção Síndico */}
        <section id="sindico" className="chalk-card p-5 space-y-4 scroll-mt-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <ShieldCheck className="w-5 h-5 text-[#f4d35e]" />
            <div>
              <h2 className="text-lg font-extrabold text-[#f4f7f2]">
                Manual do Síndico
              </h2>
              <p className="text-xs text-[#c2d4c8]">
                Passo a passo completo para configurar, convidar moradores e administrar o condomínio.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {SINDICO_STEPS.map((step) => (
              <div
                key={step.title}
                className="bg-[#142d21] border border-white/10 rounded-xl p-3.5 flex items-start gap-3"
              >
                {step.icon}
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#f4f7f2]">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[#c2d4c8] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Rodapé */}
        <div className="chalk-card-soft p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#c2d4c8]">
          <span className="flex items-center gap-1.5">
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            Dúvidas sobre seu condomínio? Fale no Grupo Oficial do WhatsApp ou use o botão IA no painel.
          </span>
          <Link
            href="/"
            className="text-[#f4d35e] font-bold hover:underline"
          >
            Ir para a tela de acesso →
          </Link>
        </div>
      </div>
    </div>
  );
}
