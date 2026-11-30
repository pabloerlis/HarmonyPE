# Arquitetura do HarmonyPE Lab

## Decisões iniciais (revisáveis)

Hospedeiro Android Kotlin + WebView local; laboratório HTML/CSS/TypeScript, SVG/Canvas/WebGL e áudio de conferência via Web Audio. Usar bibliotecas livres quando úteis. Avaliar compatibilidade e desempenho antes de consolidar dependências. O núcleo harmônico deve ser independente da UI. Não carregar DEX/JAR nativos remotamente.

## Distribuição e segurança

- APK instala pacote LAB de recuperação e infraestrutura nativa: armazenamento privado, atualização, WebView, autenticação, feedback e interfaces nativas mínimas.
- GitHub Actions gera bundle estático autocontido, manifesto com versão LAB, commit, compatibilidade do host, hashes e assinatura. Publicar artefatos/releases acessíveis pelo app; não depender de artefatos temporários para distribuição.
- Atualizador verifica manifesto, autenticidade e hashes, protege contra path traversal e zip bombs, valida compatibilidade, instala em diretório temporário, ativa atomicamente e retém versão anterior. Nunca executar bundle inválido. A chave pública fica no host; chave de assinatura fora do repositório. Definir procedimento de recuperação/rotação.
- Modo seguro e painel de atualização nativos independentes do LAB; rollback, recarregar, logs, status, canal experimental/estável e commit ativo. Sem internet, manter versão local.
- WebView serve somente conteúdo local aprovado; restringir navegação externa, permissões, origens e bridge. Token nunca acessível ao JS. Separar dados do usuário do bundle para preservar projetos.
- Alterações no host, permissões, APIs nativas ou protocolo incompatível exigem APK novo. Distribuição experimental privada por instalação direta; política de loja deve ser reavaliada antes de publicar.

## Organização proposta

```text
android-host/
laboratory/
  src/
    harmony-core/
    techniques/
    geometry/
    audio/
    components/
    contextual/
  assets/
distribution/
tests/
docs/
.github/workflows/
```

## Feedback contextual

Cada componente interativo terá ID estável, tipo, tela, módulo e referência de origem mapeados à versão. Pressionamento prolongado ou modo inspetor dedicado, sem interferir nos gestos normais; seleção também de subelementos geométricos. Menu: melhoria, bug, aparência, comportamento, posição, dimensões, propriedades e inspeção. Alterações tipadas, reversíveis e pré-visualizadas; não editar código arbitrário por meio do app.

Capturar ID, revisão/versão, tela, contexto harmônico (notas, tonalidade, progressão, técnica), propriedades antes/depois, resolução, logs pertinentes, texto, anotações visuais opcionais. Permitir agrupar várias marcações e revisar o envio. Nunca enviar tokens, dados privados ou logs sem filtragem. Exportar JSON local mesmo sem conexão.

Integração: criar Issue no repositório HarmonyPE via API GitHub, com resumo e JSON formatado. Autenticação nativa com token granular limitado a Issues (ou fluxo OAuth/Device Flow se configurado); proteger credenciais usando Android Keystore. Nenhum segredo embutido. Capturas de tela não têm upload genérico garantido pela API de Issues; validar uma estratégia explícita e autorizada antes de publicar imagens. Repositório público: alertar e solicitar confirmação antes do envio.

Fila local com identificador único, tentativas controladas, deduplicação e confirmação pelo ID real da Issue. Consultar estado, comentários, labels e versão de correção; validação pelo usuário. Envio não implica execução automática por IA; agente/automação é etapa separada. Permitir ajustes locais e desfazer; mudanças só viram padrão após implementação/versionamento.

## Versionamento e qualidade

Versões HOST e LAB independentes; commit exibido no app; alterações no catálogo com IDs/versionamento. Testes matemáticos, regressões, responsividade, acessibilidade, segurança de updates, recuperação e reprodução sonora. Testar no smartphone antes de considerar entrega validada.

## Implementação do host 0.2.0 — canal experimental

Host Java nativo, interface musical em origem virtual HTTPS exclusivamente local, sem bridge JavaScript, rede bloqueada para conteúdo LAB via interceptação e CSP. O painel nativo consulta releases públicas `lab-vX.Y.Z-RUN` do repositório fixo, baixa manifesto e ZIP por HTTPS com redirecionamentos restritos, verifica SHA-256 e tamanho, extrai somente arquivos planos permitidos com limites, ativa por ponteiro persistente atômico e conserva versão anterior. Modo seguro usa os assets embarcados. CI LAB independente da CI host. Incrementar `distribution/lab-version.json` a cada entrega. **Confiança inicial: HTTPS/GitHub e SHA-256, não assinatura criptográfica independente.** A chave pública e secret de assinatura ainda precisam ser provisionados; não considerar o requisito de assinatura concluído. Não armazenar chaves privadas no repo. Validação no dispositivo, testes de adulteração e recuperação ainda pendentes.

