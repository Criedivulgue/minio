# CMINIO — Visão Geral, Regras de Negócio e Arquitetura

Documento de referência contínua do projeto **CMINIO** (`https://cminio.com.br`), atualizado com todos os fluxos de Onboarding, Primeiro Acesso, Acordos, Documentos e Assinatura Fixa.

---

## 1. O que é o CMINIO?
O **CMINIO** é um sistema simples, acessível e transparente para gerenciar **condomínios populares**, funcionando tanto em **celulares** quanto em **computadores** (Web App responsivo).

Seu objetivo principal é resolver a gestão do dia a dia com baixo custo e zero complexidade, integrando-se naturalmente ao **Grupo de WhatsApp** que os moradores já utilizam.

---

## 2. Identidade Visual e Experiência de Uso
* **Layout estilo Instagram:**
  * **No celular:** Cabeçalho compacto no topo + conteúdo em cards limpos + barra de navegação inferior fixa com 5 abas.
  * **No computador:** Sidebar lateral esquerda estilo Instagram Web + feed centralizado.
* **Tema Quadro Escolar:** Fundo verde-lousa (`#183628` / `#204634`) com textos claros estilo giz (`#f4f7f2`) e destaques em giz amarelo (`#f4d35e`), garantindo leitura confortável e alto contraste.
* **Atalho para o Grupo do WhatsApp:** Botão verde sempre visível no topo (mobile) e na barra lateral (desktop) para o morador ou síndico voltar ao grupo do condomínio com 1 clique.

---

## 3. Fluxo de Entrada e Onboarding
1. O **Super Admin** cadastra o condomínio (com número único fixo, ex: `1042`) e cria a primeira conta, que é a do **Síndico** (com e-mail e senha inicial).
2. O **Síndico** configura o condomínio (foto da fachada, chave Pix, link do grupo do WhatsApp, valor mensal, vencimento e apartamentos).
3. O Síndico usa o **Ofício de Boas-Vindas** (modelo pronto no painel, com botões de **Copiar Link**, **Enviar no WhatsApp** e **Copiar Ofício**) e entrega aos moradores convidando-os para o grupo do WhatsApp, explicando as vantagens de **transparência, organização e segurança**.
4. O link do Mínio (ex: `https://cminio.com.br/?condo=1042`) fica **fixado no topo do grupo do WhatsApp**.
5. Ao abrir o link, a **foto** e o **número único do condomínio** já aparecem fixos na tela de login. O morador entra apenas com **E-mail e Senha** (sem login Google, facilitando para moradores com e-mails antigos), contando também com a opção **Esqueci minha senha**.

---

## 4. Os 3 Perfis de Usuário

### 4.1. Residente (Morador)
Menu estilo Instagram: `Home` • `Conta` • `Eventos` • `Despesas` • `Estatuto`
* **Home (Histórico de Pagamentos):**
  * **Quadro de Recados Fixo** publicado pelo Síndico no topo da tela.
  * Semáforo visual imediato: **Verde** (Pago), **Amarelo** (A vencer), **Vermelho** (Vencido — vira automaticamente após a data de vencimento).
  * Tipos de cobrança exibidos ao morador: **Condomínio**, **Taxas Extras** e **Acordo / Débito Individual** (exclusivo do apartamento). A assinatura do aplicativo fica exclusivamente entre Síndico e Super Admin.
  * **Meus Acordos e Parcelamentos:** Exibe os termos do acordo firmado com o Síndico, com botão **Concordo com os Termos** (aceite digital) e download do documento.
  * **Pagamento via Pix:** O morador clica no item em aberto, copia a chave Pix **direto para a conta do Síndico**, realiza o pagamento, informa o código/observação e pode **anexar foto ou PDF do comprovante** (salvo no Storage).
  * **Recibo de Quitação:** Para itens já pagos, exibe o botão **Ver Recibo de Quitação** com os dados do pagamento e confirmação do síndico.
