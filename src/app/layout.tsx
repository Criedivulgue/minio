import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://cminio.com.br"),
  title: {
    default: "CMINIO — Gestão Simples de Condomínios Populares",
    template: "%s | CMINIO",
  },
  description:
    "Transparência, organização e segurança para condomínios populares: pagamentos via Pix direto ao síndico, votação de orçamentos, documentos oficiais e integração com WhatsApp.",
  keywords: [
    "condomínio popular",
    "gestão de condomínio",
    "síndico",
    "pagamento pix condomínio",
    "prestação de contas condomínio",
    "CMINIO",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://cminio.com.br",
    siteName: "CMINIO",
    title: "CMINIO — Gestão Simples de Condomínios Populares",
    description:
      "Transparência, organização e segurança no seu condomínio: Pix direto ao síndico, votação online, quadro de recados e documentos com histórico.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "CMINIO — Gestão Simples de Condomínios Populares",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CMINIO — Gestão Simples de Condomínios Populares",
    description:
      "Transparência, organização e segurança para condomínios populares.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col selection:bg-[#f4d35e] selection:text-[#183628]">
        {children}
      </body>
    </html>
  );
}
