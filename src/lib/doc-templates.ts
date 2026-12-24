import {
  Apartment,
  CondoAgreement,
  Condominium,
  OfficialDocCategory,
} from "@/types/minio";

export const OFFICIAL_DOC_OPTIONS: Array<{
  value: OfficialDocCategory;
  label: string;
}> = [
  { value: "regimento_interno", label: "Regimento Interno" },
  { value: "eleicao", label: "Ofício de Eleição do Síndico" },
  { value: "planta_padrao", label: "Planta Padrão dos Aptos" },
];

export const OFFICIAL_DOC_LABELS: Record<OfficialDocCategory, string> = {
  estatuto: "Estatuto Oficial",
  regimento_interno: "Regimento Interno",
  eleicao: "Ofício de Eleição do Síndico",
  convocacao_assembleia: "Edital de Convocação de Assembleia",
  ata_assembleia: "Ata de Assembleia",
  procuracao: "Procuração para Assembleia",
  notificacao: "Notificação / Advertência",
  autorizacao_reforma: "Autorização de Reforma / Mudança",
  planta_padrao: "Planta Padrão dos Aptos",
  planta_excecao: "Planta Exceção",
};

export function buildOfficialDocTemplate(
  category: OfficialDocCategory,
  condo: Condominium,
  apartments: Apartment[] = []
): { filename: string; content: string } {
  const header = `${condo.name.toUpperCase()} — Condomínio #${condo.number}\nSíndico(a): ${condo.sindicoName} (${condo.sindicoEmail})\n`;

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
- O pagamento é realizado via Pix diretamente para a chave do Síndico (${condo.pixKey || "a definir"}), com registro do comprovante no aplicativo CMINIO.
- Taxas extras e obras devem ser apresentadas em orçamento no CMINIO para votação dos moradores.

3. ASSEMBLEIAS E EVENTOS
- As assembleias constituintes e ordinárias têm convocação obrigatória pelo CMINIO e pelo Grupo Oficial de WhatsApp.
- Os moradores sinalizam ciência da convocação no aplicativo e a presença é confirmada pelo Síndico no dia do encontro.

4. DISPOSIÇÕES GERAIS
- Casos omissos serão decididos em assembleia pela maioria dos presentes.

Data e Assinatura do Síndico / Assembleia: ____/____/______
`,
      };

    case "regimento_interno":
      return {
        filename: `modelo-regimento-interno-condominio-${condo.number}.txt`,
        content: `${header}
REGIMENTO INTERNO DE CONVIVÊNCIA

1. HORÁRIO DE SILÊNCIO
- Das 22h00 às 07h00, evitar barulhos excessivos, som alto ou obras.

2. ÁREAS COMUNS E GARAGEM
- Corredores, escadas e hall devem permanecer desobstruídos.
- Respeitar as vagas demarcadas e a velocidade máxima de 10 km/h na área interna.

3. LIXO E LIMPEZA
- O lixo doméstico deve ser ensacado e depositado exclusivamente nas lixeiras do condomínio nos dias/horários de coleta.

4. ANIMAIS DE ESTIMAÇÃO
- Permitidos nas unidades; nas áreas comuns devem circular com guia/coleira e sob responsabilidade do tutor.

Data de Aprovação: ____/____/______
Assinatura do Síndico: ______________________________________
`,
      };

    case "eleicao": {
      const sortedApts = [...apartments].sort((a, b) =>
        a.number.localeCompare(b.number, undefined, { numeric: true })
      );
      const aptLines =
        sortedApts.length > 0
          ? sortedApts
              .map((apt, idx) => {
                const isTenant = apt.residentType === "inquilino";
                const ownerInfo = `Proprietário: ${apt.ownerName}${
                  apt.ownerCpf ? ` | CPF: ${apt.ownerCpf}` : " | CPF: _________________"
                }${apt.ownerPhone ? ` | Tel: ${apt.ownerPhone}` : ""}`;
                const residentInfo = isTenant
                  ? `\n   Morador (INQUILINO): ${apt.residentName}${
                      apt.residentCpf
                        ? ` | CPF: ${apt.residentCpf}`
                        : " | CPF: _________________"
                    }`
                  : ` [PROPRIETÁRIO MORADOR]`;
                return `${String(idx + 1).padStart(2, "0")}. Apto ${apt.number} — ${ownerInfo}${residentInfo}\n   Assinatura: _________________________________________________`;
              })
              .join("\n\n")
          : `01. Apto ____ — Proprietário: ______________________ | CPF: _______________\n   Assinatura: _________________________________________________`;

      return {
        filename: `termo-eleicao-sindico-condominio-${condo.number}.txt`,
        content: `${header}
TERMO DE ELEIÇÃO E CONSTITUIÇÃO DO SÍNDICO (COM LISTA DE ASSINATURAS)

Aos moradores e proprietários do ${condo.name} (Condomínio #${condo.number}):

Declaramos que, em assembleia realizada na data ____/____/______, foi eleito(a) e constituído(a) como Síndico(a) o(a) Sr.(a) ${condo.sindicoName} (${condo.sindicoEmail}), para o mandato de ____/____/______ a ____/____/______.

Fica o(a) Síndico(a) autorizado(a) a:
- Administrar o aplicativo CMINIO e o Grupo Oficial no WhatsApp;
- Receber as taxas condominiais via chave Pix (${condo.pixKey || "a definir"}) e prestar contas mensalmente com notas e recibos no aplicativo;
- Convocar assembleias e registrar atas e áudios dos encontros.

LISTA DE UNIDADES E ASSINATURAS DE CONSTITUIÇÃO:
${aptLines}

Síndico(a) Eleito(a): ${condo.sindicoName}
Assinatura do Síndico(a): _______________________________________
`,
      };
    }

    case "convocacao_assembleia":
      return {
        filename: `modelo-convocacao-assembleia-condominio-${condo.number}.txt`,
        content: `${header}
EDITAL DE CONVOCAÇÃO DE ASSEMBLEIA

Ficam convocados todos os proprietários e moradores do ${condo.name} (Condomínio #${condo.number}) para a Assembleia [Ordinária / Extraordinária], a realizar-se no dia ____/____/______, às ____h____, no(a) [local ou pátio do condomínio].

PAUTA DO DIA:
1. Prestação de contas do período;
2. Votação de orçamentos / taxas extras (se houver);
3. Assuntos gerais de interesse do condomínio.

Solicitamos a todos que sinalizem ciência deste evento no aplicativo CMINIO. A presença será confirmada no dia pelo Síndico.

Data: ____/____/______
${condo.sindicoName} — Síndico(a)
`,
      };

    case "ata_assembleia":
      return {
        filename: `modelo-ata-assembleia-condominio-${condo.number}.txt`,
        content: `${header}
ATA DE ASSEMBLEIA DE CONDOMÍNIO

Aos ____ dias do mês de ______________ de ______, às ____h____, reuniram-se os moradores do ${condo.name} (Condomínio #${condo.number}), sob a condução do(a) Síndico(a) ${condo.sindicoName}.

DELIBERAÇÕES E DECISÕES:
1. [Descrever o item discutido e o resultado da votação: aprovado / rejeitado];
2. [Descrever encaminhamentos e prazos combinados].

Nada mais havendo a tratar, encerrou-se a reunião às ____h____, lavrando-se a presente ata que vai assinada abaixo (com áudio arquivado no CMINIO).

Síndico(a): ________________________________________________
Moradores Presentes: _______________________________________
`,
      };

    case "procuracao":
      return {
        filename: `modelo-procuracao-assembleia-condominio-${condo.number}.txt`,
        content: `${header}
PROCURAÇÃO PARA REPRESENTAÇÃO EM ASSEMBLEIA

Eu, ______________________________________________________, CPF nº _________________________, proprietário(a) / residente do Apartamento nº ________ do ${condo.name} (Condomínio #${condo.number}), nomeio e constituo como meu(minha) representante o(a) Sr.(a) ______________________________________________________, CPF nº _________________________, para me representar e votar em meu nome na Assembleia do dia ____/____/______.

Local e Data: ____________________, ____/____/______

Assinatura do Outorgante: __________________________________
`,
      };

    case "notificacao":
      return {
        filename: `modelo-notificacao-condominio-${condo.number}.txt`,
        content: `${header}
NOTIFICAÇÃO / ADVERTÊNCIA DE CONVIVÊNCIA

Prezado(a) Morador(a) do Apartamento nº ________:

Comunicamos que em ____/____/______ foi registrado o seguinte ocorrido em desacordo com o Estatuto / Regimento Interno do ${condo.name}:
[Descrever o ocorrido de forma objetiva e respeitosa].

Solicitamos a gentileza de regularizar a situação para mantermos a boa convivência entre todos os vizinhos. Em caso de dúvidas, procure o Síndico.

Data: ____/____/______
${condo.sindicoName} — Síndico(a)
`,
      };

    case "autorizacao_reforma":
      return {
        filename: `modelo-autorizacao-reforma-mudanca-${condo.number}.txt`,
        content: `${header}
AUTORIZAÇÃO DE REFORMA OU MUDANÇA

Apartamento nº: ________
Responsável / Morador(a): __________________________________
Tipo: [  ] Mudança   [  ] Pequena Reforma / Reparo
Período previsto: ____/____/______ a ____/____/______
Horário permitido: Segunda a Sexta (08h às 17h) / Sábado (09h às 12h).

Observações (não remover paredes estruturais e manter áreas comuns limpas após o serviço):
____________________________________________________________

Assinatura do Morador: _____________________________________
Visto do Síndico: __________________________________________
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
    ? `Aceito digitalmente no aplicativo CMINIO em ${agreement.residentAcceptedAt}`
    : "Aguardando confirmação/aceite digital do residente no CMINIO."
}
`;
}
