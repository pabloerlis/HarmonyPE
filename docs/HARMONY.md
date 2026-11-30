# Catálogo inicial — Harmonia e geometria

Taxonomia viva; uma técnica pode pertencer a várias famílias. Cada entrada tem ID, nome PT/EN, categoria, teoria, entradas, pré-condições, parâmetros, regras, candidatos, contraexemplos, métricas, explicação, referências, visualizações e exemplos originais.

## Famílias

1. Substituição: graus relativos e antirrelativos (dependentes do contexto funcional); diatônica; funcional; cromática; modos/empréstimo modal; mediante cromática; notas comuns; trítono; equivalências.
2. Antecipação/preparação: dominantes individuais/secundários; II–V–I maior/menor; SubV7; dominantes estendidos/suspensos; diminutos de preparação; aproximações cromáticas; backdoor; cadências em grau fixado; ciclo de quartas.
3. Baixo: inversões; baixo diatônico e cromático; pedal; linha ascendente/descendente; movimento contrário à melodia; ostinato; clichês.
4. Estrutura: extensões 7/9/11/13; tensões alteradas; sus; diminutos/aumentados; quartais/quintais; poliacordes; upper structures; voicings abertos/fechados; drop 2/3; sem fundamental.
5. Tonal/modal: modulação direta, pivô, cromática, enarmônica; intercâmbio modal; tonicalização; escalas simétricas; harmonia modal; harmonia negativa (eixo parametrizado).
6. Geometria: PLR neorriemanniano, composição PLR, transposição, inversão/reflexão, rotações, ciclos hexatônicos e octatônicos, notas comuns.
7. Não funcional/atonal: conjuntos de classes de altura, forma normal/prima, vetores intervalares, serialismo, cromatismo livre, politonalidade, planing cromático/diatônico, simetrias, condução independente da tonalidade.
8. Combinação e repertório: rearmonização melódica e de progressões, expansão cadencial, redução, ritmo harmônico, combinação de operadores, arranjos e otimização de vozes.

## Modelo musical

Nota absoluta (MIDI 0–127), grafia enarmônica e contexto; classe de altura = MIDI mod 12. Acorde mantém lista de vozes, duplicações, baixo, fundamental explícita ou hipótese, qualidade, cifra, função contextual, posição/duração. Não confundir acorde e conjunto de classes. Existem 4095 conjuntos não vazios; voicings são espaço diferente. Separar grafia, identidade, função e disposição. Reconhecimento pode apresentar várias hipóteses em vez de forçar um nome.

Piano: seletor persistente de pelo menos 24 teclas, duas oitavas visíveis; tocar alterna seleção, não é instrumento de performance. Seleção fora da janela preservada. Deslocar janela não transpõe seleção. Transposição é ação separada. Baixo real = menor altura, fundamental pode ser diferente. Entrada por cifra, intervalo, grau e geometria quando aplicável. Áudio local para escutar acorde simultâneo/arpejado e progressões A/B.

## Representações

- Polígono cromático (12 vértices em ordem de semitons; transposição = rotação, inversão de classes = reflexão; não distingue voicing).
- Tonnetz triangular (tríades M/m; arestas de 3ª menor, 3ª maior e 5ª; PLR preserva duas classes; não aplicar triângulos indiscriminadamente a tétrades).
- Círculo de quintas/quartas: tonalidades, dominantes, modulação e funções.
- Grafo de acordes: arestas tipadas/direcionadas, custo e justificativa; distinguir substituição, preparação e resolução.
- Condução de vozes/piano roll: notas absolutas e deslocamento individual; tratar duplicações, cruzamentos e registro.
- Vetores intervalares, espiral cromática, espaços geométricos 3D/toro, mapa de tensão (heurística dependente de contexto), partitura opcional.

Cada visualização possui regras explícitas e limitações; nem toda técnica cabe no mesmo espaço. Zoom, pan, seleção, animação, comparação antes/depois e áudio onde aplicável.

## Motor

Operadores puros e parametrizados produzem alternativas justificadas. Exemplo: alvo r; dominante (r+7) mod 12; SubV7 (r+1) mod 12; ii (r+2) mod 12; qualidade e resolução dependem do alvo/contexto. Não confundir simples aproximação por semitom com substituição tritonal funcional.

Analisar tonalidade, funções e ritmo; gerar candidatos; validar notas melódicas estruturais e tensões admissíveis; classificar por função, condução de vozes, notas comuns, cromatismo, tensão e estilo. Preservação de melodia/baixo configurável. Pontuação explicável, não juízo estético absoluto. Busca em grafo/feixe/otimização multicritério com limites de tempo e tamanho. Sem melodia informada, não afirmar compatibilidade melódica.

## Referências a consultar

Randy Felts, Reharmonization Techniques; Mark Levine, The Jazz Theory Book; Dmitri Tymoczko, A Geometry of Music; Joseph N. Straus, Introduction to Post-Tonal Theory; David Lewin, Generalized Musical Intervals and Transformations; Open Music Theory. Usar exemplos próprios e respeitar licenças.

## Mapa harmônico expandido (LAB 0.1.1)

Visualização radial por grau, com sete acordes diatônicos no anel interno (tríades ou tétrades), e anéis externos de V7 e SubV7 de preparação ou empréstimos do modo paralelo. Somente candidatos com ao menos uma classe de altura externa à escala aparecem nos anéis externos. Preparações para tríades diminutas não são geradas neste protótipo. Acordes selecionáveis carregam o piano; a tonalidade é escolhida explicitamente. Maior e menor natural suportados. A distância radial é categórica, não métrica de tensão ou condução de vozes. A relação de empréstimo é por grau, não resolução obrigatória. Futuras expansões: ii–V, diminutos de passagem, mediantes cromáticas, outros modos, tensões, relações entre acordes e filtros combináveis.

## LAB 0.2.0 — editor de progressões e operadores iniciais

Progressão local de até 24 acordes, seleção por piano/mapa, reordenação, referência A/B, reprodução sequencial de duração fixa e desfazer na sessão. Operadores puros: substituição diatônica heurística com duas classes comuns, extensão de sétima, inversões, empréstimo de mesmo grau fundamental, trítono de dominante e inserção de V7/SubV7 antes do alvo. Filtro opcional de classe melódica para substituições exige pertencimento ao acorde; não valida ritmo, tensão melódica admissível ou preparação inserida. Sem nota informada não há garantia de compatibilidade. Funções diatônicas são aproximações, não análise de contexto completo; menor natural com regra conservadora. Reconhecimento ambíguo prefere fundamental explicitada pelo mapa quando disponível. Voicings gerados em posição próxima a MIDI 48, sem otimização global de vozes.
