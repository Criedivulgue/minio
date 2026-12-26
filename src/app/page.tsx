import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { HomeClient } from "@/components/HomeClient";

interface CondoPreview {
  name: string;
  number: string;
  imageUrl?: string;
}

async function fetchCondoPreview(
  condoNumber: string
): Promise<CondoPreview | null> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "cminio";
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: "condominiums" }],
            where: {
              fieldFilter: {
                field: { fieldPath: "number" },
                op: "EQUAL",
                value: { stringValue: condoNumber },
              },
            },
            limit: 1,
          },
        }),
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{
      document?: {
        fields?: Record<string, { stringValue?: string }>;
      };
    }>;
    const fields = rows[0]?.document?.fields;
    if (!fields) return null;
    return {
      name: fields.name?.stringValue || `Condomínio #${condoNumber}`,
      number: fields.number?.stringValue || condoNumber,
      imageUrl: fields.imageUrl?.stringValue,
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ condo?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const condoNumber = params?.condo?.trim();

  if (!condoNumber) {
    return {
      openGraph: {
        images: [
          {
            url: "/opengraph-image",
            width: 1200,
            height: 630,
            alt: "CMINIO — Gestão Simples de Condomínios Populares",
          },
        ],
      },
    };
  }

  const condo = await fetchCondoPreview(condoNumber);
  const title = condo
    ? `Condomínio #${condo.number} • ${condo.name}`
    : `Condomínio #${condoNumber} | CMINIO`;
  const description = condo
    ? `Acesse o painel do ${condo.name} (#${condo.number}) no CMINIO: pagamentos via Pix, avisos, eventos e documentos oficiais.`
    : `Acesse seu condomínio #${condoNumber} no CMINIO.`;

  const hasPublicImage =
    condo?.imageUrl && condo.imageUrl.startsWith("https://");
  const ogImage = hasPublicImage
    ? [
        {
          url: condo.imageUrl as string,
          width: 1200,
          height: 630,
          alt: title,
        },
      ]
    : [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: title,
        },
      ];

  return {
    title,
    description,
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: `https://cminio.com.br/?condo=${encodeURIComponent(condoNumber)}`,
      siteName: "CMINIO",
      title,
      description,
      images: ogImage,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage.map((img) => img.url),
    },
  };
}

async function DynamicGate() {
  await connection();
  return null;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-[#c2d4c8]">
          Carregando CMINIO...
        </div>
      }
    >
      <DynamicGate />
      <HomeClient />
    </Suspense>
  );
}
