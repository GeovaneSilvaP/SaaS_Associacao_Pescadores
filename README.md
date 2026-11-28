# Sistema para Associação de Pescadores Artesanais

Sistema web para apoiar a gestão de uma associação de pescadores artesanais, substituindo controles manuais (fichas, planilhas e mensagens) por uma aplicação centralizada.

> **Status:** em desenvolvimento. O backend do MVP está concluído (autenticação, associados e mensalidades). No frontend, o login e as rotas protegidas estão prontos; as telas de associados e mensalidades são as próximas.

## Sobre o projeto

A ideia nasceu da rotina de trabalho em uma associação, onde o controle de associados e de mensalidades ainda é feito de forma manual. O objetivo é entregar primeiro um MVP pequeno, que resolva a dor principal, e evoluir a partir do uso real.

### Escopo do MVP

- Login do administrador (JWT)
- CRUD de associados
- Geração de mensalidades por competência (mês)
- Registro de pagamento
- Listagem de inadimplentes

## Funcionalidades

### Backend (concluído)

- **Infraestrutura**
  - API em Node.js + TypeScript com Express
  - Conexão com MySQL (pool `mysql2`, SQL puro) e rota de health check
  - Configuração por variáveis de ambiente, com falha na inicialização se faltar alguma obrigatória
  - Tratamento centralizado de erros (`AppError` + `errorHandler`)
  - Ambiente completo com Docker Compose (API, frontend e MySQL)
  - Schema do banco criado automaticamente (`init.sql`)
- **Autenticação**
  - Login com e-mail e senha, retornando token JWT com expiração de 8 horas
  - Senhas armazenadas com hash (`bcrypt`)
  - Mensagem única para e-mail inexistente e senha incorreta, sem revelar quais e-mails estão cadastrados
  - Rota do usuário autenticado (`GET /api/auth/me`)
  - Middlewares `authMiddleware` (valida o token) e `apenasAdmin` (restringe por perfil)
  - Script para criar o administrador (`npm run seed:admin`)
- **Associados**
  - Cadastro, consulta, edição, inativação e reativação
  - Validação de CPF pelos dígitos verificadores, com bloqueio de CPF duplicado
  - Listagem com busca por nome, filtro por status e paginação
  - Histórico de mensalidades por associado
- **Mensalidades**
  - Geração em lote por competência para os associados elegíveis, sem duplicar
  - Registro de pagamento (com data informada ou a data de hoje)
  - Listagem com filtros por competência, status e associado, com paginação
  - Listagem de inadimplentes

### Frontend (em andamento)

- **Concluído**
  - Projeto React + TypeScript (Vite) com Tailwind CSS, integrado ao Docker Compose
  - Tela de login, exibindo as mensagens de erro da API
  - Contexto de autenticação (`AuthContext`): login, logout e restauração da sessão ao recarregar a página (via `/api/auth/me`)
  - Rotas protegidas: sem login, o acesso é redirecionado para `/login`
  - Logout automático quando a API responde 401 (token expirado ou inválido)
  - Cliente HTTP (Axios) que anexa o token em todas as requisições
  - Layout base com menu lateral, nome do usuário e botão de sair
- **Planejado**
  - Tela de associados (tabela, busca, filtros, formulário, inativar/reativar)
  - Tela de mensalidades (gerar competência, listar, pagar, inadimplentes)

| Rota | Tela | Status |
| --- | --- | --- |
| `/login` | Login | Pronta |
| `/associados` | Associados | Provisória |
| `/mensalidades` | Mensalidades | Provisória |

## Regras de negócio

- **Associados não são excluídos**, apenas inativados e reativados, preservando o histórico de mensalidades.
- **CPF** é validado pelos dígitos verificadores, salvo somente com números e único no sistema (checado no service e por `UNIQUE` no banco).
- **Telefone** é salvo somente com dígitos (DDD + número).
- **Geração de mensalidades:** só entram associados **ativos** que já eram filiados até o último dia da competência. Gerar a mesma competência de novo é seguro: quem já tem a mensalidade é ignorado.
- **Vencimento:** se o dia informado não existir no mês (ex.: 31 em fevereiro), o vencimento cai no último dia do mês.
- **Status "atrasado" é calculado**, não gravado: no banco existem `pendente` e `pago`, e a API devolve `atrasado` quando a mensalidade está pendente e o vencimento é anterior a hoje. Assim o dado nunca fica desatualizado.
- **"Hoje" usa o fuso de São Paulo**, independente do fuso do servidor.
- **Pagamento:** não pode ter data futura, e uma mensalidade já paga não pode ser paga de novo.