* **Conta:** Dados do morador, apartamento, condomínio e seção **Registrar Ocorrência ao Síndico** (com acompanhamento de status Aberta/Resolvida).
* **Eventos:** Visualiza reuniões e **assembleias obrigatórias**, **sinaliza ciência** do evento, acompanha seu status (*Aguardando ciência* / *Ciência sinalizada* / *Presença confirmada pelo Síndico*) e abre **atas e áudios** anexados.
* **Despesas:** Exibe o **Resumo de Caixa do Mês (`Entrou x Saiu = Saldo`)**, acompanha notas fiscais/recibos de despesas e vota em **orçamentos online** (1 voto por usuário, justificativa obrigatória ao votar **Contra** e aprovação automática após o prazo sem votos contrários).
* **Estatuto:** Consulta os 3 documentos básicos (**Regimento Interno**, **Ofício de Eleição do Síndico** e **Planta Padrão dos Aptos**) — exibindo o **Modelo Padrão** automaticamente caso o Síndico ainda não tenha publicado versão própria, sempre com **data da última alteração** e **histórico de versões** em caixa com rolagem.

### 4.2. Síndico
Menu: `Pagamentos` • `Config` • `Financeiro` • `Eventos` • `Planos`
* **Pagamentos (Home):**
  * Botão **Gerar Mensalidades** do mês atual (`condominio`) para todos os apartamentos ativos.
  * Filtro rápido (**Todos / A vencer / Vencidos / Pagos**).
  * Visualiza recibos/comprovantes enviados pelos moradores e **dá baixa manualmente** após confirmar o recebimento do Pix na conta bancária.
* **Config:**
  * Cadastro de apartamentos (basta o número da unidade; os próprios moradores preenchem seus dados no Primeiro Acesso), com **bandeira `PROPRIETÁRIO` / `INQUILINO`**, dados completos do proprietário, campo opcional de **pendência/débito inicial** e botão **Corrigir Ocupação** com motivo e histórico documentado (`occupationHistory`) — **nunca deletar**.
  * Upload da **imagem do condomínio**, alteração de **e-mail e senha temporários** e **Quadro de Recados** (máx. 200 caracteres) fixado na Home dos moradores.
  * **Baixar Modelo** e upload dos **3 documentos oficiais** (**Regimento Interno**, **Ofício de Eleição do Síndico** puxando automaticamente todos os apartamentos ativos para assinatura, e **Planta Padrão dos Aptos**), com **Subtítulo (opcional)** e histórico versionado sem exclusão.
  * Campo da **chave Pix** e **link do Grupo do WhatsApp**.
  * Definição do **valor do condomínio** e das **datas limite** (mensalidade e taxas).
  * **Modelo de Ofício / Carta Convite** com atalhos para **Copiar Link**, **WhatsApp** e **Copiar Ofício**.
* **Financeiro:**
  * **Resumo de Caixa do Mês (`Entrou x Saiu = Saldo`)**.
  * **Acordo / Débito Individual por Residente:** Seleciona um apartamento, define motivo, valor total, parcelas e termos do acordo — gera o documento de acordo (`agreements`) e divide automaticamente em parcelas mensais exclusivas na coleção `payments`.
  * Lança **taxas extras** para os apartamentos ativos.
  * Publica **orçamentos para votação online** (com prazo, placar em tempo real no próprio painel e aprovação automática sem oposição).
  * Lança **despesas, recibos e notas fiscais** com anexo.
  * **Assinatura do App Mínio:** Visualiza a chave Pix do Super Admin, faturas geradas e informa o comprovante de pagamento do aplicativo.
* **Eventos:** Cria eventos e marca **assembleias obrigatórias**, visualiza as **sinalizações de ciência** dos moradores (nome, apartamento e data/hora), **confirma a presença** no dia do encontro e faz upload de **atas** e **áudios**.
* **Planos:** Área livre para o síndico registrar planos, anotações, metas e datas (podendo concluir cada meta), além de gerenciar as **Ocorrências dos Moradores** (`Aberta` / `Resolvida`).

