# HarmonyPE — Laboratório de Harmonia Musical

Aplicativo Android experimental dedicado à análise harmônica, rearmonização, geometria musical e exploração de transformações de acordes.

**Estado:** planejamento inicial. O roteiro abaixo é vivo: etapas, tecnologias e prioridades podem ser revisadas conforme os testes no smartphone. Não considerar uma etapa concluída sem implementação e critérios de aceitação verificados.

## Direção revisada — música real

O objeto principal é uma música de extensão variável, com acordes na ordem e duração reais, e melodia independente no tempo. Gráficos do campo harmônico são ferramentas auxiliares. Rearmonização mantém a melodia e o tempo, considerando notas sobrepostas e contexto dos vizinhos; a análise de cobertura inicial não substitui análise de função, acento e resolução. Ver `docs/SONG.md`.

## Objetivo

Construir → Analisar → Visualizar → Transformar → Comparar → Ouvir.

O aplicativo não é uma DAW nem um instrumento destinado à execução de músicas em tempo real. O piano é uma ferramenta de entrada de notas e voicings. A reprodução sonora serve para conferir acordes e comparar progressões.

## Requisitos consolidados

- APK Android hospedeiro, instalado poucas vezes, com laboratório atualizado dinamicamente a partir deste repositório.
- Funcionamento musical offline após a instalação/sincronização.
- Interface PT-BR, prioritariamente vertical e responsiva; orientação horizontal quando útil.
- Seletor de piano com pelo menos duas oitavas completas (24 teclas), seleção persistente por toque, notas absolutas e classes de altura; navegação por oitavas, zoom e deslocamento como evolução.
- Entrada também por cifra, fórmula, grau e geometria quando aplicável; baixo e fundamental distinguíveis.
- Visualizações matematicamente coerentes, interativas e sincronizadas com o estado harmônico.
- Todas as técnicas catalogadas e organizadas, com teoria, parâmetros, transformações, exemplos, aplicação, visualização e áudio de conferência.
- Modo de laboratório contextual: selecionar elementos, inspecionar, ajustar propriedades em tempo real, adicionar observações/anotações visuais e enviar solicitações diretamente às Issues do GitHub.
- Histórico, recuperação, identificação da versão em execução, exportação de estado e acompanhamento das solicitações.
- Motor determinístico; IA generativa não é dependência necessária.

## Roadmap vivo

| Etapa | Estado | Entrega / critério principal |
|---|---|---|
| 00 — Documentação | Em andamento | Visão, arquitetura, catálogo inicial, critérios e decisões versionados |
| 01 — APK hospedeiro | Planejada | Instalação Android, pacote inicial embarcado, WebView local, identificação de versão |
| 02 — Atualização do laboratório | Planejada | Baixar bundle versionado, verificar integridade/autenticidade, ativação atômica, rollback e modo seguro; testar atualização sem novo APK |
| 03 — Feedback contextual | Planejada | IDs estáveis, inspetor, editor de propriedades, observações, exportação de contexto, Issues e acompanhamento |
| 04 — Fundação harmônica | Planejada | Notas absolutas, classes de altura, intervalos, acordes, escalas, funções e testes |
| 05 — Construtor de acordes | Planejada | Piano seletor de duas oitavas, identificação de acordes/baixo, reprodução e sincronização |
| 06 — Geometria 2D | Planejada | Polígonos cromáticos, Tonnetz, círculo de quintas, grafo e condução de vozes |
| 07 — Técnicas básicas | Planejada | Substituição, antecipação, baixo, extensões, empréstimos e cadências |
| 08 — Motor de rearmonização | Planejada | Geração de alternativas, validação melódica, pontuação explicável e comparação |
| 09 — Editor de progressões | Planejada | Melodia opcional, ritmo harmônico, reprodução A/B, loop, salvar, histórico |
| 10 — Harmonia avançada | Planejada | Transformações PLR, harmonia não funcional, teoria dos conjuntos, voicings e espaços avançados |
| 11 — Exploração combinatória | Planejada | Busca de caminhos harmônicos multicritério e combinação de técnicas |
| 12 — Integrações e refinamento | Planejada | MIDI/MusicXML opcionais, repertório, exercícios, desempenho e testes de usabilidade |

## Documentação

- [Arquitetura do laboratório](docs/ARCHITECTURE.md)
- [Catálogo de técnicas e representações](docs/HARMONY.md)
- [Plano de entregas e critérios](docs/ROADMAP.md)

## Processo de desenvolvimento

1. Implementar mudanças em pequenos lotes, com testes e commits descritivos.
2. Publicar pacote LAB versionado; APK novo somente para alterações nativas.
3. Testar no smartphone e registrar feedback contextual em Issues.
4. Vincular correções aos respectivos commits/versões; validar no aparelho antes de fechar.
5. Atualizar esta documentação quando decisões mudarem. Não assumir que o roteiro inicial é imutável.

## Distribuição prevista

- **APK:** hospedeiro Android, versão própria.
- **LAB:** bundle web local (HTML/CSS/JS compilado a partir de TypeScript), versão independente.
- **CI:** GitHub Actions para testes, build e distribuição.
- **Segurança:** repositório público; nunca gravar tokens, dados privados ou credenciais no código, bundle, logs ou Issues. Revisar dados antes de publicar.

Tecnologias são propostas e podem mudar mediante evidência prática. Ainda não há APK compilado neste marco documental.
