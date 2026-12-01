# Plano de entregas e critérios de aceitação

Planejamento adaptável; atualizar este arquivo e o README sempre que uma decisão mudar. Status: [ ] planejado; [x] verificado. Não confundir código enviado com build ou teste bem-sucedido.

## Fase 0 — Fundação documental
- [ ] Consolidar visão, arquitetura, catálogo e critérios; revisar com usuário.

## Fase 1 — APK base
- [x] Criar projeto Android hospedeiro, UI local embarcada, layout responsivo PT-BR. Código inicial em `android-host/` (host Java, HTML/CSS/JS embarcado). A validação visual ainda depende do aparelho.
- [x] Gerar APK de teste por CI, publicar caminho de download verificável, identificar versão. Build 0.1.0 validado pelo GitHub Actions (46432350739); [APK publicado](https://github.com/pabloerlis/HarmonyPE/releases/tag/host-v0.1.0-build-46432350739).
- [ ] Instalar e abrir offline no smartphone; confirmar com usuário.

## Fase 2 — Atualizações LAB
- [ ] Manifesto, versão/commit, pacote autocontido, assinatura/hash e versão mínima do host. Implementado manifesto + SHA-256 + protocolo; assinatura independente pendente.
- [ ] Publicação CI e download pelo APK; progresso e changelog implementados, validação de ponta a ponta pendente.
- [ ] Aplicação atômica, recuperação, rollback e modo seguro implementados no código; testes em aparelho e falhas de rede/adulteração pendentes.
- [ ] Demonstrar atualização visual/algorítmica sem novo APK.

## Fase 3 — Desenvolvimento contextual
- [ ] Registro de componentes e subelementos, menu contextual e inspeção implementados; edição reversível em tempo real implementada no LAB 0.1.5 (escala visual, deslocamento, opacidade, aplicar/desfazer/padrão); validação no aparelho pendente.
- [ ] Observação, seleção, rascunho local e cópia JSON implementados; histórico local múltiplo implementado no LAB 0.1.6; marcações numeradas no componente implementadas no LAB 0.1.7, com notas e coordenadas normalizadas, cancelamento transacional no LAB 0.1.8; logs e captura de tela pendentes.
- [ ] Autenticação por token granular em memória, revisão nativa e POST de Issue implementados; fila local múltipla com envio individual e histórico de confirmações implementada no LAB 0.1.6; consulta de Issues, recibo nativo e recuperação por ID implementados no HOST 0.4.0/LAB 0.1.9; deduplicação global garantida e teste real pendentes.
- [ ] Validar Issue real com feedback autorizado; estratégia de imagens e automação de agentes separadas.

## Fases 4–6 — Laboratório musical inicial
- [ ] Núcleo com notas absolutas, classes, acordes, escalas, intervalos, tonalidade, funções e testes.
- [ ] Piano de duas oitavas selecionável, navegação que preserva seleção, cifra, fundamental/baixo, reconhecimento de múltiplas hipóteses, áudio local.
- [ ] Atlas matemático LAB 0.2.2: círculo cromático, quintas, Tonnetz de tríades, vetor intervalar, magnitude DFT e vizinhança por custo mínimo de condução (classes distintas de mesma cardinalidade até seis). Testes adicionados; validação visual no aparelho, PLR, Spiral Array, orbifolds e demais representações pendentes. Ver `GEOMETRY.md`.
- [ ] Validar toque, zoom, desempenho, legibilidade e orientação no smartphone.

## Fases 7–9 — Rearmonização
- [ ] Primeiro lote de operadores implementado no LAB 0.2.0: substituição diatônica, trítono, empréstimo modal, inversão, extensão de sétima e preparação V7/SubV7. Demais famílias pendentes.
- [ ] Gerar alternativas e justificar compatibilidade com melodia/baixo; controlar técnicas, tensão, complexidade, cromatismo, estilo e movimento das vozes.
- [ ] Editor inicial de progressões, nota melódica opcional, referência A/B e reprodução sequencial implementados no LAB 0.2.0; ritmo por acorde (0,5–8 tempos), BPM de 40–200, loop e destaque de reprodução implementados no LAB 0.2.1; validação no aparelho, projetos múltiplos e exportação pendentes.
- [ ] Testes por técnica, transposição, inversões, grafia e contraexemplos.

## Fases 10–12 — Expansão
- [ ] PLR, harmonia atonal/modal, conjuntos, voicings avançados, espaços 3D se úteis.
- [ ] Busca de caminhos entre acordes, composição de operadores e limites de recursos.
- [ ] Repertório, exercícios, MIDI/MusicXML opcionais, refinamento e desempenho.

## Política de mudança

Registrar motivo, impacto, alternativa e validação de decisões arquiteturais. Manter etapas pequenas, reversíveis e testáveis. Preferir atualizações do LAB; recompilar host apenas quando necessário. Acompanhar melhorias por GitHub Issues e relacionar commits/versões. Não fechar solicitação antes de confirmação quando exigir teste no smartphone.

### LAB 0.2.3
- [ ] Atlas ampliado com PLR e caminho mínimo, simetrias T/I, classes Z-relacionadas e fases DFT. Testes matemáticos adicionados; publicação e validação Android pendentes.

### LAB 0.2.4
- [ ] Matriz de três métricas, trajetórias complexas e condução MIDI entre pares da progressão original ou atual; testes de invariantes adicionados, validação no aparelho pendente.

### LAB 0.2.5
- [ ] Cube Dance com 28 vértices, 48 arestas e caminhos mínimos; toro harmônico rotativo com 12 classes e 36 arestas; testes matemáticos adicionados, validação no aparelho pendente.

## Revisão de direção — LAB 0.3.0
A música real (sequência ordenada de duração arbitrária dentro dos recursos do aparelho, melodia independente e tempo musical) torna-se a unidade principal. Campo harmônico e exploração isolada são auxiliares. Implementação inicial: remover limite de 24 acordes, paginação, eventos MIDI monofônicos absolutos, análise por sobreposição temporal, preservação do tempo na rearmonização, reprodução A/B com melodia e gráficos por trechos. Próximos: entrada MIDI/MusicXML, editor piano-roll, métrica de acento/ornamentos/resolução, detecção de tonalidade local, otimização global e validação no Android.

### LAB 0.3.1 / HOST 0.5.0
- [ ] Importação MIDI local com seleção de trilha/canal, grade harmônica, segmentos sem acorde, preservação da duração e primeira harmonização de melodia isolada. Testes adicionados; compilação, assinatura/instalação e validação Android pendentes. MusicXML e análise de ornamentação continuam pendentes.

### LAB 0.3.2
- Análise contextual de ornamentos e ranking de candidatos, prévia com melodia, gráfico de compatibilidade e timeline por papel. Testes adicionados; validação Android pendente. Próximo: métrica com compassos, tonalidade local, editor piano roll, MusicXML e busca global.

### LAB 0.3.3
- Trajetória tonal local e otimização de música inteira em grafo de candidatos com pesos, prévia e aplicação reversível. Próximos: custo dependente da harmonia de saída, voicings, subdivisões e cadências, MusicXML e piano roll.

### LAB 0.3.4 — Redesign do estúdio
- Quatro destinos: Música, Rearmonizar, Analisar, Acordes. Transporte fixo, atalhos por tarefa, controles avançados recolhidos, agrupamento dos gráficos, laboratório em menu separado. Mantidos IDs dos controles e funções musicais. Validação visual no Android pendente.

### LAB 0.3.5
- Editor unificado com faixa de melodia e harmonia alinhadas, inserção por toque, edição contextual, extensão e lacunas sem deslocamento temporal. Próximas melhorias: arrastar/redimensionar, zoom por gesto, compassos e edição multifaixa.
