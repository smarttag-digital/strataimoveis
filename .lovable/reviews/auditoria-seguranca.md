# Auditoria de segurança — Strata Imóveis

**Diagnóstico inicial:** 02/11/2026. **Verificação complementar:** 04/12/2026.

## Conclusão executiva

Foram corrigidos e testados dois problemas identificados pela análise aprofundada: reenvio de leads sem autorização e fórmulas maliciosas em planilhas exportadas. Também foram reforçados links de conteúdo ativo, validação de e-mail e parâmetros da API do CRM, tratamento de imagens e limpeza do conteúdo em memória ao sair da conta.

**O portal não recebe uma aprovação irrestrita de segurança.** Há pendências de proteção contra abuso, validação de uploads no servidor, privilégios excessivos do banco e validação administrativa completa. Nenhuma migração, mudança de permissões ou alteração do contrato SmartFlow foi aplicada nesta auditoria.

O diagnóstico foi feito com revisão de código, dois revisores independentes, análise automatizada básica e aprofundada, consultas somente de leitura ao banco, testes no navegador e testes unitários. O acesso comum foi testado com uma conta temporária, não com a conta da proprietária. Nenhum imóvel, empreendimento, corretor, lead ou configuração real foi criado, alterado ou apagado. Não foram enviados leads de teste ao CRM.

## Checklist obrigatório — 21 pontos

Status **aprovado** significa evidência suficiente somente para o escopo descrito; não é garantia de ausência de vulnerabilidades desconhecidas. **Corrigido** significa correção aplicada e verificada. **Pendente** inclui comprovação incompleta ou medidas que exigem autorização.

