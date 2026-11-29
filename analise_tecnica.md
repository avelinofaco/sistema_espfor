# ESPFOR | Backlog Frontend

**Documento de trabalho — revisão 1 • 29/11/2026**  
**Escopo:** Frontend React + TypeScript + Tailwind, sem backend.  
**Base:** Requisitos do Protótipo ESPFOR.pdf (6 páginas) e sistema_espfor.zip (frontend/src).

## Como usar
- Cada task possui ID único, objetivo, diagnóstico, escopo técnico, critérios de aceite, dependências e referências visuais. Distribua o arquivo individual em `tasks/` para o responsável ou importe `backlog.csv` (UTF-8; mapeie as colunas no seu gerenciador).
- Abra `design_telas.html` no navegador. Cada Sxx possui navegação direta por hash (ex.: `design_telas.html#S09`). O guia é uma referência visual estática/interativa de apresentação, não um frontend implementado.
- As prioridades são propostas: **P0** = fundação ou fluxo crítico; **P1** = requisito funcional importante. P1 continua obrigatório para o escopo completo; não significa opcional.
- Não atribuí responsáveis, datas ou pontos: dependem da capacidade da equipe. Status inicial das tasks: A fazer. Os textos de aceite são entregas esperadas, não afirmações de que já funcionam.
- Os campos e restrições não definidos no PDF são propostas de UX/implementação, não regras oficiais. Valide-os com a equipe e a ESPFOR (ver `analise_tecnica.md`).

## Definition of Done — vale para todas as tasks
- [ ] Código em branch `feature/<ID>-<descricao>` ou `fix/<ID>-<descricao>`, PR com descrição, ID da task, screenshots desktop/mobile e passos para testar.
- [ ] Fluxo testável com fixtures fictícias, sem dependência da API; chamadas passam pelo serviço tipado; nenhum acesso direto a arrays globais mutáveis; dados e IDs consistentes.
- [ ] Critérios de aceite positivos e negativos conferidos; loading, vazio, erro e feedback de sucesso aplicados quando pertinente; layout e permissões por perfil conferidos.
- [ ] Sem uso de dados pessoais reais, senhas em logs/DOM/storage ou arquivos oficiais falsos; PDFs demo identificados como demonstração.
- [ ] Typecheck, lint, testes relevantes e build verde após instalação limpa; outra pessoa revisou o PR. Documentar pendências ou mudanças de regra antes de marcar concluído.

## Ordem sugerida
Primeiro unificar domínio, persistência mock e contratos (BASE); depois fechar o login e os fluxos de negócio. A execução pode ser paralela quando o contrato da feature dependente estiver definido. As ondas abaixo representam a ordem topológica estrita para aceite integrado, não uma duração de sprint.
- **Onda 1:** BASE-01
- **Onda 2:** BASE-02
- **Onda 3:** BASE-03, BASE-05
- **Onda 4:** BASE-04
- **Onda 5:** AUTH-01
- **Onda 6:** AUTH-04, COORD-01, COORD-02, ALU-04, COM-01, ADM-01, ADM-02, ADM-03
- **Onda 7:** AUTH-02, COORD-03, COORD-05, SEC-03
- **Onda 8:** AUTH-03, COORD-06, ALU-02
- **Onda 9:** ALU-05, SEC-01, SEC-04
- **Onda 10:** COORD-04, ALU-01, ALU-07, SEC-05, SEC-07
- **Onda 11:** ALU-08, PROF-01, PROF-02, PROF-03, SEC-06, PAL-01
- **Onda 12:** ALU-03, ALU-06, ALU-09, SEC-02, PAL-02, PAL-03, ADM-04, ADM-05
- **Onda 13:** QA-01

## Índice de tarefas

| ID | Tarefa | Tipo | Prioridade | Dependências | Tela |
|---|---|---|---|---|---|
| BASE-01 | Padronizar ambiente, scripts e qualidade | Correção | P0 | — | — |
| BASE-02 | Organizar arquitetura por módulos e componentes | Refatoração | P0 | BASE-01 | S01 |
| BASE-03 | Centralizar modelo de domínio e camada mock | Refatoração | P0 | BASE-01, BASE-02 | — |
| BASE-04 | Rotas, layout responsivo e controle de acesso | Correção | P0 | BASE-02, BASE-03 | S01, S02 |
| BASE-05 | Design system, formulários e estados de interface | Refatoração | P0 | BASE-02 | S01, S02 |
| AUTH-01 | Login mock por identidade e perfil | Correção | P0 | BASE-03, BASE-04, BASE-05 | S03 |
| AUTH-02 | Cadastro público e acompanhamento de aprovação | Correção | P0 | AUTH-01, BASE-05, ADM-03 | S04 |
| AUTH-03 | Aprovação e recusa de cadastros | Correção | P0 | AUTH-02, BASE-03 | S05 |
| AUTH-04 | Configurações de perfil do professor e palestrante | Correção | P1 | AUTH-01, BASE-05 | S06 |
| COORD-01 | Dashboard do coordenador | Correção | P1 | BASE-03, BASE-04, AUTH-01 | S07 |
| COORD-02 | Listar, cadastrar e editar projetos | Correção | P1 | BASE-03, BASE-05, AUTH-01 | S08 |
| COORD-03 | Gerenciar cursos e período de inscrição | Correção | P0 | COORD-02, BASE-03 | S09 |
| COORD-04 | Criar, consultar e gerenciar turmas | Correção | P0 | COORD-03, SEC-01 | S10 |
| COORD-05 | Validar identificação dos alunos | Correção | P1 | ALU-04, AUTH-01 | S11 |
| COORD-06 | Relatórios operacionais e downloads | Correção | P1 | BASE-03, BASE-05, COORD-03 | S12 |
| ALU-01 | Dashboard do aluno e avisos de palestras | Correção | P1 | BASE-03, AUTH-01, ALU-02, SEC-04 | S13 |
| ALU-02 | Catálogo e solicitação de inscrição em cursos | Correção | P0 | COORD-03, AUTH-01 | S14 |
| ALU-03 | Consultar frequência e notas por curso | Correção | P1 | PROF-01, PROF-02, ALU-02 | S15 |
| ALU-04 | Enviar documentos de identificação | Correção | P1 | BASE-03, BASE-05, AUTH-01 | S16 |
| ALU-05 | Solicitar declarações e certificados acadêmicos | Correção | P1 | ALU-02, BASE-03, BASE-05 | S17 |
| ALU-06 | Consultar e baixar materiais dos cursos | Correção | P1 | PROF-03, ALU-02 | S18 |
| ALU-07 | Inscrição rápida em palestra | Correção | P1 | SEC-04, AUTH-01, ADM-03 | S19 |
| ALU-08 | Registrar presença em palestra via PIN | Correção | P1 | ALU-07, SEC-05 | S20 |
| ALU-09 | Acessar certificados de palestras emitidos | Correção | P1 | SEC-06, ALU-08 | S21 |
| PROF-01 | Registro de frequência por curso e turma | Correção | P0 | COORD-04, AUTH-01, BASE-03 | S22 |
| PROF-02 | Lançamento de notas por tipo de avaliação | Correção | P0 | COORD-04, ADM-03, BASE-03 | S23 |
| PROF-03 | Publicar materiais por curso e turma | Correção | P1 | COORD-04, BASE-03, BASE-05 | S24 |
| SEC-01 | Aprovar ou recusar inscrições em cursos | Correção | P0 | ALU-02, BASE-03, AUTH-01 | S25 |
| SEC-02 | Analisar pedidos e emitir documentos acadêmicos | Correção | P1 | ALU-05, COORD-05, PROF-01, PROF-02, SEC-03 | S26 |
| SEC-03 | Cadastrar e gerenciar modelos de documentos oficiais | Correção | P1 | ADM-02, BASE-03, BASE-05 | S27 |
| SEC-04 | Cadastrar, vincular e divulgar palestras | Correção | P0 | AUTH-03, BASE-03, BASE-05 | S28 |
| SEC-05 | Gerenciar PIN e validar presença de palestras | Correção | P1 | SEC-04, BASE-03 | S29 |
| SEC-06 | Emitir e enviar certificados de palestras | Correção | P1 | SEC-05, SEC-03, BASE-03 | S30 |
| SEC-07 | Enviar lembretes e simular lembretes automáticos | Correção | P1 | SEC-04, BASE-03, AUTH-01 | S31 |
| COM-01 | Central de notificações e sininho | Correção | P1 | BASE-03, BASE-04, AUTH-01 | S32 |
| PAL-01 | Dashboard e consulta de minhas palestras | Correção | P1 | SEC-04, AUTH-01, ALU-07 | S33 |
| PAL-02 | Anexar e gerenciar materiais de palestras | Correção | P1 | PAL-01, BASE-03, BASE-05 | S34 |
| PAL-03 | Certificados do palestrante | Correção | P1 | SEC-06, PAL-01, COM-01 | S35 |
| ADM-01 | Gerenciar usuários e acessos de todos os perfis | Correção | P0 | AUTH-01, BASE-03, BASE-05 | S36 |
| ADM-02 | Configurar parâmetros institucionais | Implementação | P1 | BASE-03, BASE-05, AUTH-01 | S37 |
| ADM-03 | CRUD de tabelas auxiliares | Implementação | P0 | BASE-03, BASE-05, AUTH-01 | S38 |
| ADM-04 | Logs de auditoria mockados | Correção | P1 | BASE-03, AUTH-03, COORD-05, SEC-06, ADM-01 | S39 |
| ADM-05 | Dashboard e relatórios gerenciais consolidados | Correção | P1 | COORD-06, SEC-06, BASE-03 | S40 |
| QA-01 | Teste de integração dos fluxos e aceite do frontend | Teste | P0 | BASE-01, BASE-04, COM-01, ADM-05, PAL-03, SEC-02, ALU-06, ALU-09 | — |

