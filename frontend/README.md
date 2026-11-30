# ESPFOR — Frontend (fundação técnica)

Aplicação de demonstração em React, TypeScript, Vite e Tailwind. Não existe API real neste estágio. Nunca use CPF, documentos, senhas ou dados reais. A autenticação e as permissões são apenas simulações de interface.

## Ambiente

- Node.js 22 LTS, versão 22.12 ou superior (o lockfile original contém Vite 8.3.8 e plugin React 6.3.0, ambos exigem `^20.19.0 || >=22.12.0`). Recomenda-se uma versão 22 atualizada; `.nvmrc` contém 22.16.0, versão usada nos testes locais.
- npm incluído no Node.
- Comandos abaixo executados em `frontend/`.

### Primeira execução desta entrega (obrigatória)

O acesso ao registro do npm estava indisponível durante a preparação. O package.json já declara as novas dependências, mas o lockfile fornecido mantém a árvore original. **Não rode npm ci antes de atualizar o lockfile uma vez.**

```bash
npm install
npm run format
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm run dev
```

Abra a URL apresentada pelo Vite. Versione `package.json` e o `package-lock.json` atualizado. Para clones posteriores, inclusive CI, utilize `npm ci` seguido de `npm run check`. Não delete o lockfile. Não versione `node_modules`, `dist`, `coverage` ou `.env`.

### Contas demonstrativas

| Perfil | E-mail |
|---|---|
| Coordenador | coordenador@espfor.demo |
| Secretaria | secretaria@espfor.demo |
| Professor | professor@espfor.demo |
| Aluno | aluno@espfor.demo |
| Palestrante | palestrante@espfor.demo |
| Administrador | administrador@espfor.demo |

Qualquer senha não vazia, somente na demonstração. `facilitador@espfor.demo` é um alias de compatibilidade; o palestrante utiliza a fixture Lívia Andrade. Cadastros legados aprovados também podem entrar; não há verificação de senha real. A sessão fica em `sessionStorage` e não contém senha. Sair limpa a sessão. A terminologia interna `Facilitador` foi mantida por compatibilidade, embora a rota pública use `palestrante`.

## Modo mock

Acesse **Meu perfil → Ambiente de demonstração**. Escolha Normal, Vazio ou Falha e abra Projetos ou Cursos. Os repositórios assíncronos têm atraso de 200 ms; a falha simulada não grava. O reset restaura a demonstração, limpa preferências e arquivos locais (IndexedDB) e encerra a sessão. Use exclusivamente dados fictícios; não envie CPF ou documentos reais.

Cursos, projetos e inscrições usam serviços assíncronos. O armazenamento versionado também persiste as coleções legadas por meio de comandos de compatibilidade. Arquivos novos de fluxos migrados são armazenados em IndexedDB; arquivos de fixtures antigas podem não possuir conteúdo binário. Alguns fluxos ainda leem a fachada legada, utilizam nomes como vínculos ou comandos síncronos. Novas funcionalidades devem consumir serviços tipados e evitar essa fachada. A autorização mock não substitui a autorização do backend.

## Scripts

- `npm run dev`: servidor local.
- `npm run build`: build de produção.
- `npm run typecheck`: TypeScript sem emissão.
- `npm run lint`: ESLint e regras de hooks.
- `npm run format`: aplica Prettier; `npm run format:check` verifica.
- `npm test`: testes Vitest dos repositórios e permissões.
- `npm run test:smoke`: onze testes nativos no Node 22, sem dependências externas.
- `npm run check`: typecheck, lint, format, verificação de imports, testes e build.

A hospedagem SPA deve redirecionar URLs que não correspondam a arquivos para `index.html`, permitindo refresh em `/app/...`. O Vite dev faz isso automaticamente.

## Arquitetura

`src/app` contém composição, layout, navegação, permissões e providers. `src/shared` possui UI, utilitários e tipos compartilhados. `src/features` contém páginas separadas por funcionalidades. `src/mocks` contém fixtures, armazenamento versionado e adaptadores assíncronos. Novas funcionalidades devem consumir interfaces de serviço, nunca importar a fixture diretamente. Os módulos antigos ainda estão sendo migrados. Consulte GUIA_FINALIZACAO_BASE.md da atualização para detalhes e pendências.