| # | Ponto | Status | Evidência e limites |
|---|---|---|---|
| 1 | Chaves de API protegidas | Aprovado | Segredos de SmartFlow e cliente privilegiado usados em código de servidor. Credenciais privadas literais não foram encontradas nos padrões examinados. A chave pública do navegador não é um segredo. |
| 2 | Variáveis de ambiente protegidas | Pendente | Em produção `/.env` respondeu 403. O arquivo gerado `.env` permanece versionado e o arquivo de exclusões é protegido pela plataforma. Conteúdo atual revisado contém configuração e chave pública; não foi removido nem modificado. |
| 3 | Senhas fora do código | Aprovado | Revisão de código e busca por padrões de credenciais privadas não localizaram senhas ou tokens privados literais; o login utiliza o serviço de autenticação. |
| 4 | Autenticação real | Pendente | Sessão real da conta temporária validada, usuário identificado e ausência de papel administrativo confirmada. Renovação da sessão gerenciada de teste falhou; isso não prova falha no login normal. Configurações hospedadas de senha/cadastro não foram lidas. |
| 5 | Permissões no servidor | Corrigido | O reenvio individual ao CRM agora exige sessão validada e papel administrativo antes de acessar o cliente privilegiado. Chamadas sem login e de usuário comum recusadas por autorização. |
| 6 | IDs não confiáveis | Corrigido | UUID não concede mais autoridade para reenvio. Funções administrativas recusaram UUID sintético sem privilégio. Tentativas de alteração de IDs reais não foram executadas para preservar dados. |
| 7 | Isolamento de dados | Aprovado | Anônimo e usuário comum não obtiveram leads, logs do CRM ou papéis de terceiros. Administradores são operadores globais do portal, não proprietários isolados por imóvel; isso corresponde ao modelo existente. |
| 8 | Banco de dados protegido | Pendente | RLS ativo nas oito tabelas públicas. Escritas ordinárias administrativas possuem condição de papel admin. Entretanto, concessões SQL incluem TRUNCATE/REFERENCES/TRIGGER para papéis de cliente: RLS não substitui a redução desses privilégios. Migração não aplicada sem aprovação. |
| 9 | Banco e armazenamento protegidos | Pendente | Escritas de arquivos restritas a admin pelas políticas. O único bucket é público; leitura e listagem públicas são atuais e intencionais para fotos. Não há limite de tamanho/MIME específico no bucket. Configurações são inteiramente públicas e precisam de separação caso recebam valores privados. |
| 10 | Administrador protegido | Aprovado | Página administrativa anônima redirecionou ao login; conta comum mostrou “Acesso restrito”. Quatro funções administrativas verificadas recusaram ambos os contextos. Autorização de dados fica no servidor/RLS, não apenas na página. |
| 11 | Debug desativado em produção | Pendente | Log do componente de erro no navegador restrito a desenvolvimento. Permanecem logs detalhados no servidor e mensagens técnicas em algumas telas administrativas; revisar retenção e sanitização. |
| 12 | Mensagens de erro seguras | Pendente | CRM sem token retorna somente “Unauthorized”; erros de consulta da API são genéricos e formulário não revela erro interno. Respostas externas do CRM continuam gravadas nos logs e algumas operações do painel exibem mensagens técnicas. |
| 13 | Validação no servidor | Corrigido | Formulário de lead usa Zod com comprimentos limitados e validação de e-mail. API do CRM valida timestamp e limite inteiro de 1 a 500. Escritas diretas administrativas ainda não têm validação completa equivalente no banco: requer etapa adicional. |
| 14 | Sanitização de entradas | Corrigido | CSV neutraliza fórmulas e escapa aspas em todos os campos. URLs de tour e vídeos de empreendimentos recusam protocolos ativos e credenciais embutidas. Textos comuns são escapados pelo React. A sanitização existente de mapas já restringe URLs a Google Maps. |
| 15 | Upload seguro | Pendente | Fotos de imóveis, empreendimentos, corretores e perfil passam por assinatura de formato, decodificação e conversão WebP. Imagem SVG disfarçada de PNG foi recusada. Essa validação é do navegador, não do servidor; logomarca SVG continua aceita como antes. Política de MIME, tamanho e validação de conteúdo no servidor precisam de aprovação. |
| 16 | SQL Injection | Aprovado | Consultas usam filtros e parâmetros do cliente do banco; não foi identificada interpolação em SQL executado. Timestamp de ataque recusado no validador. Isto não é teste de todas as funções SQL possíveis nem de serviços externos. |
| 17 | Limite de tentativas | Pendente | Limites hospedados de autenticação não verificados. Não há proteção robusta própria no envio público de leads. A plataforma não oferece primitiva padrão para limitar requisições da aplicação; alternativa sob medida exige confirmação do impacto. Não houve teste de força bruta nem geração de tráfego abusivo. |
| 18 | Git sem credenciais vazadas | Aprovado | Busca de padrões de atribuição de credenciais em 157 commits acessíveis não encontrou candidatos privados. `.env` atual revisado contém configuração/chave pública. Não se afirma cobertura de branches inacessíveis, repositórios externos ou conteúdos fora dos padrões pesquisados. |
| 19 | Headers e CORS | Pendente | Produção respondeu com HSTS, nosniff e referrer-policy. Aplicação reforça nosniff/referrer-policy e no-store em superfícies privadas/API CRM. CSP não está aplicada. Não foi imposta política de frames que quebraria preview, mapas, vídeos ou tours. CORS completo e respostas excepcionais precisam de avaliação adicional. |
| 20 | Teste como usuário externo | Pendente | Testes anônimos e de usuário comum realizados com sucesso para leitura e funções. Edição/exclusão por IDs reais, upload real, sucesso de operações administrativas e permissões após renovação bem-sucedida não foram comprovados nesta etapa. |
| 21 | Auditoria completa com IA | Corrigido | Scanner básico e aprofundado concluídos; dois revisores independentes examinaram código, migrações, uploads e integrações. Dois achados aprofundados corrigidos e registrados como resolvidos após verificações. Dois avisos básicos continuam ativos; a análise não é certificação nem pentest exaustivo. |

## Vulnerabilidades e correções

### V1 — Reenvio privilegiado de lead por UUID sem autorização
- **Gravidade:** crítica no scanner; impacto alto de integridade e compartilhamento não autorizado.
- **Local:** `src/lib/crm.functions.ts`, `syncLeadToCrm`.
- **Risco:** solicitante sem login podia selecionar lead pelo UUID, reenviar dados privados ao CRM e modificar status/log de sincronização. Não foi comprovada obtenção de UUIDs nem vazamento na resposta ao solicitante.
- **Correção:** autenticação validada e consulta de papel administrativo antes de qualquer leitura privilegiada.
- **Preservação:** envio inicial permanece dentro de `submitLead`; nenhuma chamada atual de formulário dependia do reenvio individual. Payload, destino, assinatura, token e cadastros foram preservados.
- **Resultado:** chamada pelo protocolo real de funções recusada por autorização como anônimo e como usuário comum. Nenhum POST de teste ao SmartFlow foi necessário.

