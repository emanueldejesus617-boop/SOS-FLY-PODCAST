# SOS FLY — Plataforma Digital de Recepção, Análise e Gestão de Pedidos de Ajuda

Plataforma web responsiva associada ao projecto solidário **SOS Fly** do **Fly Podcast**, destinada à recepção, organização, análise e gestão interna de pedidos de ajuda.

## Estrutura Principal

- **Área Pública (`/`, `/como-funciona`, `/apresentar-pedido`, `/pedido-recebido`, `/perguntas-frequentes`, `/privacidade`, `/termos`)**: Website institucional e formulário em 4 etapas acessível sem conta de utilizador.
- **Painel Administrativo (`/admin/login`, `/admin/dashboard`, `/admin/pedidos`, `/admin/pedidos/:id`, `/admin/utilizadores`, `/admin/configuracoes`)**: Área privada protegida por autenticação Firebase Auth, controlo de acesso por perfil (`admin`, `analyst`, `viewer`) e regras de segurança no servidor.
- **Armazenamento Privado de Ficheiros (`server.ts`)**: Os documentos e fotografias enviados no formulário são validados (tipo MIME e assinatura binária, máximo 5 MB por ficheiro) e guardados fora da pasta pública (`private_uploads/`). A visualização exige um token de sessão verificado pertencente a um membro autorizado da equipa.

## Variáveis de Ambiente

Consulte `.env.example`:
- `APP_URL`: URL público da aplicação.
- `GEMINI_API_KEY`: Opcional (caso sejam activadas integrações futuras).
- `firebase-applet-config.json`: Configuração do projecto Firebase provisionado.

## Execução Local

```bash
npm install
npm run dev
```

O servidor Express + Vite inicia em `http://localhost:3000`.

## Primeiro Administrador

1. Aceda a `/admin/login`.
2. Inicie sessão com a conta Google do proprietário principal configurado (`emanueldejesus617@gmail.com`).
3. Aceda a **Utilizadores** (`/admin/utilizadores`) para pré-autorizar os e-mails Google dos restantes membros da equipa nos perfis **Administrador principal**, **Analista** ou **Consulta**.
