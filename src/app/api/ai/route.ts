import { NextRequest, NextResponse } from "next/server";

interface AiRequestBody {
  question?: string;
  role?: string;
  userName?: string;
  condo?: {
    number?: string;
    name?: string;
    pixKey?: string;
    monthlyFee?: number;
    dueDay?: number;
  };
}

function buildFallbackReply(body: AiRequestBody): string {
  const q = (body.question || "").toLowerCase();
  const condo = body.condo;

  if (q.includes("pix") || q.includes("pagar") || q.includes("pagamento")) {
    if (condo?.pixKey) {
      return `O pagamento vai direto para a chave Pix do síndico (${condo.pixKey}). Valor atual do condomínio: R$ ${(condo.monthlyFee ?? 0).toFixed(2)}, com vencimento todo dia ${condo.dueDay ?? 10}. Após pagar, registre o comprovante na aba Home!`;
    }
    return "Para pagar, clique no item em aberto na aba Home, copie a chave Pix do síndico e registre o comprovante (texto ou imagem/PDF).";
  }
  if (q.includes("whatsapp") || q.includes("grupo")) {
    return "Você pode voltar ao grupo do WhatsApp a qualquer momento clicando no botão verde 'Grupo' no topo da tela.";
  }
  if (
    q.includes("estatuto") ||
    q.includes("planta") ||
    q.includes("documento")
  ) {
    return "Os documentos oficiais (Estatuto, Ofício de Eleição e Plantas) ficam disponíveis na aba Estatuto para todos os moradores.";
  }
  if (q.includes("evento") || q.includes("assembleia")) {
    return "As assembleias obrigatórias e reuniões ficam na aba Eventos, onde você pode confirmar presença e abrir atas e áudios.";
  }
  if (body.role === "super_admin") {
    return "No painel Super Admin você gerencia os condomínios, ativa/desativa acesso, coloca em manutenção, configura o Pix e acompanha o faturamento e uso da IA.";
  }
  return `Entendi sua dúvida sobre "${body.question}". No CMINIO, tudo fica organizado nas abas: Home (pagamentos), Eventos, Despesas/Votações e Estatuto. Se precisar falar com os vizinhos, use o botão do Grupo WhatsApp no topo!`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AiRequestBody;
    const question = (body.question || "").trim();
    if (!question) {
      return NextResponse.json(
        { reply: "Escreva uma pergunta para eu poder ajudar." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ reply: buildFallbackReply(body) });
    }

    const condoContext = body.condo
      ? `Condomínio #${body.condo.number} (${body.condo.name}), mensalidade R$ ${body.condo.monthlyFee}, vencimento dia ${body.condo.dueDay}, Pix do síndico: ${body.condo.pixKey || "não informado"}.`
      : "Contexto global do Super Admin.";

    const systemPrompt = `Você é a IA de atendimento do aplicativo CMINIO (gestão simples de condomínios populares). Responda em Português do Brasil de forma curta, clara e simpática (máximo 3 frases). Usuário: ${body.userName || "Morador"} (perfil: ${body.role || "residente"}). ${condoContext}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemPrompt}\n\nPergunta: ${question}` }],
            },
          ],
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json({ reply: buildFallbackReply(body) });
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return NextResponse.json({
      reply: text || buildFallbackReply(body),
    });
  } catch {
    return NextResponse.json({
      reply:
        "Não consegui responder agora, mas você pode consultar suas abas Home, Eventos, Despesas e Estatuto.",
    });
  }
}
