# HomeSched

Aplicação web para cadastro de clientes e agendamento de serviços de limpeza.

## Rotas da aplicação

- `/` é a página pública de apresentação do HomeSched, com links para cadastro e login.
- `/cadastro` e `/login` são as páginas públicas de autenticação.
- `/painel`, `/painel/clientes`, `/painel/agenda`, `/painel/rotas` e `/painel/mapa` são as áreas administrativas, protegidas por autenticação.
- As rotas antigas `/clientes`, `/agenda` e `/mapa` redirecionam para as novas URLs do painel.
- As APIs continuam em `/api/*` e exigem uma sessão válida.

## Arquitetura

- Next.js App Router e React para páginas, componentes e rotas HTTP.
- Supabase Auth para login por e-mail e senha; as páginas e APIs de negócio exigem uma sessão válida.
- Prisma 6 e PostgreSQL para clientes, usuários internos e agendamentos.
- FullCalendar para calendário mensal, semanal e diário com criação, edição, exclusão e remanejamento.
- Leaflet para mapas; endereços são localizados pelo serviço público Nominatim do OpenStreetMap.
- Zod para validar dados recebidos pela API; testes com `node:test` e `tsx`.

Cada conta acessa somente seus próprios clientes e agendamentos. O usuário do Supabase é associado com segurança a um usuário interno pela identidade Auth; todas as telas e APIs filtram os registros pelo proprietário.

## Requisitos e configuração

- Node.js 20.9 ou superior e npm.
- PostgreSQL existente, com as tabelas compatíveis com `prisma/schema.prisma`.
- Projeto Supabase com Auth habilitado.

1. Instale as versões fixadas pelo lockfile: `npm ci`.
2. Copie `.env.example` para `.env.local`. Use a URI de transaction pooler em `DATABASE_URL` para a aplicação e a URI de session pooler em `DIRECT_URL` para migrations. Preencha também `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com os valores do seu projeto.
3. No painel do Supabase, habilite novos cadastros em Authentication → Sign In / Providers (ou nas configurações de Auth do projeto). Em Authentication → URL Configuration → Redirect URLs, permita `http://localhost:3000/**` e, se o Next iniciar nessa porta, `http://localhost:3001/**` para confirmação de e-mail e redefinição de senha. Em produção, restrinja ao domínio exato da aplicação.
4. Gere o cliente Prisma: `npm run db:generate`.
5. Inicie em desenvolvimento: `npm run dev`.

Não coloque `DATABASE_URL`, senha de banco ou chave `service_role` em variáveis `NEXT_PUBLIC_*`. Este projeto não fornece credenciais fictícias. O `/api/health` verifica se o PostgreSQL responde.

### Banco de dados e preservação

A migration inicial `20261214000000_init` cria `User`, `Client`, `Sched`, índices e chaves estrangeiras. A migration `20261214000001_account_ownership` adiciona a identidade Auth e proprietários opcionais, preserva registros e associa dados legados automaticamente apenas quando há exatamente um usuário interno. Se houver vários, mantém os registros sem proprietário para revisão; nenhuma linha é apagada. Antes de mudanças de schema, faça backup e revise o SQL. Não use `prisma db push` em banco com dados existentes sem avaliar o plano e o backup.

O seed contém registros de demonstração e só executa quando `ALLOW_DEMO_SEED=1` em ambiente que não seja produção. Não execute em banco com dados reais.

## Funcionalidades

- Cadastro próprio por e-mail, confirmação do endereço, login/logout e isolamento de dados por conta via Supabase Auth.
- Recuperação de senha por e-mail com sessão de recuperação e página segura para definir uma nova senha.
- Painel com total de clientes, agendamentos, pendências, serviços concluídos, volume do mês e próximos serviços.
- CRUD de clientes, busca por nome/e-mail/telefone/endereço e proteção para não excluir clientes com agendamentos vinculados.
- CRUD de agendamentos, filtros por situação e busca por serviço, cliente ou endereço.
- Calendário em português com formulários de criação/edição e remanejamento por arrastar.
- Mapa Leaflet com pontos confirmados no cadastro, seleção manual no mapa e marcadores persistidos por cliente.
- Planejador de rota por data, com origem na localização atual, sequência sugerida para os clientes agendados e desenho do trajeto viário.
- Layout responsivo para telas estreitas e largas, validações e mensagens de erro.

Na edição do cliente, use **Marcar localização no mapa**: informe somente cidade/UF para centralizar, clique no imóvel e salve. O ponto confirmado é salvo em latitude/longitude e usado pelo mapa principal; endereços sem ponto ficam sinalizados para completar o cadastro.

No mapa, **Montar minha rota** usa os agendamentos pendentes/confirmados da data escolhida e exige que os clientes tenham um ponto salvo. O navegador solicita sua localização atual somente ao clicar no botão. O servidor envia essa origem e as coordenadas dos atendimentos ao OSRM para sugerir a ordem e obter o trajeto; a interface informa esse envio antes do cálculo. O servidor demo público do OSRM é limitado a usos razoáveis não comerciais, uma chamada por segundo e não garante disponibilidade. Para produção comercial, configure `OSRM_ROUTING_URL` com a URL base de um serviço de roteamento apropriado ou hospede o OSRM. A otimização é aproximada e não altera os horários dos agendamentos; confira se a sequência cabe nos horários marcados. São aceitos até 20 locais por rota.

## Verificações

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

O build gera o cliente Prisma antes de compilar o Next.js. A verificação de integração com PostgreSQL requer `DATABASE_URL` e um banco disponível; não é necessária para os testes unitários de validação.
