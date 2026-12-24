import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CMINIO — Condomínios Populares",
  description:
    "Sistema simples e transparente para gerenciar condomínios populares: pagamentos via Pix, eventos, documentos e prestação de contas.",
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
