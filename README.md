# Encurtador de URL

Projeto com backend em Node.js/Express e frontend estático em HTML/CSS/JS.

## Backend

Pré-requisitos:

- Node.js 18+
- Uma instância MongoDB acessível (local ou remota)

Variáveis de ambiente:

- `MONGO_URL` (obrigatória) — string de conexão do MongoDB
- `PORT` (opcional) — porta do servidor, padrão 3000

Como iniciar:

1. Entre na pasta `backend` e instale dependências
2. Defina `MONGO_URL`
3. Inicie o servidor

```bash
cd backend
npm install
export MONGO_URL="mongodb://localhost:27017/encurtador" # ajuste conforme seu ambiente
npm run start
```

Caso veja erro de "Cannot use import statement outside a module", adicione `"type": "module"` no `package.json` do backend ou use Node 18+ com ESM habilitado.

O backend deve iniciar em `http://localhost:3000` (ou na porta definida por `PORT`).

## Frontend

Arquivos estáticos na pasta `frontend`:

- `index.html`
- `style.css`
- `app.js`

Abra o arquivo `frontend/index.html` no navegador. Por padrão, o frontend chama a API em `http://localhost:3000`.

Dicas:

- Para usar outra base de API, preencha o campo “Base da API” nas configurações do formulário ou abra a página com query string, por exemplo:
  - `index.html?api=http://192.168.0.10:3000`

## Fluxo da API

- POST `/api/shorten` — body `{ originalUrl: string }` → resposta `{ originalUrl, shortUrl }`
- GET `/:shortUrl` — redireciona para a URL original

CORS: O backend já usa `cors()` então o frontend estático consegue chamar a API diretamente.

## Problemas comuns

- 404 ao abrir o link encurtado: verifique se o `shortUrl` existe no banco.
- Erro de conexão na API: confirme `MONGO_URL` e se a porta (`PORT`) está liberada/firewall.
- CORS: o projeto utiliza `cors` no Express, certifique-se de que o backend está rodando.

---

Licença: MIT
