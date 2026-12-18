# ERP V2 — Frontend

Frontend modular para o ERP, desenvolvido com React 19, Vite e TypeScript.

## Tecnologias
- React 19 + TypeScript + Vite
- React Router DOM
- Lucide React
- React Toastify
- Axios
- Highcharts + highcharts-react-official

## Executar
1. Instale Node.js 22 ou superior.
2. Extraia o projeto e entre na pasta `erp-v2`.
3. Execute `npm install`.
4. Copie `.env.example` para `.env` e ajuste `VITE_API_URL` para a URL da API Spring Boot.
5. Execute `npm run dev`.
6. Para validar a compilação: `npm run build`.

## Estrutura
```text
src/
├── components/   # Componentes reutilizáveis e layout
├── hooks/        # Hooks de estado e regras de interface
├── layouts/      # Estrutura visual compartilhada
├── pages/        # Páginas agrupadas por módulo
├── routes/       # Rotas da aplicação
├── services/     # Cliente Axios e comunicação com API
├── styles/       # Estilos globais e tokens visuais
├── types/        # Tipos e contratos TypeScript
└── main.tsx
```

## Integração com a API
O cliente Axios está centralizado em `src/services/api.ts`. O token JWT, quando existir, é enviado no cabeçalho `Authorization: Bearer ...`, lido de `sessionStorage` na chave `erp_v2_token`.

Os serviços de produtos e categorias usam endpoints REST ilustrativos (`/produtos` e `/categorias`). Ajuste os caminhos e os DTOs conforme os contratos reais da API Spring Boot.

O Dashboard usa dados demonstrativos em `dashboardService.ts` até que os endpoints reais de indicadores e movimentações sejam definidos. Os gráficos já são renderizados pelo Highcharts.

A ação de excluir produto chama `DELETE /produtos/{id}` e pressupõe que o backend execute exclusão lógica (`ativo=false`). O frontend não apaga registros diretamente do banco.