### V2 — Fórmulas e quebra de células no CSV de leads
- **Gravidade:** média.
- **Local:** `src/routes/admin.leads.tsx`, `exportCSV`.
- **Risco:** entrada pública começando com `=`, `+`, `-`, `@`, tabulação ou retorno podia ser interpretada como fórmula em planilhas; aspas eram escapadas somente na mensagem, não nos demais campos.
- **Correção:** neutralizar fórmulas e escapar aspas em todos os campos no momento da exportação, sem alterar dados armazenados.
- **Resultado:** testes com fórmulas e texto contendo aspas passaram. Não foram exportados dados reais para um arquivo de teste.

### V3 — Protocolos ativos em tours e links de empreendimentos
- **Gravidade:** alta para iframe ativo; média para link acionado pelo visitante. Execução concreta varia conforme navegador.
- **Locais:** `src/routes/imoveis.$slug.tsx` e `src/routes/empreendimento.$slug.tsx`.
- **Correção:** aceitar somente URL HTTPS sem credenciais para os pontos de exibição identificados; protocolos `javascript:` e `data:` não são exibidos.
- **Resultado:** testes unitários bloquearam protocolos ativos e preservaram tour HTTPS.
- **Limite:** não foi criada lista fechada de provedores, pois poderia interromper tours existentes. Conteúdo HTTPS de terceiros continua sujeito à confiança no provedor. Validação equivalente na gravação/banco é próxima etapa.

### V4 — Uploads passavam arquivos sem processamento uniforme
- **Gravidade:** média, com requisito de permissão administrativa para explorar.
- **Locais:** `src/lib/image-upload.ts`, formulários de imóvel/empreendimento, upload de foto de corretor/perfil.
- **Correção parcial:** assinatura de raster, decodificação real e reencodificação WebP; rejeição de SVG/HTML em fotos; mensagens seguras e retomada do controle após erro.
- **Resultado:** navegador recusou SVG com nome/MIME PNG e converteu PNG válido para WebP sem upload.
- **Limite:** um administrador pode chamar Storage diretamente e contornar o navegador. Limites de tamanho, dimensões, MIME e validação de conteúdo do lado do servidor permanecem pendentes. Upload SVG de logomarca foi mantido para não retirar funcionalidade.

### V5 — Privilégios SQL mais amplos que o necessário
- **Gravidade:** alta como configuração de privilégio; exploração externa não demonstrada.
- **Local:** concessões das oito tabelas públicas.
- **Evidência:** catálogo SQL inclui TRUNCATE/REFERENCES/TRIGGER para anon/authenticated, além das operações usuais. A API REST não demonstrou uma rota de TRUNCATE; não se deve confundir esse achado com execução anônima comprovada.
- **Recomendação:** revogar privilégios desnecessários, manter somente CRUD autorizado, validar políticas e acessos de admin/CRM. Requer migração aprovada; não aplicada.

### V6 — Abuso do envio público de leads
- **Gravidade:** alta, pela possibilidade de spam e carga no CRM.
- **Local:** `submitLead` e INSERT público permitido em `leads`.
- **Risco:** limites de comprimento não impedem automatização. INSERT direto público também pode contornar o fluxo de envio ao CRM.
- **Recomendação:** proteção de abuso verificada no servidor, limite persistente sob medida ou proteção na borda; considerar retirar INSERT público direto somente depois de confirmar consumidores externos. Não foi implementada mudança sem aprovação.

### V7 — Respostas externas e detalhes técnicos em logs
- **Gravidade:** média.
- **Locais:** `postToCrm`, log/status retornado ao painel e mensagens de erro administrativas.
- **Risco:** serviço externo pode ecoar contatos ou detalhes técnicos em resposta que é persistida. Não foi identificado segredo concreto exposto nesses logs nesta auditoria.
- **Recomendação:** códigos normalizados/redação de dados e política de retenção. Nenhum log real foi apagado nem payload SmartFlow alterado.

### Avisos que não equivalem a invasão comprovada
- `site_settings` é público: as dez chaves atuais foram inventariadas; a política permite que novas configurações privadas sejam expostas no futuro. Recomenda-se allowlist pública e leitura administrativa separada.
- `property-media` é público e listável: esperado para fotos de anúncio, mas inadequado para documentos privados. Não há bucket privado neste projeto; teste de URL de arquivo privado é **não aplicável ao inventário atual**, não uma aprovação para qualquer arquivo futuro.
- Extensão no schema público e `has_role` SECURITY DEFINER: avisos do linter. O corpo de `has_role` é consulta booleana, com caminho de busca fixo, e é usado nas políticas de leitura pública. Não revogar execução indiscriminadamente: pode interromper o catálogo.
- Dependências: análise de cadeia de fornecimento também encontrou avisos em pacotes transitivos e sanitizador. A ausência de achado aprofundado adicional não elimina esses avisos; classificação por uso e correções remanescentes precisam de revisão específica.

