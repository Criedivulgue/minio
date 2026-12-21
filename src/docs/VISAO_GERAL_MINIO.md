# Mínio — Visão Geral, Regras de Negócio e Arquitetura

Documento de referência contínua do projeto **Mínio**, criado para orientar futuras sessões de desenvolvimento.

---

## 1. O que é o Mínio?
O **Mínio** é um sistema simples, acessível e transparente para gerenciar **condomínios populares**, funcionando tanto em **celulares** quanto em **computadores** (Web App responsivo).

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
1. O **Super Admin** cadastra o condomínio (com número único fixo, ex: `1042`) e cria a primeira conta, que é a do **Síndico**.
2. O **Síndico** configura o condomínio (foto da fachada, chave Pix, link do grupo do WhatsApp, valor mensal, vencimento e apartamentos).
3. O Síndico gera/copia o **Ofício de Boas-Vindas** (modelo pronto no painel) e entrega aos moradores convidando-os para o grupo do WhatsApp, explicando as vantagens de **transparência, organização e segurança**.
4. O link do Mínio (ex: `https://minio--cminio.us-east4.hosted.app/?condo=1042`) fica **fixado no topo do grupo do WhatsApp**.
5. Ao abrir o link, a **foto** e o **número único do condomínio** já aparecem fixos na tela de login. O morador entra apenas com **E-mail e Senha** (sem login social, para facilitar o uso por moradores que já possuem e-mails antigos).

---

## 4. Os 3 Perfis de Usuário

### 4.1. Residente (Morador)
Menu estilo Instagram: `Home` • `Conta` • `Eventos` • `Despesas` • `Estatuto`
* **Home (Histórico de Pagamentos):**
  * Semáforo visual imediato: **Verde** (Pago), **Amarelo** (A vencer), **Vermelho** (Vencido).
  * Tipos de cobrança: **Condomínio**, **Taxa de App** e **Taxas Extras**.
  * **Pagamento via Pix:** O morador clica no item em aberto, copia a chave Pix **direto para a conta do Síndico**, realiza o pagamento e registra o recibo/comprovante no app.
* **Conta:** Dados do morador, apartamento e condomínio.
* **Eventos:** Visualiza reuniões e **assembleias obrigatórias**, confirma presença e consulta atas e áudios anexados.
* **Despesas:** Acompanha notas fiscais/recibos de despesas e vota em **orçamentos online**.
* **Estatuto:** Consulta documentos oficiais públicos do condomínio (estatuto, ofício de eleição, planta padrão e exceções).

### 4.2. Síndico
Menu: `Pagamentos` • `Config` • `Financeiro` • `Eventos` • `Planos`
* **Pagamentos (Home):** Acompanha os pagamentos dos apartamentos e **dá baixa manualmente** após confirmar o recebimento do Pix na conta bancária.
* **Config:**
  * Cadastro de apartamentos, proprietários e residentes (com criação de acesso). **Regra de integridade:** pode adicionar ou *esconder/mostrar*, **nunca deletar**.
  * Upload da **imagem do condomínio** (exibida no login e header).
  * Campo da **chave Pix** e **link do Grupo do WhatsApp**.
  * Definição do **valor do condomínio** e das **datas limite** (mensalidade e taxas).
  * **Modelo de Ofício / Carta Convite** pronto para copiar e distribuir.
* **Financeiro:** Lança **taxas extras** para os apartamentos ativos e publica **orçamentos para votação online** (regra: se não houver quórum nem votos contrários até o prazo, o orçamento é dado como aprovado).
* **Eventos:** Cria eventos e marca **assembleias obrigatórias**, acompanha a lista de presença e anexa atas e áudios.
* **Planos:** Área livre para o síndico registrar planos, anotações, metas e datas.

### 4.3. Super Admin
Conta configurada: `criedivulguee@gmail.com`
* **Condomínios:** Cria novos condomínios e a primeira conta (Síndico), e **ativa/desativa** o aplicativo por condomínio.
* **Financeiro da Plataforma:** Gerencia a cobrança por apartamento (referência padrão: **R\$ 6,50/apto**, com **R\$ 2,50** de repasse), podendo alternar entre plano **mensal** ou **anual**.
* **Uso da IA:** Acompanha o consumo da IA de atendimento.

---

## 5. IA de Atendimento
* **Botão flutuante** presente em todos os painéis (Residente, Síndico e Super Admin).
* Limite de **3 perguntas por dia** por usuário (registrado na coleção `ai_usage`).

---

## 6. Arquitetura Técnica e Infraestrutura
* **Frontend:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript, Tailwind CSS `4.3.3`, `lucide-react`.
* **Backend / BaaS (Projeto Firebase `cminio`):**
  * **Firebase Authentication:** E-mail/Senha (`auth`) + instância secundária (`secondary-provision`) para criar contas de síndicos e moradores sem deslogar o administrador atual.
  * **Cloud Firestore:** Sincronização em tempo real (`onSnapshot`) nas coleções `condominiums`, `apartments`, `payments`, `budgets`, `events`, `documents`, `notes`, `users`, `ai_usage`.
  * **Firebase Storage:** `gs://cminio.firebasestorage.app` para imagens e arquivos do condomínio.
* **Deploy e Repositório:**
  * GitHub: `https://github.com/Criedivulgue/minio.git` (branch `main`).
  * Hospedagem: **Firebase App Hosting** (`https://minio--cminio.us-east4.hosted.app`), configurado via `apphosting.yaml`.

### Mapa de Arquivos Principais
* `src/app/page.tsx` — Orquestração de autenticação, listeners em tempo real do Firestore e roteamento por perfil.
* `src/app/globals.css` — Tema visual Quadro Escolar (`.chalk-card`, `.chalk-input`, paleta).
* `src/types/minio.ts` — Interfaces TypeScript de todas as entidades.
* `src/lib/firebase.ts` — Inicialização do Firebase (`auth`, `db`, `storage`).
* `src/lib/firestore-service.ts` — Operações CRUD, listeners `onSnapshot`, upload no Storage e provisionamento de usuários.
* `src/components/InstagramShell.tsx` — Shell responsivo (bottom nav no celular, sidebar no desktop, atalho WhatsApp).
* `src/components/LoginScreen.tsx` — Tela de login com foto/número do condomínio e E-mail/Senha.
* `src/components/ResidentPanel.tsx` — Painel completo do Residente.
* `src/components/SindicoPanel.tsx` — Painel completo do Síndico.
* `src/components/SuperAdminPanel.tsx` — Painel completo do Super Admin.
* `src/components/AiAssistantFab.tsx` — Botão flutuante da IA (3 perguntas/dia).
* `apphosting.yaml` — Configuração de build, runtime e variáveis `NEXT_PUBLIC_FIREBASE_*` para o Firebase App Hosting.