---

# Fundação técnica

## [BASE-01] Padronizar ambiente, scripts e qualidade

**Área:** Fundação técnica  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Transversal  
**Arquivos relacionados (atual):** `package.json; tsconfig.json; ZIP`  
**Dependências:** Nenhuma  
**Design:** Não se aplica (infraestrutura/testes).

### Contexto / problema
O typecheck passou; o build com dependências Windows não executou no Linux. Não há scripts de lint/test/typecheck.

### O que implementar
- Documentar Node compatível com Vite 8 (validar engines), npm ci, npm run dev e build
- manter lockfile, excluir node_modules/dist/.env do Git e do ZIP
- adicionar scripts typecheck, lint (ESLint + React Hooks), format:check e test
- configurar CI para instalação limpa, typecheck, lint, testes e build.

### Critérios de aceite
- [ ] Clone limpo instala em Windows e Linux
- [ ] CI bloqueia erro de tipagem/teste/build
- [ ] README explica contas demo e modo mock
- [ ] nenhum segredo ou dependência instalada versionado.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [BASE-02] Organizar arquitetura por módulos e componentes

**Área:** Fundação técnica  
**Prioridade:** P0 • **Tipo:** Refatoração • **Status:** A fazer  
**Requisito / fonte:** Transversal  
**Arquivos relacionados (atual):** `App.tsx; Gestao.tsx; Documentos.tsx; index.css`  
**Dependências:** BASE-01  
**Design:** [S01](design_telas.html#S01)

### Contexto / problema
Gestao tem 2049 linhas, Documentos 1581; App concentra layout e páginas.

### O que implementar
- Separar app (providers, router, layout), shared (UI, utils, tipos comuns), features (auth, users, projects, courses, classes, enrollment, attendance, grades, documents, materials, lectures, reports, settings), mocks
- mover cada fluxo de Gestao/Documentos para módulo próprio
- criar Button, Input, Select, Modal, DataTable, Badge, PageHeading, EmptyState, Toast e FilePicker reutilizáveis
- fazer migração incremental e preservar visual.

### Critérios de aceite
- [ ] Cada feature tem página, componentes, serviços e tipos próprios
- [ ] nenhum import circular
- [ ] componentes compartilhados não importam mocks
- [ ] telas antigas permanecem navegáveis
- [ ] PRs menores e sem alteração funcional involuntária.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [BASE-03] Centralizar modelo de domínio e camada mock

**Área:** Fundação técnica  
**Prioridade:** P0 • **Tipo:** Refatoração • **Status:** A fazer  
**Requisito / fonte:** Transversal  
**Arquivos relacionados (atual):** `mockData.ts; types/index.ts; helpers.ts`  
**Dependências:** BASE-01, BASE-02  
**Design:** Não se aplica (infraestrutura/testes).

### Contexto / problema
Arrays globais mutáveis, estados locais duplicados, vínculos por nome e Date.now; projeto novo só fica em estado local.

### O que implementar
- Criar IDs estáveis e relacionamentos userId/courseId/classId/projectId/lectureId
- normalizar status e datas ISO, capacidade numérica
- implementar repositórios assíncronos tipados por feature (list/get/create/update/approve etc.) com retorno DTO
- Context + reducer ou TanStack Query + serviços (escolher uma abordagem)
- fixture versionada, persistência demo em localStorage apenas dados fictícios, arquivos em IndexedDB ou fixtures
- reset demo
- simular latência, vazio e falha
- separar adaptador mock do HTTP futuro.

### Critérios de aceite
- [ ] Criar curso e vê-lo após troca de perfil e refresh
- [ ] não há push/splice direto nas páginas
- [ ] IDs de homônimos distintos
- [ ] falhas simuladas não alteram estado
- [ ] trocar adaptador não exige reescrever telas.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [BASE-04] Rotas, layout responsivo e controle de acesso

**Área:** Fundação técnica  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Transversal  
**Arquivos relacionados (atual):** `App.tsx; Sidebar.tsx`  
**Dependências:** BASE-02, BASE-03  
**Design:** [S01](design_telas.html#S01), [S02](design_telas.html#S02)

### Contexto / problema
activeView em useState, menu filtra itens mas renderPage não aplica guarda uniforme.

### O que implementar
- Instalar React Router
- criar layout público/privado, rotas /login, /cadastro, /app/:perfil/...
- mapear permissões em fonte única para menu, rota e ação
- fallback 403/404
- logout limpa sessão, retorno após refresh e navegação voltar/avançar
- sidebar recolhível, topbar, breadcrumbs
- retirar busca global sem ação ou implementar busca restrita em task separada.

### Critérios de aceite
- [ ] URL direta de administrador não abre como aluno
- [ ] secretaria vê projetos sem ações de escrita
- [ ] refresh mantém rota autorizada
- [ ] 320/768/1440 px sem overflow global
- [ ] acesso mock não é segurança real.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [BASE-05] Design system, formulários e estados de interface

**Área:** Fundação técnica  
**Prioridade:** P0 • **Tipo:** Refatoração • **Status:** A fazer  
**Requisito / fonte:** Transversal  
**Arquivos relacionados (atual):** `index.css; componentes atuais`  
**Dependências:** BASE-02  
**Design:** [S01](design_telas.html#S01), [S02](design_telas.html#S02)

### Contexto / problema
Tokens úteis mas há controles com textos muito pequenos, estilos e modais repetidos.

### O que implementar
- Preservar azul-escuro, laranja e teal
- definir tokens de contraste, espaço, tamanhos e status
- usar HTML semântico, label ligado a input, foco visível, aria-live, modal com foco/ESC e retorno
- React Hook Form + Zod opcionais para validação compartilhada
- loading, erro com tentar novamente, vazio, confirmação e sucesso
- tabelas com scroll local ou cards mobile.

### Critérios de aceite
- [ ] Navegação teclado completa
- [ ] texto normal 14–16px
- [ ] contraste WCAG AA verificado
- [ ] erro por campo e sem depender só da cor
- [ ] ações assíncronas desabilitam duplo envio
- [ ] componentes reutilizados.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

# Autenticação e perfil

## [AUTH-01] Login mock por identidade e perfil

**Área:** Autenticação e perfil  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Todos; p.1, p.5, p.6  
**Arquivos relacionados (atual):** `Login.tsx; mockData.ts; types/index.ts`  
**Dependências:** BASE-03, BASE-04, BASE-05  
**Design:** [S03](design_telas.html#S03)

### Contexto / problema
Perfis deduzidos por substring; palestrante@espfor.demo cai como aluno; promessa de CPF não corresponde à busca.

### O que implementar
- Criar seis contas seed exatas (cinco do PDF e admin demo proposto)
- usar lookup por email/CPF se suportado, sem inferir papel
- permitir senha demo não vazia conforme PDF, só modo mock
- usar userId e status
- mensagens para desconhecido, pendente, recusado, bloqueado
- não persistir senha
- renomear Facilitador para Palestrante em domínio, telas e seeds.

### Critérios de aceite
- [ ] Cada conta entra no perfil correto
- [ ] desconhecido não entra
- [ ] pendente/recusado/bloqueado não entra
- [ ] trocar nome não muda papel
- [ ] login e logout consistentes.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [AUTH-02] Cadastro público e acompanhamento de aprovação

**Área:** Autenticação e perfil  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.1; Palestrante p.5; Coordenador p.3  
**Arquivos relacionados (atual):** `Register.tsx; Login.tsx`  
**Dependências:** AUTH-01, BASE-05, ADM-03  
**Design:** [S04](design_telas.html#S04)

### Contexto / problema
Cadastro gera pendência em array; dados e aprovações precisam ser centralizados.

### O que implementar
- Permitir cadastro público de Aluno, Professor e Palestrante
- nome, email, CPF, unidade/setor, categoria profissional e senha demo conforme formulário acordado
- validação CPF/email e duplicidade
- exibir protocolo e status de análise
- bloquear contas institucionais no cadastro público
- usar listas auxiliares
- preservar motivo de recusa.

### Critérios de aceite
- [ ] Novo cadastro aparece na fila
- [ ] não entra até aprovação
- [ ] rejeição mostra motivo
- [ ] email/CPF duplicado rejeitado
- [ ] sem acesso público a papéis internos.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [AUTH-03] Aprovação e recusa de cadastros

**Área:** Autenticação e perfil  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Coordenador p.3; Aluno p.1; Palestrante p.5  
**Arquivos relacionados (atual):** `Gestao.tsx StudentsPage`  
**Dependências:** AUTH-02, BASE-03  
**Design:** [S05](design_telas.html#S05)

### Contexto / problema
StudentsPage não recebe perfil e permite decisões em todos os cadastros; não registra motivo de recusa.

### O que implementar
- Listar solicitações com pesquisa, filtros perfil/status e detalhe
- coordenador aprova aluno/professor/palestrante
- secretaria aprova aluno (regra explícita p.1
- confirmar recusa)
- motivo obrigatório ao recusar como proposta
- gravar decisão, ator, data, notificação mock e auditoria
- manter bloqueio de duplo processamento.

### Critérios de aceite
- [ ] Aprovação libera login, recusa bloqueia e mostra motivo
- [ ] secretaria não aprova professor/palestrante
- [ ] histórico e notificações refletem ação após refresh.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [AUTH-04] Configurações de perfil do professor e palestrante

**Área:** Autenticação e perfil  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Professor p.3; Palestrante p.6  
**Arquivos relacionados (atual):** `Gestao.tsx SettingsPage`  
**Dependências:** AUTH-01, BASE-05  
**Design:** [S06](design_telas.html#S06)

### Contexto / problema
Tela compartilhada existe; persistência e integração incompletas.

### O que implementar
- Criar formulário de nome, contato, foto opcional e dados profissionais editáveis conforme regra aprovada
- exibir email/CPF/perfil como protegidos quando necessário
- salvar pelo serviço, cancelar alterações
- senha/redefinição apenas simulada, sem armazenar credencial
- manter atualização no cabeçalho.

### Critérios de aceite
- [ ] Professor e palestrante editam apenas o próprio perfil
- [ ] mudanças persistem e cabeçalho atualiza
- [ ] erro não perde dados
- [ ] não permite trocar papel.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

# Coordenação e consulta compartilhada

## [COORD-01] Dashboard do coordenador

**Área:** Coordenação e consulta compartilhada  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Coordenador p.2  
**Arquivos relacionados (atual):** `VisaoGeralPerfil.tsx; roleOverview`  
**Dependências:** BASE-03, BASE-04, AUTH-01  
**Design:** [S07](design_telas.html#S07)

### Contexto / problema
Indicadores usam valores de demonstração.

### O que implementar
- Derivar cards de cursos, projetos, turmas, alunos e pendências a partir de seletores
- atalhos para filas de cadastro/documentos
- período se aplicável
- manter estados vazio, loading e falha
- remover métricas sem fonte ou rotular exemplo.

### Critérios de aceite
- [ ] Criar curso atualiza contagem
- [ ] aprovar cadastro reduz pendências
- [ ] atalhos abrem telas autorizadas
- [ ] valores coerentes com registros.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [COORD-02] Listar, cadastrar e editar projetos

**Área:** Coordenação e consulta compartilhada  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Coordenador p.2; Secretaria p.3  
**Arquivos relacionados (atual):** `Projetos.tsx`  
**Dependências:** BASE-03, BASE-05, AUTH-01  
**Design:** [S08](design_telas.html#S08)

### Contexto / problema
Criação/edição local não sincroniza fonte global.

### O que implementar
- Lista com busca/status
- formulário nome, responsável, descrição, início/fim, cursos vinculados
- datas coerentes, IDs e status derivados
- editar e vincular/desvincular cursos pelo serviço
- confirmar alteração de vínculo
- secretaria consulta lista/detalhe sem botões de escrita.

### Critérios de aceite
- [ ] Projeto salvo aparece na listagem de secretaria e no seletor de curso após refresh
- [ ] curso vinculado não duplica
- [ ] datas inválidas rejeitadas
- [ ] editar mantém ID.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [COORD-03] Gerenciar cursos e período de inscrição

**Área:** Coordenação e consulta compartilhada  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Coordenador p.2–3; Secretaria p.4  
**Arquivos relacionados (atual):** `Cursos.tsx; CursosAluno.tsx`  
**Dependências:** COORD-02, BASE-03  
**Design:** [S09](design_telas.html#S09)

### Contexto / problema
Formulários existem; números e relações inconsistentes entre catálogos.

### O que implementar
- Listar, cadastrar e editar nome, carga horária, vagas, descrição de catálogo, início/fim, dias/horários, vínculo opcional a projeto
- selecionar projeto obrigatório quando vinculado
- configurar início/fim de inscrições
- detalhe com turmas e CTA adicionar turma
- sincronizar catálogo e consulta da secretaria
- evitar capacidade menor que inscritos aprovados.

### Critérios de aceite
- [ ] Novo curso aparece no catálogo
- [ ] janela fechada bloqueia solicitação
- [ ] projeto opcional funciona
- [ ] edição preserva vínculo
- [ ] secretaria não cria/edita.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [COORD-04] Criar, consultar e gerenciar turmas

**Área:** Coordenação e consulta compartilhada  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Coordenador p.3; Secretaria p.4  
**Arquivos relacionados (atual):** `Turmas.tsx; types/index.ts`  
**Dependências:** COORD-03, SEC-01  
**Design:** [S10](design_telas.html#S10)

### Contexto / problema
Limite usado no slice, mas não salvo em newClass; inclusão manual por nome. A tela também permite inclusão pela Secretaria, embora o PDF só atribua consulta a esse perfil.

### O que implementar
- Listar por curso, detalhe de turma e roster
- criar nome, curso associado, dias, horários, sala/ambiente, início/fim, limite persistido
- carregar candidatos aprovados e ainda não alocados (política proposta)
- selecionar até limite, incluir por ID
- mostrar ocupação e vagas restantes
- secretaria somente consulta.

### Critérios de aceite
- [ ] Curso com 5 aprovados e limite 3 gera até 3 matrículas na turma, mostra restantes
- [ ] inclusão na turma lotada bloqueada
- [ ] não permite aluno não aprovado/duplicado
- [ ] secretaria sem edição.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [COORD-05] Validar identificação dos alunos

**Área:** Coordenação e consulta compartilhada  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Coordenador p.3; Secretaria p.4  
**Arquivos relacionados (atual):** `Documentos.tsx SecretaryDocumentsPage`  
**Dependências:** ALU-04, AUTH-01  
**Design:** [S11](design_telas.html#S11)

### Contexto / problema
Tela de documentos compartilhada; exige separar autorização de documentos acadêmicos.

### O que implementar
- Criar fila comum de RG/CNH com filtros status, aluno, tipo
- abrir preview seguro de fixture PDF/imagem
- validar ou recusar com motivo
- registrar decisão, ator/data
- notificar aluno
- reenvio gera nova pendência
- coordenador sem emissão acadêmica (apenas secretaria).

### Critérios de aceite
- [ ] Arquivo pendente fica visível nos dois perfis
- [ ] decisão única sincronizada
- [ ] aluno recebe motivo
- [ ] arquivo recusado pode ser reenviado
- [ ] sem emissão por coordenador.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [COORD-06] Relatórios operacionais e downloads

**Área:** Coordenação e consulta compartilhada  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Coordenador p.3; Secretaria p.4  
**Arquivos relacionados (atual):** `Gestao.tsx ReportsPage/ReportData; helpers.ts`  
**Dependências:** BASE-03, BASE-05, COORD-03  
**Design:** [S12](design_telas.html#S12)

### Contexto / problema
Relatórios e exportação existem; dados/período e formato precisam ser reais no mock.

### O que implementar
- Compartilhar página de relatórios com secretaria
- definir tipos iniciais propostos (cadastros, inscrições, turmas, frequência, certificados), filtro início/fim inclusivo, tabela de prévia e total
- usar IDs e datas do repositório
- exportar CSV UTF-8, PDF válido por jsPDF/autotable, XLSX somente se necessário via biblioteca apropriada
- exportar o mesmo recorte mostrado.

### Critérios de aceite
- [ ] Período inválido bloqueia
- [ ] registros fora do período excluídos
- [ ] arquivo abre em leitor compatível
- [ ] sem dados tem estado vazio
- [ ] exportação respeita perfil.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

# Aluno

## [ALU-01] Dashboard do aluno e avisos de palestras

**Área:** Aluno  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.1–2  
**Arquivos relacionados (atual):** `VisaoGeralAluno.tsx`  
**Dependências:** BASE-03, AUTH-01, ALU-02, SEC-04  
**Design:** [S13](design_telas.html#S13)

### Contexto / problema
Dashboard tem banners e dados fixos; precisa de seletores e ações consistentes.

### O que implementar
- Exibir cursos inscritos, status de matrícula, frequência resumida e documentos
- mini banners somente palestras divulgadas com inscrições abertas
- CTA inscrição/registrar presença
- atalhos catálogo, materiais e documentos
- usar usuário logado e dados do repositório.

### Critérios de aceite
- [ ] Dois alunos veem seus próprios indicadores
- [ ] palestra fechada não aparece como aberta
- [ ] cada atalho abre fluxo correto
- [ ] alterações em inscrições refletem dashboard.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ALU-02] Catálogo e solicitação de inscrição em cursos

**Área:** Aluno  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.1; fluxo p.4  
**Arquivos relacionados (atual):** `CursosAluno.tsx; helpers.ts`  
**Dependências:** COORD-03, AUTH-01  
**Design:** [S14](design_telas.html#S14)

### Contexto / problema
Recusa vira pending no mapa local; catálogo deriva de múltiplas fontes.

### O que implementar
- Exibir cards/lista, busca, descrição, carga horária, período, horários, vagas e janela de inscrição
- detalhe/modal de confirmação
- criar uma solicitação por aluno/curso
- estados pendente, aprovada, recusada com motivo e encerrada
- bloquear solicitação fora da janela, duplicada ou quando indisponível
- mostrar inscrições do aluno.

### Critérios de aceite
- [ ] Aluno pode solicitar dois cursos distintos
- [ ] após solicitação aparece na fila da secretaria
- [ ] recusa não vira pendente
- [ ] aprovado fica visível após troca de perfil
- [ ] lotação/janela tratadas.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ALU-03] Consultar frequência e notas por curso

**Área:** Aluno  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.1  
**Arquivos relacionados (atual):** `Acompanhamento.tsx`  
**Dependências:** PROF-01, PROF-02, ALU-02  
**Design:** [S15](design_telas.html#S15)

### Contexto / problema
Frequências hardcoded e notas indexadas por nome sem curso/turma.

### O que implementar
- Listar apenas cursos/turmas autorizados do aluno
- abas frequência (data, presença/falta, total, percentual) e notas (avaliação, nota, média conforme política)
- buscar por userId+classId
- distinguir ausência de registro de falta/zero
- exibir dados publicados pelo professor.

### Critérios de aceite
- [ ] Aluno não vê notas de outro curso/pessoa
- [ ] trocar curso muda dados
- [ ] lançamento do professor aparece sem hardcode
- [ ] nota 0 e nota não lançada distintas.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ALU-04] Enviar documentos de identificação

**Área:** Aluno  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.1  
**Arquivos relacionados (atual):** `Documentos.tsx StudentDocumentsPage`  
**Dependências:** BASE-03, BASE-05, AUTH-01  
**Design:** [S16](design_telas.html#S16)

### Contexto / problema
Upload local/metadata e status necessitam isolamento por usuário.

### O que implementar
- Aba identificação com RG/identidade ou CNH
- upload PDF/JPG/PNG conforme limites propostos e aprovados, preview e nome/tamanho
- enviar para validação
- status pendente/validado/recusado, motivo, reenvio
- dados fake e arquivos fixture
- não guardar identificação real em localStorage.

### Critérios de aceite
- [ ] Arquivo permitido aparece nas filas
- [ ] inválido recebe erro
- [ ] aluno acessa apenas seu documento
- [ ] recusa aparece com motivo e reenvio volta a pendente.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ALU-05] Solicitar declarações e certificados acadêmicos

**Área:** Aluno  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.1  
**Arquivos relacionados (atual):** `Documentos.tsx StudentDocumentsPage`  
**Dependências:** ALU-02, BASE-03, BASE-05  
**Design:** [S17](design_telas.html#S17)

### Contexto / problema
Curso padrão fixo; elegibilidade e status dependem de mocks dispersos.

### O que implementar
- Selecionar curso vinculado, tipo de documento disponível, confirmar solicitação
- mostrar protocolo, situação, motivo de recusa e data
- download do arquivo emitido via serviço de arquivos e sininho
- não simular aprovação automática
- critérios consultados na secretaria.

### Critérios de aceite
- [ ] Solicitação aparece para secretaria
- [ ] enquanto pendente não baixa
- [ ] recusa mostra motivo
- [ ] aprovação com arquivo válido permite baixar em duas entradas
- [ ] não lista cursos alheios.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ALU-06] Consultar e baixar materiais dos cursos

**Área:** Aluno  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.1  
**Arquivos relacionados (atual):** `Gestao.tsx MaterialsPage`  
**Dependências:** PROF-03, ALU-02  
**Design:** [S18](design_telas.html#S18)

### Contexto / problema
Tela de materiais existe; validar escopo de turma e downloads.

### O que implementar
- Lista por curso/turma matriculada, busca por título, tipo, professor e data
- detalhe com descrição, nome e tamanho
- download do arquivo fixture/Blob válido
- filtrar por userId e vínculo de turma
- vazio para curso sem material.

### Critérios de aceite
- [ ] Material publicado pelo professor correto aparece só para turma vinculada
- [ ] arquivo abre e conteúdo corresponde ao nome
- [ ] aluno não tem controles de publicação.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ALU-07] Inscrição rápida em palestra

**Área:** Aluno  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.2  
**Arquivos relacionados (atual):** `VisaoGeralAluno.tsx`  
**Dependências:** SEC-04, AUTH-01, ADM-03  
**Design:** [S19](design_telas.html#S19)

### Contexto / problema
Modal já existe, unidade parcialmente fixa e inscrição por CPF mock.

### O que implementar
- Mostrar título/data/horário/local, vagas disponíveis e dados pré-preenchidos (nome/CPF de sessão)
- selecionar Unidade de Saúde/Setor da tabela auxiliar
- confirmar usando lectureId+userId/CPF
- validar inscrição aberta, capacidade e duplicidade no serviço.

### Critérios de aceite
- [ ] Modal preenche identidade correta
- [ ] segunda inscrição para mesmo CPF bloqueada
- [ ] lotação bloqueada
- [ ] lista de secretaria e total do palestrante atualizam.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ALU-08] Registrar presença em palestra via PIN

**Área:** Aluno  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.2  
**Arquivos relacionados (atual):** `VisaoGeralAluno.tsx; mockLectures`  
**Dependências:** ALU-07, SEC-05  
**Design:** [S20](design_telas.html#S20)

### Contexto / problema
Validação e mutação diretas de participantes; reforçar estados.

### O que implementar
- Exibir ação só para inscrito em palestra com registro liberado
- modal PIN (string para preservar zeros)
- validar PIN pelo serviço mock, palestra e CPF logado
- impedir duplicidade
- mostrar feedback incorreto/fechado/já registrado
- sincronizar lista de presença.

### Critérios de aceite
- [ ] PIN errado não registra
- [ ] fechado bloqueia
- [ ] mesmo CPF registra uma vez
- [ ] presença aparece à secretaria e não implica certificado automático.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ALU-09] Acessar certificados de palestras emitidos

**Área:** Aluno  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.2  
**Arquivos relacionados (atual):** `Documentos.tsx; helpers.ts`  
**Dependências:** SEC-06, ALU-08  
**Design:** [S21](design_telas.html#S21)

### Contexto / problema
Certificados exportados como texto com extensão PDF em pontos do protótipo.

### O que implementar
- Aba certificados de palestras com título, data, registro e status
- listar somente certificado emitido para aluno presente e validado
- link para PDF real de demonstração, também pelo sininho
- manter ausência sem emissão.

### Critérios de aceite
- [ ] Aluno presente não baixa antes da emissão
- [ ] presente emitido baixa PDF válido
- [ ] ausente não recebe certificado
- [ ] certificado não duplica.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

# Professor

## [PROF-01] Registro de frequência por curso e turma

**Área:** Professor  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Professor p.3  
**Arquivos relacionados (atual):** `FrequenciaProfessor.tsx; Turmas.tsx; AttendanceQr.tsx`  
**Dependências:** COORD-04, AUTH-01, BASE-03  
**Design:** [S22](design_telas.html#S22)

### Contexto / problema
Tela QR fictício; rota professor abre formulário em vez de chamada manual; faltam registros consistentes.

### O que implementar
- Implementar chamada por curso/turma atribuídos ao professor, data/aula, roster e presença/falta/não registrado
- salvar e corrigir por chave classId+date+studentId
- confirmar mudanças e refletir no aluno
- QR real é extensão opcional, não requisito do PDF (remover/rotular placeholder).

### Critérios de aceite
- [ ] Somente turmas atribuídas aparecem
- [ ] chamada salva após refresh
- [ ] corrigir não duplica
- [ ] frequência do aluno muda
- [ ] curso sem turma dá vazio.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [PROF-02] Lançamento de notas por tipo de avaliação

**Área:** Professor  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Professor p.3  
**Arquivos relacionados (atual):** `Acompanhamento.tsx; mockGradesByStudent`  
**Dependências:** COORD-04, ADM-03, BASE-03  
**Design:** [S23](design_telas.html#S23)

### Contexto / problema
Notas por nome e três campos fixos; tipos de avaliação dispersos.

### O que implementar
- Selecionar curso/turma e tipo da tabela auxiliar, criar/selecionar avaliação, listar roster, editar nota com faixa configurável (0–10 proposta), salvar em lote e confirmar
- chave assessmentId+studentId
- distinguir zero de não lançada
- cálculo de média conforme regra validada.

### Critérios de aceite
- [ ] Não aceita nota fora de faixa
- [ ] nota de outra turma não muda
- [ ] tipos vêm de admin
- [ ] aluno vê notas registradas
- [ ] erro de lote informa linhas.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [PROF-03] Publicar materiais por curso e turma

**Área:** Professor  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Professor p.3; Aluno p.1  
**Arquivos relacionados (atual):** `Gestao.tsx MaterialsPage`  
**Dependências:** COORD-04, BASE-03, BASE-05  
**Design:** [S24](design_telas.html#S24)

### Contexto / problema
Cadastro de materiais existente; verificar conteúdo real e escopo.

### O que implementar
- Selecionar curso/turma atribuída, título, descrição, arquivo
- validar tipo/tamanho acordados, upload fixture e metadados, listar materiais publicados, permitir editar/remover como proposta
- notificar alunos da turma opcionalmente
- usar serviço compartilhado de arquivos.

### Critérios de aceite
- [ ] Material publicado aparece apenas na turma correta
- [ ] download é arquivo válido
- [ ] turma sem permissão bloqueia
- [ ] remoção/edição reflete listagem.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

# Secretaria

## [SEC-01] Aprovar ou recusar inscrições em cursos

**Área:** Secretaria  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Secretaria p.4  
**Arquivos relacionados (atual):** `CursosSecretaria.tsx`  
**Dependências:** ALU-02, BASE-03, AUTH-01  
**Design:** [S25](design_telas.html#S25)

### Contexto / problema
Capacidade calculada; retorno silencioso em lotação e estados locais podem divergir.

### O que implementar
- Fila com curso, aluno, status, data e vagas restantes
- detalhe, aprovar ou recusar com motivo
- revalidar capacidade a cada ação, inclusive lote se mantido
- notificar aluno
- registrar evento de auditoria
- consulta de cursos read-only.

### Critérios de aceite
- [ ] Última vaga aprova uma solicitação
- [ ] segunda fica pendente com mensagem
- [ ] recusa preserva motivo
- [ ] coordenador vê aprovados para turma
- [ ] sem criação de curso.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [SEC-02] Analisar pedidos e emitir documentos acadêmicos

**Área:** Secretaria  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Secretaria p.4; Aluno p.1  
**Arquivos relacionados (atual):** `Documentos.tsx SecretaryDocumentsPage`  
**Dependências:** ALU-05, COORD-05, PROF-01, PROF-02, SEC-03  
**Design:** [S26](design_telas.html#S26)

### Contexto / problema
Fluxo existente precisa de critérios, arquivo real e permissão separada.

### O que implementar
- Fila de pedidos com filtro status/tipo/aluno/curso
- detalhe com critérios (frequência, notas, conclusão, conforme instituição)
- mostrar dados reais mockados
- aprovar anexando documento preenchido ou gerando fixture PDF identificado como demonstração
- recusar com motivo
- registrar, arquivar, notificar e disponibilizar download. A emissão deverá usar o mesmo adaptador de arquivos de BASE-03 e a política de acesso de BASE-04.

### Critérios de aceite
- [ ] Pedido sem critérios atendidos mostra impedimento segundo regra validada
- [ ] aprovado contém arquivo
- [ ] recusa exige motivo
- [ ] aluno recebe status e download
- [ ] coordenador não emite.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [SEC-03] Cadastrar e gerenciar modelos de documentos oficiais

**Área:** Secretaria  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Secretaria p.4  
**Arquivos relacionados (atual):** `Documentos.tsx DocumentArchivePage/SecretaryDocumentsPage`  
**Dependências:** ADM-02, BASE-03, BASE-05  
**Design:** [S27](design_telas.html#S27)

### Contexto / problema
Modelos e arquivo existem, parte demonstrativa.

### O que implementar
- Listar tipos e modelos de declaração/certificado, criar nome/tipo, arquivo base ou template, prévia e status
- vincular parâmetros institucionais
- manter arquivo de emitidos separado de modelos
- busca por aluno, tipo, data/registro
- segunda via apenas se validada como escopo adicional.

### Critérios de aceite
- [ ] Modelo salvo aparece ao emitir
- [ ] arquivo emitido mantém referência/versão
- [ ] secretaria consulta arquivo e baixa fixture
- [ ] não sobrescreve documento já emitido.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [SEC-04] Cadastrar, vincular e divulgar palestras

**Área:** Secretaria  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Secretaria p.4  
**Arquivos relacionados (atual):** `Palestras.tsx`  
**Dependências:** AUTH-03, BASE-03, BASE-05  
**Design:** [S28](design_telas.html#S28)

### Contexto / problema
Cadastro e divulgação existentes; fallback de palestrante não aprovado e divulgação ampla por papel.

### O que implementar
- Formulário título, data, horário, local ou link, limite de vagas, palestrante aprovado por ID
- criar estado rascunho, divulgar/abrir inscrições e encerrar como proposta
- validar data/capacidade/local
- mostrar lista de inscritos e contadores
- notificar público aluno e palestrante vinculado
- sem fallback fictício quando não houver aprovado.

### Critérios de aceite
- [ ] Não cria sem palestrante aprovado
- [ ] palestra rascunho não aparece nos banners
- [ ] divulgação atualiza dashboard aluno e palestrante certo
- [ ] capacidade respeitada.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [SEC-05] Gerenciar PIN e validar presença de palestras

**Área:** Secretaria  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Secretaria p.4  
**Arquivos relacionados (atual):** `Palestras.tsx; VisaoGeralAluno.tsx`  
**Dependências:** SEC-04, BASE-03  
**Design:** [S29](design_telas.html#S29)

### Contexto / problema
PIN e presença existem; separar validação manual de registro e controlar abertura.

### O que implementar
- Detalhe da palestra com inscritos e status
- gerar/alterar PIN mock, liberar/fechar registro, copiar código, não exibir PIN ao aluno
- validar presença manualmente (presente/ausente/pendente) com trilha
- mostrar contadores e pesquisa
- encerrar antes de emitir, conforme política proposta.

### Critérios de aceite
- [ ] PIN só funciona quando liberado
- [ ] validação manual atualiza status com ator/data
- [ ] ausência não gera certificado
- [ ] fechar bloqueia novos registros.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [SEC-06] Emitir e enviar certificados de palestras

**Área:** Secretaria  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Secretaria p.4; Aluno p.2; Palestrante p.6  
**Arquivos relacionados (atual):** `Palestras.tsx issueCertificates; helpers.ts`  
**Dependências:** SEC-05, SEC-03, BASE-03  
**Design:** [S30](design_telas.html#S30)

### Contexto / problema
Emissão filtra present mas certificado de palestrante depende do mesmo boolean; notificações podem duplicar.

### O que implementar
- Exibir prévia de elegíveis, palestrante vinculado + alunos com presença validada, excluir ausentes
- emitir PDF demo válido com registro único, título/data e destinatário
- persistir emissão e arquivo
- notificar por userId, reemissão idempotente
- permitir download pelo destinatário.

### Critérios de aceite
- [ ] Palestrante recebe conforme requisito sem exigir PIN de aluno
- [ ] aluno ausente não recebe
- [ ] duas emissões não duplicam registro/notificação
- [ ] PDF abre corretamente.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [SEC-07] Enviar lembretes e simular lembretes automáticos

**Área:** Secretaria  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Secretaria p.4; Palestrante p.6  
**Arquivos relacionados (atual):** `Acompanhamento.tsx; App.tsx; Palestras.tsx`  
**Dependências:** SEC-04, BASE-03, AUTH-01  
**Design:** [S31](design_telas.html#S31)

### Contexto / problema
Lembretes por papel e estado local; notificação por role pode vazar destinatário.

### O que implementar
- Formulário assunto/mensagem, público (aluno/professor/palestrante), destinatários ou vínculo com palestra, data/hora
- prévia, enviar agora ou agendar mock
- lembretes automáticos da palestra simulados por relógio de teste/ao abrir app, sem prometer envio real
- histórico enviado/agendado.

### Critérios de aceite
- [ ] Alvo individual não vaza a outros do mesmo papel
- [ ] agendado só surge quando devido na simulação
- [ ] palestrante vinculado recebe
- [ ] histórico e feedback coerentes.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

# Comunicação

## [COM-01] Central de notificações e sininho

**Área:** Comunicação  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Aluno p.1–2; Palestrante p.6; Secretaria p.4  
**Arquivos relacionados (atual):** `App.tsx; mockUserNotifications`  
**Dependências:** BASE-03, BASE-04, AUTH-01  
**Design:** [S32](design_telas.html#S32)

### Contexto / problema
Filtro user.name OU role permite vazamento de avisos individuais; sem estado lido persistente.

### O que implementar
- Criar Notification com recipientId ou audience explícito, createdAt, readAt, link/attachmentId
- dropdown com contador não lidas, lista ordenada, marcar lida/todas, abrir destino, baixar arquivo
- notificar eventos de cadastro, inscrição, documentos, palestras e lembretes via serviço.

### Critérios de aceite
- [ ] Aviso individual só ao destinatário
- [ ] aviso coletivo apenas audiência
- [ ] contador diminui ao ler e persiste
- [ ] clique navega a rota autorizada
- [ ] download usa arquivo válido.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

# Palestrante

## [PAL-01] Dashboard e consulta de minhas palestras

**Área:** Palestrante  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Palestrante p.5–6  
**Arquivos relacionados (atual):** `VisaoGeralPerfil.tsx; Palestras.tsx`  
**Dependências:** SEC-04, AUTH-01, ALU-07  
**Design:** [S33](design_telas.html#S33)

### Contexto / problema
Filtragem por nome e exceção user.name === Facilitador expõe todas.

### O que implementar
- Exibir card Minhas Palestras e lista/detalhe com título, data, horário, local/link e total inscritos
- filtrar por speakerId logado
- status e atalhos materiais/certificados
- nenhuma ação de secretaria
- usar nomenclatura Palestrante.

### Critérios de aceite
- [ ] Palestrante A não vê eventos de B
- [ ] total muda quando aluno se inscreve
- [ ] sem palestras tem estado vazio
- [ ] detalhes contêm campos do PDF.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [PAL-02] Anexar e gerenciar materiais de palestras

**Área:** Palestrante  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Palestrante p.6  
**Arquivos relacionados (atual):** `Palestras.tsx SpeakerMaterialsPage`  
**Dependências:** PAL-01, BASE-03, BASE-05  
**Design:** [S34](design_telas.html#S34)

### Contexto / problema
Arquivos ObjectURL temporários e relações por nome.

### O que implementar
- Escolher palestra vinculada por ID, título, descrição e arquivo PDF/PPT/PPTX conforme limites aprovados
- listar, visualizar/baixar, substituir ou excluir com confirmação
- preservar metadata e arquivo em storage mock
- impedir ação em palestra alheia.

### Critérios de aceite
- [ ] Anexo fica vinculado e persiste na demo
- [ ] arquivo inválido rejeita
- [ ] exclusão atualiza lista
- [ ] palestrante não acessa arquivo de outro.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [PAL-03] Certificados do palestrante

**Área:** Palestrante  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Palestrante p.6  
**Arquivos relacionados (atual):** `Documentos.tsx LectureCertificatesPage`  
**Dependências:** SEC-06, PAL-01, COM-01  
**Design:** [S35](design_telas.html#S35)

### Contexto / problema
Tela existente; exportação e filtro de destinatário precisam revisão.

### O que implementar
- Área documentos/certificados com palestra, data, registro e situação
- listar PDFs emitidos pela secretaria por speakerId, baixar via serviço
- estado pendente/sem certificado
- atalho via sininho.

### Critérios de aceite
- [ ] Não baixa antes da emissão
- [ ] após emissão recebe PDF válido
- [ ] não vê certificados de terceiros
- [ ] registros consistentes com arquivo.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

# Administrador

## [ADM-01] Gerenciar usuários e acessos de todos os perfis

**Área:** Administrador  
**Prioridade:** P0 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Administrador p.5  
**Arquivos relacionados (atual):** `Gestao.tsx AdminUserManagementPage; Login.tsx`  
**Dependências:** AUTH-01, BASE-03, BASE-05  
**Design:** [S36](design_telas.html#S36)

### Contexto / problema
Lista de gestores local, exibe senha temporária em texto, não controla login.

### O que implementar
- Seed do primeiro admin apenas mock
- tabela todos os usuários, filtros papel/status, criar coordenador/secretaria/admin
- editar nome/email/perfil quando autorizado
- ativar/bloquear/redefinir acesso de qualquer perfil
- confirmar ações críticas, registrar auditoria
- não mostrar nem armazenar senhas, reset simulado
- impedir bloquear último admin como proposta.

### Critérios de aceite
- [ ] Admin cria secretaria e conta entra na demo
- [ ] bloqueio impede login
- [ ] reativação funciona
- [ ] lista inclui todos os perfis
- [ ] nenhum password em DOM/storage/log.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ADM-02] Configurar parâmetros institucionais

**Área:** Administrador  
**Prioridade:** P1 • **Tipo:** Implementação • **Status:** A fazer  
**Requisito / fonte:** Administrador p.5  
**Arquivos relacionados (atual):** `Gestao.tsx SystemSettingsPage`  
**Dependências:** BASE-03, BASE-05, AUTH-01  
**Design:** [S37](design_telas.html#S37)

### Contexto / problema
Formulário apenas setSaved(true); faltam logo, gestor e modelos.

### O que implementar
- Formulário nome oficial, logo, nome/cargo do diretor/gestor, cabeçalho/rodapé base
- upload preview de logo e textos/templates
- salvar/cancelar com repositório
- aplicar parâmetros ao Brand e prévia de documentos, sem assinatura real
- critérios acadêmicos adicionais somente após validação.

### Critérios de aceite
- [ ] Após salvar, nome/logo mudam no app e prévia de novo documento
- [ ] refresh preserva
- [ ] documento emitido não muda retroativamente
- [ ] erros de arquivo claros.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ADM-03] CRUD de tabelas auxiliares

**Área:** Administrador  
**Prioridade:** P0 • **Tipo:** Implementação • **Status:** A fazer  
**Requisito / fonte:** Administrador p.5  
**Arquivos relacionados (atual):** `mockData.ts; SystemSettingsPage`  
**Dependências:** BASE-03, BASE-05, AUTH-01  
**Design:** [S38](design_telas.html#S38)

### Contexto / problema
Tipos de avaliação fixos; não há gestão completa de tabelas.

### O que implementar
- Abas Unidades de Saúde/Setores, Categorias Profissionais e Tipos de Avaliação
- listar, pesquisar, cadastrar, editar, ativar/inativar
- nome único por tabela, ID estável
- impedir exclusão se referenciado (inativação proposta)
- alimentar selects de cadastro, palestra e notas.

### Critérios de aceite
- [ ] Item novo aparece nos formulários
- [ ] inativo não pode ser selecionado em novo registro mas histórico mantém nome
- [ ] duplicidade rejeitada
- [ ] edição persiste.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ADM-04] Logs de auditoria mockados

**Área:** Administrador  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Administrador p.5  
**Arquivos relacionados (atual):** `Gestao.tsx AuditLogsPage; mockAuditLogs`  
**Dependências:** BASE-03, AUTH-03, COORD-05, SEC-06, ADM-01  
**Design:** [S39](design_telas.html#S39)

### Contexto / problema
Logs estáticos e não ligados a todas as mutações.

### O que implementar
- Criar log imutável no serviço para aprovação de cadastro, validação documento, emissão certificado e mudanças de acesso
- atorId, ação, alvoId, data/hora e resultado
- listar com filtros período/ação/ator, detalhe, sem edição
- não registrar credenciais/arquivos sensíveis.

### Critérios de aceite
- [ ] Aprovar cadastro gera log identificável
- [ ] validar/emissão geram eventos
- [ ] filtro data funciona
- [ ] não há ação de alteração/exclusão
- [ ] acesso exclusivo admin.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

## [ADM-05] Dashboard e relatórios gerenciais consolidados

**Área:** Administrador  
**Prioridade:** P1 • **Tipo:** Correção • **Status:** A fazer  
**Requisito / fonte:** Administrador p.5  
**Arquivos relacionados (atual):** `Gestao.tsx ManagementReportsPage; VisaoGeralPerfil.tsx`  
**Dependências:** COORD-06, SEC-06, BASE-03  
**Design:** [S40](design_telas.html#S40)

### Contexto / problema
Indicadores de demonstração; garantir consolidação e período.

### O que implementar
- Dashboard total de cursos, palestras, alunos certificados e indicadores por período
- definir data de referência por indicador (criação/evento/emissão), contagem distinta de aluno
- gráfico simples e tabela detalhada
- filtro intervalo e exportação opcional usando serviço de relatórios
- estados vazio/loading/erro.

### Critérios de aceite
- [ ] Dados batem com fixtures e ações reais mockadas
- [ ] aluno com dois certificados não duplica métrica alunos certificados
- [ ] alterar período atualiza
- [ ] sem acesso por outro papel.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---

# Qualidade e integração

## [QA-01] Teste de integração dos fluxos e aceite do frontend

**Área:** Qualidade e integração  
**Prioridade:** P0 • **Tipo:** Teste • **Status:** A fazer  
**Requisito / fonte:** Todos os requisitos p.1–6  
**Arquivos relacionados (atual):** `package.json; todos módulos`  
**Dependências:** BASE-01, BASE-04, COM-01, ADM-05, PAL-03, SEC-02, ALU-06, ALU-09  
**Design:** Não se aplica (infraestrutura/testes).

### Contexto / problema
Sem testes automatizados na entrega.

### O que implementar
- Vitest + React Testing Library para regras/estados, Playwright para fluxos multi-perfil
- cenários: cadastro→aprovação→login, curso→inscrição→aprovação→turma→notas/frequência/materiais
- RG→validação→pedido→emissão
- palestra→inscrição→PIN→validação→certificados
- bloqueio de conta/403, notificação privada, PDF válido, refresh e mobile
- usar fixtures/reset e anexar screenshots de aceite.

### Critérios de aceite
- [ ] CI verde incluindo build após instalação correta
- [ ] cenários positivos e negativos passam
- [ ] matriz RF coberta
- [ ] cada task tem evidência e PR revisada
- [ ] nenhum acesso à API real.

### Entrega
- [ ] PR com evidência dos critérios, instruções de teste e Definition of Done do backlog.

---