## Testes e evidências

| Teste | Resultado |
|---|---|
| Anônimo abre `/admin/leads` | Redirecionado a `/auth`, formulário de login visível |
| Usuário comum abre `/admin` | “Acesso restrito”; sessão válida, papel admin falso |
| CRM leads/imóveis/empreendimentos sem token e com token inválido | Seis respostas HTTP 401 |
| Quatro funções CRM chamadas como anônimo | Todas recusadas por erro de autorização, não apenas falha genérica |
| Mesmas quatro funções chamadas por usuário comum | Todas recusadas por autorização |
| Anônimo consulta leads, papéis e logs pelo serviço de dados | HTTP 200 com zero registros: filtragem de RLS, não vazamento |
| Usuário comum consulta leads/logs e papéis | Sem leads/logs; nenhum papel de terceiro retornado |
| Lead com nome de 201 caracteres enviado ao validador real | Rejeitado antes de criar registro ou chamar CRM |
| E-mail inválido no formulário real de contato | Validação bloqueou envio; zero POSTs gerados |
| PNG válido processado no navegador | Convertido para WebP |
| SVG malicioso disfarçado de PNG | Recusado antes de upload |
| Cinco testes unitários de regras de segurança | Cinco passaram, zero falhas |
| Catálogo → detalhe de imóvel real → agenda | Cinco cards disponíveis; detalhe lido; botão de agenda presente; zero erros de página |
| Produção `/.env`, `/.git/config` | HTTP 403 |
| Produção caminho do cliente privilegiado em `/src` | HTTP 404 |
| Renovação da sessão temporária | Falhou; não valida comportamento de uma sessão criada pelo login normal |
| Histórico Git | 157 commits acessíveis examinados por padrões; nenhum candidato privado encontrado |

As chamadas ao CRM com token válido e operações administrativas de sucesso não foram exercitadas para não enviar dados reais, criar registros nem alterar o serviço externo. A integração foi preservada por inspeção de contrato e revisão das alterações, mas isso **não substitui teste end-to-end autorizado** de envio real.

## Plano de próxima etapa — requer aprovação

1. **Privilégios do banco:** migração não destrutiva para revogar TRUNCATE/REFERENCES/TRIGGER e reduzir acessos desnecessários. Risco: remover uma concessão usada por administração/importação. Validar CRUD e CRM antes/depois.
2. **Configurações públicas:** limitar leitura às chaves públicas inventariadas e preservar leitura global de admin. Risco: ocultar configuração usada por alguma página; inventariar todos os consumidores antes de aplicar.
3. **Uploads:** acordar formatos e tamanhos para fotos e logomarca, mantendo tratamento de SVG; configurar restrições no armazenamento e processamento seguro no servidor. Risco: recusar arquivos legítimos ou marca d'água existente. Não apagar objetos atuais.
4. **Leads e abuso:** definir limite persistente ou proteção na borda. Não há mecanismo padrão de limite por requisição nesta plataforma; solução sob medida exige confirmação do custo, manutenção e risco de bloquear clientes legítimos. Rever INSERT público somente com confirmação dos consumidores.
5. **Sessões/admin:** validar com sessão criada pelo login normal, renovar, ler novamente permissões e testar saída/cache. Se necessário, mover gate de UI para layout protegido sem alterar URLs. Risco: redirecionamentos e recarregamento do painel.
6. **Headers/erros:** introduzir CSP primeiro em monitoramento, inventariando vídeos, mapas, tours, fontes e preview; normalizar logs sem perder observabilidade.
7. **Credenciais e dependências:** não foi evidenciado segredo privado vazado que exija rotação imediata. Se revisão complementar localizar um, rotacionar com coordenação SmartFlow; nunca mudar unilateralmente token/segredo compartilhado. Revisar alertas remanescentes da cadeia de fornecimento.

## O que não foi feito

- Nenhuma migração, revogação de papel, alteração de bucket, rotação de segredo ou restrição de cadastro.
- Nenhum redesign, remoção de funcionalidade ou alteração de dados reais.
- Nenhum teste de força bruta, SQL destrutivo, upload real malicioso ou edição de IDs reais.
- Nenhuma aprovação de renovação de sessão normal, login por senha, CRUD completo, upload persistido ou envio real ao CRM.
- Nenhuma publicação automática. Correções no código do preview precisam de publicação para chegar ao site ao vivo.