## Host 0.3.0 / LAB 0.1.4 — feedback contextual inicial

Modo de inspeção explícito com IDs estáveis, seleção sem disparar ações, dimensões do elemento e snapshot harmônico. Rascunho único em localStorage, exportação por cópia JSON, revisão nativa e publicação de Issue pública via endpoint fixo do GitHub. Token granular Issues: Read and write, informado em diálogo Android, somente em memória da sessão; não existe bridge JavaScript para credenciais ou acesso direto à rede. O comando de revisão é uma navegação local interceptada pelo host e requer confirmação nativa antes da publicação. Nenhuma Issue automática. Protocolo host 2. Em caso de resposta ambígua, preservar rascunho e solicitar conferência de Issues antes de reenviar. Edição visual, fila múltipla, imagens, deduplicação automática, persistência protegida do token e acompanhamento são futuras etapas. Testes reais de publicação exigem autorização no dispositivo.

## LAB 0.1.5 — edição visual contextual

Ajustes tipados e limitados por componente: escala visual, posição X/Y e opacidade. Prévia imediata via regras CSSOM em folha local dedicada; não aceita CSS/JS arbitrário. Aplicar persiste os overrides por ID no localStorage; desfazer recupera o valor anterior da sessão de edição e Padrão restaura os valores originais após aplicar. Fechar descarta prévia não salva. O JSON de feedback inclui before/after, unidades e indicador saved. Ajustes são locais, não alteram o código no GitHub. Escala e deslocamento são transformações visuais, não reflow; podem sobrepor elementos. Alterações nativas desnecessárias, protocolo 2 preservado. Testar no aparelho.

## LAB 0.1.6 — fila de feedback

Até 50 solicitações locais com ID individual, snapshot harmônico, propriedades visuais, edição, exclusão e estados pendente/enviada. Rascunhos existentes são recuperados; troca de componente salva a solicitação anterior se houver observação. Envio individual pelo fluxo nativo já existente, sem novo APK. Estado enviada somente após callback do host confirmando a criação. Não repetir automaticamente POST ambíguo; número da Issue e deduplicação no servidor ainda exigem evolução nativa. Nenhum envio automático.

## LAB 0.1.7 — marcações gráficas

Overlay SVG temporário sobre o componente real selecionado, com destaque do contorno e até 12 pontos numerados. Coordenadas x/y normalizadas no retângulo visual do componente (0 a 1), nota opcional de até 180 caracteres por ponto. Desfazer último ponto, remover individualmente, limpar e concluir. Pontos preservados no rascunho e na fila de feedback; enviados no campo annotations do JSON existente. Nenhuma captura de tela ou upload de imagem. Sem nova API nativa. Validação de toque no aparelho pendente.

## LAB 0.1.8 — cancelamento de marcações

Sessão temporária com cópia dos pontos anteriores. Cancelar (ou Escape) restaura o estado inicial sem gravar as edições; Concluir confirma os pontos da sessão, inclusive a exclusão intencional. Fechamento programático cancela. O botão Cancelar permanece habilitado mesmo sem pontos. Barra em duas colunas para telas estreitas. Sem alteração de host.

## HOST 0.4.0 / LAB 0.1.9 — acompanhamento de Issues

O host registra o recibo ID→número após HTTP 201 em armazenamento privado e envia o número ao LAB. Evita reenviar um ID com recibo nativo. Links locais com gesto de usuário permitem GET de Issue ou busca pública por ID quando o número está ausente. Verifica o ID no corpo original, rejeita PRs e correspondências múltiplas. Busca indexada pode atrasar: resultado ausente não garante inexistência. Sem retentativas automáticas de POST. Estado remoto, marco, etiquetas e versão indicada por etiqueta `fixed-in:lab-vX.Y.Z` são armazenados localmente; encerramento não prova validação no dispositivo. Etiqueta de correção será aplicada pelo desenvolvedor somente quando houver versão correspondente. Protocolo 3. Token continua restrito ao host e em memória; sem assinatura independente do bundle, como nas versões anteriores. Testes reais no aparelho pendentes.