## Tecnologias

**Backend**
- Node.js + TypeScript
- Express 5
- MySQL (`mysql2`, SQL puro, sem ORM)
- JWT (`jsonwebtoken`) e `bcrypt`
- Validação manual, sem bibliotecas de schema

**Frontend**
- React + TypeScript (Vite)
- Tailwind CSS v4 (plugin `@tailwindcss/vite`)
- React Router
- Axios

**Infraestrutura**
- Docker e Docker Compose

## Arquitetura

### Backend

O backend segue **MVC**, com as camadas de **services** e **repositories** separando regra de negócio e acesso a dados. Como a API serve um frontend separado, a "View" é a resposta JSON.

```
Route → Middleware → Controller → Validator → Service → Repository → MySQL
```

| Camada | Responsabilidade |
| --- | --- |
| Routes | Liga cada endpoint ao controller e aos middlewares |
| Controllers | Lê `req`, chama validators e services, devolve o JSON |
| Services | Regras de negócio (credenciais, CPF duplicado, geração de mensalidades) |
| Repositories | Queries SQL, sem regra de negócio |
| Models | Tipos/interfaces das entidades |
| Middlewares | Autenticação, autorização e tratamento de erros |
| Utils | Validadores, datas e `AppError` |

Erros de negócio são lançados com `AppError` (mensagem + status HTTP) e convertidos em resposta pelo `errorHandler`. O Express 5 repassa erros de funções `async` ao handler automaticamente, então os controllers não precisam de `try/catch`.

### Frontend

| Pasta | Responsabilidade |
| --- | --- |
| `services/` | Cliente HTTP (`api.ts`, com interceptors de token e de 401) e chamadas à API |
| `contexts/` | Estado global de autenticação (`AuthContext`) |
| `routes/` | Proteção de rotas (`PrivateRoute`) |
| `components/` | Componentes reutilizáveis (`Layout`) |
| `pages/` | Telas |
| `types/` | Tipos TypeScript compartilhados |

O token JWT fica em `localStorage`, isolado no `tokenStorage` (`services/api.ts`). Uma eventual migração para cookie `httpOnly` exigiria mudanças só nesse ponto e no backend.

## Estrutura de pastas

```
SaaS_Associacao_Pescadores/
├── docker-compose.yml
├── back_end/
│   ├── Dockerfile
│   ├── database/
│   │   └── init.sql
│   ├── src/
│   │   ├── config/          # env.ts, database.ts
│   │   ├── models/          # Usuario, Associado, Mensalidade
│   │   ├── repositories/    # Usuario, Associado, Mensalidade
│   │   ├── services/        # Auth, Associado, Mensalidade
│   │   ├── controllers/     # Auth, Associado, Mensalidade
│   │   ├── routes/          # index, authRoutes, associadoRoutes, mensalidadeRoutes
│   │   ├── middlewares/     # authMiddleware.ts, errorHandler.ts
│   │   ├── scripts/         # seedAdmin.ts
│   │   ├── types/           # express.d.ts
│   │   ├── utils/           # AppError.ts, validators.ts, datas.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env                 # não versionado
│   └── package.json
└── front_end/
    ├── Dockerfile
    ├── .env.example
    ├── vite.config.ts
    └── src/
        ├── components/      # Layout.tsx
        ├── contexts/        # AuthContext.tsx
        ├── pages/           # Login, Associados, Mensalidades
        ├── routes/          # PrivateRoute.tsx
        ├── services/        # api.ts, authService.ts
        ├── types/           # index.ts
        ├── App.tsx
        ├── main.tsx
        └── index.css
```

## Modelo de dados

- **usuarios**: acesso ao sistema (perfil `admin` ou `associado`)
- **associados**: dados cadastrais, registro de pesca (RGP), data de filiação e status
- **mensalidades**: uma por associado por competência (`AAAA-MM`), com valor, vencimento, data de pagamento e status

A restrição `UNIQUE (associado_id, competencia)` impede mensalidades duplicadas no mesmo mês. O script completo está em [`back_end/database/init.sql`](back_end/database/init.sql).

## Como executar com Docker

### Pré-requisitos

