import { ImageResponse } from "next/og";

export const alt = "CMINIO — Gestão Simples de Condomínios Populares";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #142d21 0%, #1f4835 100%)",
          color: "#f4f7f2",
          fontFamily: "sans-serif",
          border: "8px solid #f4d35e",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <div
            style={{
              width: "84px",
              height: "84px",
              borderRadius: "20px",
              background: "#183628",
              border: "4px solid #f4d35e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "44px",
              fontWeight: 900,
              color: "#f4d35e",
            }}
          >
            C
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: "52px",
                fontWeight: 900,
                letterSpacing: "4px",
                display: "flex",
              }}
            >
              <span>C</span>
              <span style={{ color: "#f4d35e" }}>MINIO</span>
            </div>
            <div style={{ fontSize: "24px", color: "#c2d4c8" }}>
              cminio.com.br
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "48px",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#f4f7f2",
            }}
          >
            Gestão simples para condomínios populares
          </div>
          <div style={{ fontSize: "28px", color: "#c2d4c8", lineHeight: 1.35 }}>
            Pix direto ao síndico • Semáforo de pagamentos • Votação de
            orçamentos • Documentos com histórico • Grupo WhatsApp
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(244,247,242,0.18)",
            paddingTop: "24px",
            fontSize: "24px",
            color: "#f4d35e",
            fontWeight: 700,
          }}
        >
          <span>Transparência, organização e segurança</span>
          <span>Solicite para seu condomínio →</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
