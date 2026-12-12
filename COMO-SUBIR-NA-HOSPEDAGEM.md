# Como subir este projeto na hospedagem

Esta pasta (**para-hospedagem**) reúne apenas os arquivos necessários para colocar o **Fígado Magro app** no ar em produção (sem caches locais, sem `node_modules` do Windows, sem arquivos de teste e sem chaves secretas expostas).

## 1. Sempre que você editar o app localmente

Antes de enviar uma atualização para a hospedagem, execute na pasta raiz do projeto:

```sh
npm run preparar-hospedagem
```

Esse comando sincroniza automaticamente todo o código em `src/`, o schema do banco em `prisma/`, os arquivos em `public/`, os e-books PDF em `storage/ebooks/`, as dependências e as configurações para dentro desta pasta `para-hospedagem/`.

---

## 2. O que subir para a hospedagem

Envie **todo o conteúdo desta pasta `para-hospedagem/`** para o seu servidor (Node.js 20+, VPS, Coolify, Easypanel, Railway, Render, Hostinger Cloud/VPS ou painel Node.js) ou para o repositório conectado à hospedagem.

Os 8 PDFs já vão juntos em `storage/ebooks/`.

---

## 3. Variáveis de ambiente obrigatórias no servidor

No painel da hospedagem (ou criando um arquivo `.env` dentro da pasta no servidor usando `.env.example` como modelo), configure:

```env
AUTH_ENABLED="true"
DATABASE_URL="mysql://USUARIO:SENHA@HOST:3306/NOME_DO_BANCO"
APP_URL="https://seudominio.com.br"
OPENAI_API_KEY="sua-chave-da-openai"
OPENAI_MODEL="gpt-6-luna"
```

Se quiser envio real de e-mail na recuperação de senha, preencha também `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` e `SMTP_FROM`.

---

## 4. Comandos de instalação e inicialização no servidor

1. Instalar dependências e gerar o cliente do Prisma:
   ```sh
   npm install
   ```
2. Criar/atualizar as tabelas no MySQL da hospedagem (execute após configurar `DATABASE_URL`):
   ```sh
   npx prisma db push
   ```
3. Gerar o build de produção:
   ```sh
   npm run build
   ```
4. Iniciar o site em produção:
   ```sh
   npm run start
   ```

> Se a sua hospedagem usa Docker (Coolify, Easypanel, VPS com Docker), o `Dockerfile` já incluído nesta pasta executa instalação, `prisma generate`, `next build` e inicia automaticamente; basta lembrar de configurar as variáveis de ambiente e rodar `npx prisma db push` na primeira vez para criar as tabelas no MySQL.
