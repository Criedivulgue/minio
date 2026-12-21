O que JÁ está funcionando de verdade (conectado ao Firebase)
Login Real (E-mail e Senha): Autenticação via Firebase Auth, sessão persistente e bloqueio automático quando o Super Admin desativa o condomínio.
Identidade na Entrada: URL /?condo=XXXX já puxa do Firestore a foto, o nome do condomínio e o atalho para o Grupo do WhatsApp.
Super Admin (criedivulguee@gmail.com):
Cria condomínio + conta inicial do Síndico (no Firestore e no Auth, sem deslogar você).
Ativa/desativa o app por condomínio em tempo real.
Edita valores por apartamento (R$ 6,50 / R$ 2,50) e ciclo mensal/anual.
Síndico:
Dá baixa manual nos pagamentos Pix na Home.
Em Config, salva chave Pix, link do WhatsApp, valor mensal, dia de vencimento, sobe a foto do condomínio (Storage), copia o Ofício/Carta e cadastra apartamentos com login do morador (apenas adicionar/esconder, sem deletar).
Lança Taxas Extras para todos os apartamentos ativos, abre Orçamentos para votação, cria Eventos/Assembleias e salva Planos/Metas.
Residente:
Vê o semáforo de pagamentos (Verde/Amarelo/Vermelho), copia a chave Pix do síndico e registra o código/texto do comprovante.
Confirma presença em eventos e vota em orçamentos em tempo real.
Limite diário da IA: Registra até 3 perguntas/dia por usuário no Firestore (ai_usage).
O que AINDA FALTA para ficar 100% funcional
Uploads que ainda não têm tela/botão no Síndico:
O painel do Residente já está pronto para exibir Estatuto, Ofício de Eleição, Plantas, Despesas/Notas Fiscais, Atas e Áudios das reuniões, mas ainda falta criar os formulários de upload desses arquivos no painel do Síndico.
Geração das mensalidades e virada automática de status:
Falta um botão no Síndico para gerar a mensalidade do mês (Condomínio + Taxa do App) para todos os apartamentos ativos.
Falta a regra que muda automaticamente de "A vencer" (amarelo) para "Vencido" (vermelho) quando passa da data de vencimento.
Regra automática de aprovação de Orçamentos:
Falta verificar o prazo (deadline) para mudar automaticamente o orçamento para "aprovado" caso não haja quórum nem votos contrários.
Comprovante de Pix em imagem/PDF:
Hoje o morador informa o código/texto do Pix; falta permitir anexar a foto/PDF do comprovante no Storage.
IA Real + Contador Global no Admin:
A IA flutuante hoje responde com regras locais (palavras-chave), sem chamar ainda uma API como a do Gemini.
O contador total de perguntas no painel Super Admin ainda não lê o histórico consolidado da coleção ai_usage ao abrir a página.
Segurança e Recuperação de Acesso:
Publicar Regras de Segurança (firestore.rules e storage.rules) para sair do modo de teste e isolar cada condomínio.
Adicionar "Esqueci minha senha" na tela de login.
Permitir marcar como concluída/editar uma anotação na aba Planos do Síndico.

Como o SUPER ADMI RECEBE ? TALVEZ PRECISE UM CAMPO PRA RECEBER O PIX E HISTORICO DE PAGAMENTO... TAMBEM VOTAO PARA COLOCAR EM MANUTENÇAO COM AVISO... CASO NAO HAJA PAGAMENTO....

E ENTÃO PARAR... REVISAR TUDO E VER SE FALTA ALGO LÓGICO QUE ESQUECEMOS? ALGUMA FERRAMETNA ÚTIL? UM BOTAO, UM LINK, OU QUALQUER COISA QUE ESQUECEMOS E QUE TORNARÁ A APP MELHOR...