### 4.3. Super Admin
Conta configurada: `criedivulguee@gmail.com`
* **Condomínios:** Cria novos condomínios e a conta inicial do Síndico (e-mail temporário automático `sindicancia<nome>@cminio.com.br` + convite pronto para WhatsApp), **ativa/desativa**, ativa **Modo Manutenção** com aviso personalizado e possui **Exclusão Segura** com confirmação pelo número do condomínio.
* **Financeiro da Plataforma:**
  * Cadastra sua **Chave Pix**, **WhatsApp de Contato / Solicitações**, **Valor Fixo do Pagamento Mensal**, **Valor Fixo do Pagamento Anual** e **Dia Padrão de Vencimento** (`platform_config/global`), independente da quantidade de apartamentos.
  * Para cada condomínio, apenas define se o plano ativo é **Mensal** ou **Anual** (sem geração manual avulsa de meses).
  * Acompanha o **histórico de pagamentos** (`platform_invoices`) informados pelos síndicos e confirma o recebimento.
* **Uso da IA:** Acompanha o total de perguntas respondidas pela IA em tempo real (`ai_usage`).

---

## 5. IA de Atendimento
* **Botão flutuante** presente em todos os painéis (Residente, Síndico e Super Admin).
* Limite de **3 perguntas por dia** por usuário (registrado na coleção `ai_usage`).
* Rota backend `/api/ai` preparada para **Gemini API** (`GEMINI_API_KEY`) com fallback inteligente contextualizado com os dados do condomínio.

---

## 6. Arquitetura Técnica e Segurança
* **Frontend:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript, Tailwind CSS `4.3.3`, `lucide-react`.
* **Backend / BaaS (Projeto Firebase `cminio`):**
  * **Firebase Authentication:** E-mail/Senha (`auth`) + instância secundária (`secondary-provision`) para criar contas de síndicos e moradores sem deslogar o administrador atual.
  * **Cloud Firestore:** Sincronização em tempo real (`onSnapshot`) nas coleções `condominiums`, `apartments`, `payments`, `budgets`, `events`, `documents`, `notes`, `users`, `platform_config`, `platform_invoices`, `ai_usage`.
  * **Firebase Storage:** `gs://cminio.firebasestorage.app` para imagens, comprovantes, documentos, atas e áudios.
  * **Regras de Segurança:** Publicadas via `firebase.json`, `firestore.rules` (isolamento por condomínio, bloqueio de deleção de apartamentos e acesso do Super Admin) e `storage.rules` (leitura pública apenas da capa `cover-*` para a tela de login).
* **Deploy e Repositório:**
  * GitHub: `https://github.com/Criedivulgue/minio.git` (branch `main`).
  * Hospedagem: **Firebase App Hosting** (`https://cminio.com.br`), configurado via `apphosting.yaml`.

### Mapa de Arquivos Principais
* `src/app/page.tsx` — Orquestração de autenticação, listeners em tempo real do Firestore, tela de manutenção/bloqueio e roteamento por perfil.
* `src/app/api/ai/route.ts` — Endpoint da IA de atendimento (Gemini + fallback contextual).
* `src/app/globals.css` — Tema visual Quadro Escolar (`.chalk-card`, `.chalk-input`, paleta).
* `src/types/minio.ts` — Interfaces TypeScript de todas as entidades.
* `src/lib/firebase.ts` — Inicialização do Firebase (`auth`, `db`, `storage`).
* `src/lib/firestore-service.ts` — Operações CRUD, listeners `onSnapshot`, upload no Storage e provisionamento de usuários.
* `src/components/InstagramShell.tsx` — Shell responsivo (bottom nav no celular, sidebar no desktop, atalho WhatsApp).
* `src/components/LoginScreen.tsx` — Tela de login com foto/número do condomínio, E-mail/Senha e Esqueci minha senha.
* `src/components/ResidentPanel.tsx` — Painel completo do Residente.
* `src/components/SindicoPanel.tsx` — Painel completo do Síndico.
* `src/components/SuperAdminPanel.tsx` — Painel completo do Super Admin.
* `src/components/AiAssistantFab.tsx` — Botão flutuante da IA (3 perguntas/dia).
* `apphosting.yaml` — Configuração de build, runtime e variáveis `NEXT_PUBLIC_FIREBASE_*` para o Firebase App Hosting.
* `firebase.json`, `firestore.rules`, `storage.rules` — Regras de segurança implantadas no projeto `cminio`.
