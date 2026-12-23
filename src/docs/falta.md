# Status de Implementação — Mínio

## Concluído e em Produção
- **Login & Acesso:** E-mail e senha (sem login Google), recuperação de senha (`Esqueci minha senha`), identidade visual do condomínio na entrada (`/?condo=XXXX`), bloqueio de condomínio desativado e tela de **Modo Manutenção** com aviso personalizado.
- **Super Admin (`criedivulguee@gmail.com`):** Criação de condomínio + conta do síndico, ativar/desativar, modo manutenção, chave Pix própria, configuração de preços (R\$ 6,50 / R\$ 2,50, mensal/anual), geração/baixa de faturas (`platform_invoices`) e acompanhamento real de uso da IA.
- **Síndico:** Geração de mensalidades do mês (`condominio` + `taxa_app`), filtro rápido de pagamentos, baixa manual de Pix, upload de foto de capa, upload de documentos oficiais (Estatuto, Eleição, Plantas), lançamento de taxas extras/orçamentos/despesas com nota fiscal, criação de eventos com upload de ata e áudio, metas/planos com conclusão, edição de residente no apartamento (sem deletar) e atalhos de Copiar Link / WhatsApp / Ofício + pagamento da assinatura ao Super Admin.
- **Residente:** Semáforo automático (Pago / A vencer / Vencido), cópia do Pix do síndico, envio de comprovante Pix em texto ou foto/PDF, recibo de quitação, confirmação de presença em eventos, leitura de atas/áudios/notas/documentos e votação online com aprovação automática após prazo sem votos contrários.
- **IA e Segurança:** Endpoint `/api/ai` + limite de 3 perguntas/dia em `ai_usage`, além de `firestore.rules` e `storage.rules` implantados no projeto `cminio`.

## Melhorias Opcionais Futuras
- Configurar `GEMINI_API_KEY` nas variáveis de ambiente do **Firebase App Hosting** caso deseje respostas generativas externas do Gemini na rota `/api/ai` (atualmente já responde com fallback inteligente usando os dados do condomínio).
