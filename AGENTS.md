# Nosso Novo Lar

Site interativo e afetivo que celebra o novo lar de **Iris**, **Denis** e sua gata **Magenta**.

## Stack e Convenções

- **Framework e UI:** Next.js (App Router em `app/`) com React em JavaScript (`.jsx`).
- **Estilização:** CSS puro, usando variáveis CSS, design responsivo e respeito a `prefers-reduced-motion`.
- **Tipografia:** Google Fonts via `next/font/google`.
- **Assets estáticos:** armazenados em `public/`.
- **Persistência:** no cliente via `localStorage`.
- **Acessibilidade:** manter navegação por teclado, gerenciamento de foco e anúncios `aria-live` em interações dinâmicas.

## Regras de Testes

- **Cobertura E2E obrigatória para todas as rotas:** toda rota da aplicação (páginas e endpoints de API em `app/`) deve ter um teste E2E em `tests/`.
- **Ambiente real (sem mocks de infraestrutura):** os testes E2E devem acessar o servidor Next.js real e o banco de dados PostgreSQL real (não mockar respostas HTTP do servidor nem o banco de dados).

## Comandos

```bash
npm run services:up  # Sobe o banco PostgreSQL local no Docker
npm run dev          # Inicia o servidor de desenvolvimento
npm run build        # Gera o build de produção
npm run start        # Inicia o servidor de produção
npm test             # Gera o build e executa os testes E2E com Vitest
```