- [Docker](https://www.docker.com/) com Docker Compose
- [Git](https://git-scm.com/)

Não é necessário instalar Node.js nem MySQL na máquina para executar o projeto.

### 1. Clonar o repositório

```bash
git clone https://github.com/GeovaneSilvaP/SaaS_Associacao_Pescadores.git
cd SaaS_Associacao_Pescadores
```

### 2. Criar o arquivo de variáveis de ambiente

Crie `back_end/.env` (o arquivo não é versionado):

```env
PORT=3333
FRONTEND_URL=http://localhost:5173
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=defina_uma_senha_para_o_banco
DB_NAME=associacao
JWT_SECRET=gere_um_valor_longo_e_aleatorio
```

Gere um `JWT_SECRET` seguro com:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Observações:

- Dentro do Docker, o `DB_HOST` é sobrescrito para `db` pelo compose.
- Evite o caractere `$` na senha do banco: o compose tenta interpretá-lo como variável.
- Use valores diferentes para `DB_PASSWORD`, `JWT_SECRET` e a senha do administrador, e nunca publique esses valores (nem em exemplos).
- A senha do banco só é aplicada na **primeira criação** do volume. Para trocá-la depois, é preciso recriar o volume (`docker compose down -v`, o que apaga os dados) ou alterar a senha dentro do MySQL.
- O backend libera o CORS apenas para a origem de `FRONTEND_URL`. Acesse o frontend por `http://localhost:5173` (e não por `127.0.0.1`).

Opcionalmente, crie `front_end/.env` a partir do modelo `front_end/.env.example` (o valor padrão de `VITE_API_URL` já é fornecido pelo compose).

### 3. Subir os containers

Na raiz do projeto:

```bash
docker compose --env-file back_end/.env up --build
```

O `--env-file` é necessário porque `DB_PASSWORD` e `DB_NAME` do serviço `db` são lidos do `.env` que está em `back_end`.

| Serviço | Descrição | Endereço |
| --- | --- | --- |
| `api` | Backend (Express) | http://localhost:3333/api |
| `web` | Frontend (React + Vite) | http://localhost:5173 |
| `db` | MySQL 8 | `localhost:3307` (acesso externo) |

Na primeira subida, o MySQL executa o `init.sql` e cria as tabelas.

### 4. Criar o administrador

Com os containers rodando, em outro terminal (na raiz), informe os dados direto no comando, sem gravá-los no `.env`:

```bash
docker compose exec -e ADMIN_NOME="Administrador" -e ADMIN_EMAIL="admin@exemplo.com" -e ADMIN_SENHA="sua_senha_forte" api npm run seed:admin
```

A senha precisa ter no mínimo 8 caracteres. Se o e-mail já existir, o script avisa e não faz nada.

### 5. Acessar e verificar

Abra http://localhost:5173 e entre com o e-mail e a senha do administrador criado no passo anterior.

Para testar a API diretamente:

```
GET http://localhost:3333/api/health
```

```json
{ "status": "ok", "banco": "conectado" }
```

Login (PowerShell):

```powershell
$login = Invoke-RestMethod -Method Post -Uri http://localhost:3333/api/auth/login `
  -ContentType "application/json" `
  -Body '{"email":"admin@exemplo.com","senha":"sua_senha_forte"}'

$h = @{ Authorization = "Bearer $($login.token)" }
Invoke-RestMethod -Uri http://localhost:3333/api/auth/me -Headers $h
```

Login (curl):

```bash
curl -X POST http://localhost:3333/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@exemplo.com","senha":"sua_senha_forte"}'
```

### Comandos úteis

```bash
# Subir em segundo plano
docker compose --env-file back_end/.env up -d --build

# Ver logs de um serviço
docker compose logs -f api
docker compose logs -f web
docker compose logs db

# Reiniciar um serviço
docker compose restart web

# Parar os containers
docker compose down

# Parar e apagar o banco (o init.sql roda de novo na próxima subida)
docker compose down -v
```

## Desenvolvimento do frontend

O frontend roda em container com *bind mount* do código e hot reload (polling ativado no `vite.config.ts` por causa do Windows). O `node_modules` do container é um volume separado do da sua máquina.

**Instalar um pacote novo** exige dois passos:

```bash
# 1. no container (para o Docker funcionar); atualiza o package.json
docker compose exec web npm install nome-do-pacote

# 2. na máquina (para o editor/TypeScript reconhecer o pacote)
cd front_end
npm install
```

Se você rebuildar a imagem depois de instalar pacotes, renove o volume do `node_modules`:

```bash
docker compose --env-file back_end/.env up -d --build -V
```

**Importante:** rode o `npm install` da máquina sempre no **mesmo ambiente** em que o projeto está. Com a pasta em `C:\...`, use o PowerShell. Misturar com o WSL na mesma pasta (`/mnt/c`) gera erros de permissão (`EACCES`), porque o `node_modules` guarda binários específicos de cada sistema.

## Problemas comuns

| Sintoma | Causa e solução |
| --- | --- |
| `env file ... .env not found` | O compose foi executado fora da raiz, ou o `back_end/.env` não existe. Rode da raiz e confirme o arquivo. |
| `couldn't find env file ...\back_end\back_end\.env` | O comando foi executado dentro de `back_end`. Volte para a raiz do projeto. |
| `port is already allocated` (3307) | Outro container ou programa usa a porta. Remova o container antigo (`docker rm -f <nome>`) ou mude a porta externa do `db` no compose. |
| `db` encerra com `batch_readline` no log | `database/init.sql` não existia ao subir e o Docker criou uma **pasta** com esse nome. Rode `docker compose down -v`, apague a pasta, crie o arquivo e suba de novo. |
| `seed:admin` falha sem mensagem | O comando foi executado na máquina local, onde o MySQL não está em `localhost:3306`. Rode dentro do container com `docker compose exec`. |
| `Variável de ambiente X não definida` | Falta variável no `.env`, ou o container foi criado antes de a variável existir. Recrie com `up -d --build`. |
| Tabelas não existem | O volume do banco foi criado antes do `init.sql` estar correto. Rode `docker compose down -v` e suba de novo. |
| Login com erro de CORS | O frontend foi aberto por um endereço diferente de `FRONTEND_URL` (ex.: `127.0.0.1`). Use `http://localhost:5173`. |
| Editor: "Não é possível localizar o módulo '@tailwindcss/vite'" | O pacote está só no container. Rode `npm install` em `front_end` na máquina e reinicie o servidor TypeScript do editor. |
| `npm install` com `EACCES` | `node_modules` criado em um sistema e instalado em outro (Windows x WSL). Apague a pasta e instale pelo mesmo ambiente do projeto. |

## Endpoints

Todas as rotas, exceto `health` e `login`, exigem o cabeçalho `Authorization: Bearer <token>`. As rotas de associados e mensalidades são restritas ao perfil `admin`.

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/health` | Verifica a API e a conexão com o banco |
| POST | `/api/auth/login` | Login, retorna o token JWT |
| GET | `/api/auth/me` | Dados do usuário autenticado |
| GET | `/api/associados` | Lista associados (`nome`, `status`, `pagina`, `limite`) |
| POST | `/api/associados` | Cadastra um associado |
| GET | `/api/associados/:id` | Consulta um associado |
| PUT | `/api/associados/:id` | Atualiza os dados de um associado |
| PATCH | `/api/associados/:id/inativar` | Inativa um associado |
| PATCH | `/api/associados/:id/reativar` | Reativa um associado |
| GET | `/api/associados/:id/mensalidades` | Histórico de mensalidades do associado |
| GET | `/api/mensalidades` | Lista mensalidades (`competencia`, `status`, `associado_id`, `pagina`, `limite`) |
| GET | `/api/mensalidades/inadimplentes` | Lista mensalidades atrasadas (`competencia`, `pagina`, `limite`) |
| POST | `/api/mensalidades/gerar` | Gera as mensalidades de uma competência |
| GET | `/api/mensalidades/:id` | Consulta uma mensalidade |
| PATCH | `/api/mensalidades/:id/pagar` | Registra o pagamento |

### Exemplos

**`POST /api/auth/login`**

```json
// requisição
{ "email": "admin@exemplo.com", "senha": "sua_senha_forte" }

// resposta 200
{
  "token": "eyJhbGciOi...",
  "usuario": { "id": 1, "nome": "Administrador", "email": "admin@exemplo.com", "perfil": "admin", "criado_em": "..." }
}
```

**`POST /api/associados`**

```json
// requisição (telefone, endereco e registro_pesca são opcionais)
{
  "nome": "Maria Souza",
  "cpf": "111.444.777-35",
  "telefone": "(98) 91234-5678",
  "registro_pesca": "RGP 123",
  "data_filiacao": "2024-03-10"
}
```

**`GET /api/associados?nome=maria&status=ativo&pagina=1&limite=20`**

```json
{
  "dados": [ { "id": 1, "nome": "Maria Souza", "cpf": "11144477735", "status": "ativo", "...": "..." } ],
  "paginacao": { "pagina": 1, "limite": 20, "total": 1, "totalPaginas": 1 }
}
```

**`POST /api/mensalidades/gerar`**

```json
// requisição
{ "competencia": "2026-11", "valor": 30, "dia_vencimento": 10 }

// resposta (201 se criou alguma; 200 se todas já existiam)
{
  "competencia": "2026-11",
  "valor": 30,
  "vencimento": "2026-11-10",
  "associados_elegiveis": 12,
  "criadas": 12,
  "ja_existentes": 0
}
```

**`PATCH /api/mensalidades/:id/pagar`**

```json
// corpo opcional; sem ele, usa a data de hoje
{ "data_pagamento": "2026-11-09" }
```

### Códigos de erro

| Status | Situação |
| --- | --- |
| 400 | Dados inválidos (campo ausente, CPF inválido, competência fora do formato, data futura etc.) |
| 401 | Credenciais inválidas; token ausente, inválido ou expirado |
| 403 | Perfil sem permissão para a rota |
| 404 | Associado ou mensalidade não encontrados |
| 409 | Conflito (CPF já cadastrado, mensalidade já paga, associado já ativo/inativo, nenhum associado elegível) |

Toda resposta de erro segue o formato `{ "erro": "mensagem" }`.

## Roadmap

- [x] Definição do escopo do MVP e da arquitetura
- [x] Setup do backend (Express, TypeScript, configuração de ambiente)
- [x] Conexão com MySQL e rota de health check
- [x] Tratamento centralizado de erros (`AppError` + `errorHandler`)
- [x] Docker Compose (API + MySQL + frontend)
- [x] Modelo de dados inicial (`init.sql`)
- [x] Setup do frontend (React + TypeScript + Vite)
- [x] Módulo de autenticação (JWT, middleware, criação do admin)
- [x] Módulo de associados
- [x] Módulo de mensalidades
- [x] Frontend: Tailwind, login, contexto de autenticação e rotas protegidas
- [ ] Frontend: tela de associados
- [ ] Frontend: tela de mensalidades
- [ ] Backup automático do banco
- [ ] Limite de tentativas de login (rate limit)
- [ ] Testes automatizados e CI
- [ ] Compose de produção e deploy
- [ ] Registro de produção/pescaria (pós-MVP)
- [ ] Controle de vendas (pós-MVP)

## Fluxo de trabalho (Git)

### Branches

| Branch | Uso |
| --- | --- |
| `main` | Código estável. Só recebe merges vindos da `develop` |
| `develop` | Integração. Recebe as features concluídas |
| `feature/<nome>` | Novas funcionalidades |
| `fix/<nome>` | Correção de bugs |
| `chore/<nome>` | Configuração, dependências, Docker, documentação |

Fluxo: `feature/*` → (Pull Request) → `develop` → (Pull Request) → `main`.

### Branches de trabalho

- `feature/auth` (concluída)
- `feature/frontend-setup` (concluída)
- `feature/associados` (concluída)
- `feature/mensalidades` (concluída)
- `feature/frontend-auth` (concluída)
- `feature/frontend-associados`
- `feature/frontend-mensalidades`

### Padrão de commits

Baseado em [Conventional Commits](https://www.conventionalcommits.org/pt-br/):

```
feat: adiciona cadastro de associados
fix: corrige cálculo de vencimento
chore: atualiza configuração do docker
docs: atualiza README
refactor: extrai validação de CPF
```

## Segurança e boas práticas

- Senhas armazenadas com hash (`bcrypt`)
- Rotas protegidas por JWT, com expiração de 8 horas
- Controle de acesso por perfil (`apenasAdmin`)
- Queries com prepared statements (SQL montado apenas com trechos fixos; valores sempre por placeholder)
- Mensagem única para credenciais inválidas
- Arquivos `.env` **não** são versionados (apenas modelos `.env.example`), e nenhum valor real de senha ou segredo deve aparecer na documentação
- Variáveis `VITE_*` ficam visíveis no navegador, então o frontend nunca guarda segredos
- Atenção à LGPD: o sistema lida com CPF, documentos e dados financeiros

## Autor

**Geovane Silva** — [GitHub](https://github.com/GeovaneSilvaP)
