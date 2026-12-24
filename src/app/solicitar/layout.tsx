import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Solicite um CMINIO para seu Condomínio",
  description:
    "Leve transparência, organização e segurança para o seu condomínio popular com valor fixo acessível e acesso direto pelo grupo de WhatsApp.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://cminio.com.br/solicitar",
    siteName: "CMINIO",
    title: "Solicite um CMINIO para seu Condomínio",
    description:
      "Pix direto ao síndico, semáforo de pagamentos, votação de orçamentos, documentos com histórico e integração com WhatsApp.",
  },
};

export default function SolicitarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
