import { CondoAgreement, CondoDocument, Condominium } from "@/types/minio";

type OfficialDocCategory = Exclude<CondoDocument["category"], "despesa_nota">;

export function buildOfficialDocTemplate(
  category: OfficialDocCategory,
  condo: Condominium
): { filename: string; content: string } {
  const header = `${condo.name.toUpperCase()} — Condomínio #${condo.number}\nSíndico(a): ${condo.sindicoName}\n`;

  switch (category) {
    case "estatuto":
      return {
        filename: `modelo-estatuto-condominio-${condo.number}.txt`,
        content: `${header}
ESTATUTO INTERNO SIMPLIFICADO

1. OBJETIVO
Este estatuto estabelece as regras básicas de convivência, transparência financeira e uso das áreas comuns do ${condo.name}.

2. TAXA DE CONDOMÍNIO E PAGAMENTOS
- O valor mensal vigente é de R$ ${condo.monthlyFee.toFixed(2)}, com vencimento todo dia ${condo.dueDay} de cada mês.
- O pagamento é realizado via Pix diretamente para a chave do Síndico (${condo.pixKey || "a definir"}), com registro do comprovante no aplicativo Mínio.
- Taxas extras e obras devem ser apresentadas em orçamento no Mínio para votação dos moradores.

3. ASSEMBLEIAS E EVENTOS
- As assembleias constituintes e ordinárias têm convocação obrigatória pelo Mínio e pelo Grupo Oficial de WhatsApp.
- Os moradores devem sinalizar ciência da convocação no aplicativo e a presença será confirmada pelo Síndico no dia do encontro.

4. CONVIVÊNCIA E ÁREAS COMUNS
- Respeitar os horários de silêncio (22h às 07h).
- Manter corredores, portões, lixeiras e áreas compartilhadas limpos e livres.

Data e Assinatura do Síndico / Assembleia: ____/____/______
`,
      };

    case "eleicao":
      return {
        filename: `modelo-oficio-eleicao-condominio-${condo.number}.txt`,
        content: `${header}
OFÍCIO / ATA DE ELEIÇÃO DE SÍNDICO

Aos moradores e proprietários do ${condo.name} (Condomínio #${condo.number}):

Comunicamos que, em assembleia realizada na data ____/____/______, foi eleito(a) para exercer a função de Síndico(a) o(a) Sr.(a) ${condo.sindicoName}, e-mail ${condo.sindicoEmail}, para o mandato de ____/____/______ a ____/____/______.

Fica autorizado(a) o(a) Síndico(a) a:
- Administrar o aplicativo Mínio e o Grupo Oficial no WhatsApp;
- Receber as taxas condominiais via chave Pix (${condo.pixKey || "a definir"}) e prestar contas mensalmente com notas e recibos no aplicativo;
- Convocar reuniões e registrar atas e áudios dos encontros.

Assinatura do Síndico Eleito: _______________________________
Assinatura de Testemunhas / Moradores: _____________________
`,
      };

    case "planta_padrao":
      return {
        filename: `modelo-planta-padrao-condominio-${condo.number}.txt`,
        content: `${header}
FICHA TÉCNICA — PLANTA PADRÃO DOS APARTAMENTOS

Substitua este texto ou anexe o arquivo/imagem/PDF da planta padrão do prédio antes de publicar.

- Área privativa padrão: ____ m²
- Cômodos padrão: Sala, Cozinha, ___ Quarto(s), ___ Banheiro(s), Área de Serviço
- Pontos de atenção (hidráulica/elétrica/estrutural):
  * Registro geral de água localizado em: _____________________
  * Quadro de disjuntores localizado em: ______________________
  * Paredes estruturais (não podem ser removidas): ___________
`,
      };

    case "planta_excecao":
      return {
        filename: `modelo-planta-excecao-condominio-${condo.number}.txt`,
        content: `${header}
REGISTRO DE PLANTA EXCEÇÃO (UNIDADES DIFERENCIADAS)

Utilize este modelo para documentar apartamentos térreos, de cobertura ou com área diferenciada (ou anexe o PDF/imagem da planta).

- Apartamento(s) abrangido(s): _____________________________
- Área privativa diferenciada: ____ m²
- Diferenças em relação à planta padrão (quintal, área externa, vaga, etc.):
  __________________________________________________________
  __________________________________________________________
`,
      };
  }
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildAgreementDocumentText(
  agreement: CondoAgreement,
  condo: Condominium
): string {
  const installmentValue =
    agreement.installments > 0
      ? agreement.totalAmount / agreement.installments
      : agreement.totalAmount;

  return `TERMO DE ACORDO E PARCELAMENTO — ${condo.name.toUpperCase()} (Condomínio #${condo.number})

Data do Acordo: ${agreement.createdAt}
Síndico(a): ${condo.sindicoName}
Unidade / Morador(a): Apto ${agreement.apartmentNumber} — ${agreement.residentName}

OBJETO DO ACORDO: ${agreement.title}
VALOR TOTAL ACORDADO: R$ ${agreement.totalAmount.toFixed(2)}
FORMA DE PAGAMENTO: ${agreement.installments} parcela(s) de R$ ${installmentValue.toFixed(2)}
1º VENCIMENTO: ${agreement.firstDueDate}
CHAVE PIX DO SÍNDICO: ${condo.pixKey || "A definir"}

DETALHES E CONDIÇÕES COMBINADAS:
${agreement.terms}

STATUS DE ACEITE DO RESIDENTE:
${
  agreement.residentAcceptedAt
    ? `Aceito digitalmente no aplicativo Mínio em ${agreement.residentAcceptedAt}`
    : "Aguardando confirmação/aceite digital do residente no Mínio."
}
`;
}
