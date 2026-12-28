# Hotel Manager — Frontend

Aplicação web para a gestão de hospedagens. A interface reúne a consulta de quartos e ocupações, o cadastro e a busca de clientes e ferramentas administrativas para acompanhar indicadores e manter quartos e tarifas.

### Você pode acompanhar também a aplicação em produção [AQUI.](https://hi-react-topaz.vercel.app/)

 (Acesse a area de [ajuda](https://hi-react-topaz.vercel.app/help-page) para opções contato com duvidas ou sugestões)

## Funcionalidades

- Visão geral dos quartos, com detalhes de cada unidade.
- Quadro mensal de ocupação, com seleção de mês e indicação de dias livres ou ocupados.
- Cadastro de clientes e consulta de clientes por nome, CPF ou CNPJ.
- Login, área da conta e atualização da imagem de perfil.
- Área administrativa protegida, com indicadores, gráficos e gestão de quartos.
- Cadastro de funcionários e atualização dos preços das diárias por quantidade de hóspedes.
- Interface adaptável a dispositivos móveis e suporte a temas.

## Tecnologias

- React 19 e TypeScript
- Vite
- Tailwind CSS 4 e componentes shadcn/ui
- React Router para navegação
- TanStack Query para consultas e cache de dados
- Axios para comunicação com a API
- React Hook Form e Zod para formulários e validação
- Vitest, Testing Library e jsdom para testes

## Requisitos

- [Docker](https://docker.com) e Docker Compose instalados.
- API do sistema disponível para as operações que dependem do servidor.

## Como executar

A execução do projeto é feita de forma independente via Docker Compose.

1. Na raiz deste repositório, construa a imagem e inicie o contêiner:

   ```bash
   docker compose up -d --build
   ```

2. Opcionalmente, configure a URL da API em um arquivo `.env.local` na raiz:

   ```env
   VITE_API_URL=http://localhost:8080/api/v1
   ```

   Se essa variável não for definida, a aplicação usa `http://localhost:8080/api/v1`.

3. Acesse a aplicação no navegador em [http://localhost:3000](http://localhost:3000)
> Por padrão, o Docker Compose compila a aplicação apontando as requisições da API para `/api/v1` (via proxy do Nginx) ou para a URL definida no argumento `VITE_API_URL` do `docker-compose.yaml`.


### Comandos úteis

| Comando | Descrição |
| --- | --- |
| `docker compose up -d --build` | Constrói a imagem e inicia o contêiner em segundo plano. |
| `docker compose down` | Para e remove o contêiner da aplicação. |
| `docker compose logs -f frontend` | Acompanha os logs da aplicação. |

## Estrutura do projeto

```text
src/
├── components/   # Componentes reutilizáveis e áreas da aplicação
├── context/      # Contextos React, incluindo autenticação
├── hooks/        # Hooks de estado, formulários e consultas
├── pages/        # Páginas e rotas da aplicação
├── schemas/      # Esquemas de validação com Zod
├── service/      # Comunicação com a API
├── types/        # Tipos TypeScript
├── App.tsx       # Rotas principais
└── main.tsx      # Inicialização da aplicação
```

## API e autenticação

As chamadas HTTP são centralizadas em `src/service/axiosService.ts`. e utilizam a variável `VITE_API_URL` definida no momento do build. O fluxo de autenticação utiliza token de acesso e renovação de sessão por cookie; as operações administrativas exigem autenticação.

O repositório do backend está em [github.com/Dutkercz/hi_spring](https://github.com/Dutkercz/hi_spring). Consulte o README desse repositório para ver o passo a passo de configuração e execução do backend.

> Variáveis `VITE_*` são incluídas no bundle do navegador. Não coloque senhas, chaves privadas ou outros segredos nelas.
