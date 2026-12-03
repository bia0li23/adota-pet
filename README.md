# AdotaPet 🐾

Sistema web para cadastro e gerenciamento de animais disponíveis para adoção.

## Objetivo

O AdotaPet tem como objetivo facilitar o gerenciamento de animais para adoção, permitindo consultar, cadastrar, editar e excluir registros. O sistema também possui cadastro de usuários e autenticação.

## Tecnologias utilizadas

- **Frontend:** HTML, CSS e JavaScript.
- **Backend:** Node.js e Express.
- **Banco de dados:** SQLite com better-sqlite3.
- **Autenticação:** JWT (JSON Web Token).
- **Criptografia de senhas:** bcrypt.
- **Testes automatizados:** Jest e Supertest.
- **Versionamento:** Git e GitHub.

## Funcionalidades

- Cadastro de usuários.
- Login com e-mail e senha.
- Armazenamento de senhas com hash.
- Autenticação com token JWT.
- Consulta de animais.
- Cadastro, edição e exclusão de animais com autenticação.
- Validação dos dados enviados à API.
- Testes automatizados de endpoints.

## Como executar o projeto

### Pré-requisitos

- Node.js e npm instalados.

### Instalação

1. Clone o repositório.
2. Entre na pasta do projeto.
3. Instale as dependências:

   ```bash
   npm install
   ```

4. Inicie o servidor em modo de desenvolvimento:

   ```bash
   npm run dev
   ```

5. Acesse no navegador:

   `http://localhost:3000`

## Executar os testes

Para executar os testes automatizados:

```bash
npm test
```

Os testes verificam o funcionamento da API e a rejeição de login com senha incorreta.

## Endpoints principais

| Método | Endpoint | Função |
|---|---|---|
| GET | `/api/health` | Verificar se a API está funcionando |
| GET | `/api/animais` | Listar animais |
| POST | `/api/animais` | Cadastrar animal com token |
| PUT | `/api/animais/:id` | Editar animal com token |
| DELETE | `/api/animais/:id` | Excluir animal com token |
| POST | `/api/usuarios` | Cadastrar usuário |
| POST | `/api/login` | Autenticar usuário |

## Segurança

As senhas são armazenadas usando hash com bcrypt. As rotas de cadastro, edição e exclusão de animais exigem um token JWT válido.

Para executar a aplicação em produção, configure uma chave JWT segura por variável de ambiente e utilize HTTPS.

## Projeto acadêmico

Projeto desenvolvido para demonstrar conhecimentos de frontend, backend, banco de dados, APIs REST, autenticação, testes automatizados e versionamento com Git.
