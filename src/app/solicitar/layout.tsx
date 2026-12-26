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
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Solicite um CMINIO para seu Condomínio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Solicite um CMINIO para seu Condomínio",
    description:
      "Pix direto ao síndico, semáforo de pagamentos, votação de orçamentos e integração com WhatsApp.",
    images: ["/opengraph-image"],
  },
};

export default function SolicitarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
