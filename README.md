# Cuida+ — MVP acadêmico

Projeto acadêmico desenvolvido para a disciplina **Soluções Computacionais**.

## Visão geral
O Cuida+ é uma plataforma de intermediação entre **familiares** e **cuidadores de idosos**. Este MVP inclui:

- cadastro e login;
- perfil de familiar e perfil de cuidador;
- cadastro de idosos;
- cadastro de tarefas básicas de cuidado;
- listagem de cuidadores;
- envio e resposta de solicitações de atendimento.

## Stack
- **Front-end:** EJS + CSS + JavaScript
- **Back-end:** Node.js + Express
- **Banco de dados:** MySQL

## Estrutura do projeto
```bash
CuidaMais_MVP/
├── public/
│   ├── css/styles.css
│   └── js/app.js
├── sql/
│   ├── schema.sql
│   └── seed.sql
├── src/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/auth.js
│   └── routes/
├── views/
├── .env.example
├── package.json
└── server.js
```

## Como executar

### 1. Criar o banco de dados
No MySQL, execute:

1. `sql/schema.sql`
2. `sql/seed.sql` (opcional, para dados de exemplo)

### 2. Configurar ambiente
Copie o arquivo `.env.example` para `.env` e ajuste os dados do banco:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=cuida_mais
DB_USER=root
DB_PASSWORD=sua_senha
SESSION_SECRET=troque_esta_chave
```

### 3. Instalar dependências
```bash
npm install
```

### 4. Iniciar o projeto
```bash
npm start
```

Depois, abra:

```bash
http://localhost:3000
```

## Usuários de teste
Se você executar o `seed.sql`, poderá usar:

### Familiar
- **E-mail:** familia@cuida.com
- **Senha:** 123456

### Cuidadora 1
- **E-mail:** cuidadora1@cuida.com
- **Senha:** 123456

### Cuidadora 2
- **E-mail:** cuidadora2@cuida.com
- **Senha:** 123456

## Fluxo principal do MVP
### Familiar
1. Faz cadastro ou login
2. Cadastra um idoso
3. Cadastra tarefas da rotina
4. Busca cuidadores
5. Envia solicitação de atendimento

### Cuidador
1. Faz cadastro ou login
2. Visualiza solicitações recebidas
3. Aceita ou recusa atendimento

## Observações
- O sistema usa sessões simples para autenticação.
- O layout foi pensado para uma estética premium de saúde.
- O projeto está preparado para futuras evoluções, como chat, pagamento e avaliação.
