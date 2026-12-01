# Motores originais (separados do APK)

O catálogo fixa revisão, tamanho e Git blob de cada arquivo original. O downloader obtém os arquivos dos autores, sem alterá-los. Não há cópias de código ou pesos de terceiros no repositório. CHAMELEON e Jazzify não têm licença explícita localizada; uso privado não equivale a licença de redistribuição.

## Escopo desta etapa

- CHAMELEON: os 10 idioms treinados originais, funções de observação e cHMM originais; adaptador de linha do tempo. A seleção de modo é explícita ou pelo maior vocabulário. Cadências, fusão e BBVL ainda não conectados.
- Jazzify: classes Swingifier e Bossaifier originais; extensões e acompanhamento, com a melodia original preservada no resultado.
- Continuator: classe SequenceModel original, corpus original e restrições. Ainda não integrado à melodia do HarmonyPE.
- FlexChord: artigo e site oficiais; código original não localizado.
- ChoCo: corpus, não um motor treinado. Licenças por partição.
- Tymoczko, Lerdahl, Tonnetz e Viterbi: teorias/algoritmos, não checkpoints.

Os adaptadores são independentes do APK atual. A CI de validação roda somente com permissão de leitura, sem segredos e sem publicar os arquivos originais. O runtime Python Android e a integração à interface ainda estão pendentes. Não confundir os antigos perfis heurísticos do APK 0.6.0 com os originais.

`python models/originals/acquire.py all` baixa e verifica os arquivos em cache ignorado pelo Git. O runner exige dependências Python próprias dos autores. Não carregar arquivos pickle de terceiros sem validação.
