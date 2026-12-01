# Atlas matemático da harmonia

LAB 0.2.2 — primeira implementação. Preserva o mapa harmônico funcional original e compartilha a seleção do piano. Os gráficos de acordes permitem carregar e ouvir tríades/alternativas. Análises de classes de altura são intencionalmente independentes do registro.

| Visualização | Modelo | Limites |
|---|---|---|
| Círculo cromático | Z/12, ângulo 2πp/12 | Não mostra oitavas ou função |
| Quintas | p=7i mod 12, tríades maiores e relativas menores | Proximidade no ciclo, não distância acústica |
| Tonnetz | p=7x+4y mod 12, triângulos maiores e menores | Recorte plano periódico, não um espaço completo de tétrades |
| Vetor intervalar | Contagem de pares não ordenados, IC=min(d,12−d) | Invariante por transposição/inversão; não identifica todos os conjuntos unicamente |
| Fourier | abs(sum exp(-2πikp/12))/cardinalidade, k=1…6 | Espectro simbólico, não FFT do áudio; fase calculada mas não exibida |
| Vizinhança de acordes | atribuição bijetiva de custo L1 mínimo sobre classes circulares | Até 6 classes distintas, cardinalidade igual, sem registro/duplicações, não mede qualidade musical; raio da visualização codifica custo aproximado com deslocamento de base |

## Pesquisa e etapas futuras
- Tonnetz e PLR: https://journals.sagepub.com/doi/10.1177/20592043241246515
- Geometria e espaços de condução de vozes, Tymoczko: https://mtosmt.org/issues/mto.10.16.1/mto.10.16.1.tymoczko.html — próximos: orbifold e condução de vozes com registros reais.
- Vetores intervalares: https://viva.pressbooks.pub/openmusictheory/chapter/interval-class-vectors/ — próximos: forma prima, simetria, conjuntos Z-relacionados.
- DFT e espaços harmônicos, Jason Yust: https://sites.bu.edu/jyust/research/ — próximos: fases complexas e trajetórias.
- Spiral Array, Elaine Chew: https://eniale.kcl.ac.uk/spiral-array-model/ — próximos: espiral tonal e tensões modeladas por contexto.
- Cube Dance, ciclos hexatônicos e hiperesferas: https://baroin.org/mathemusic/videos/ — próximos: caminhos PLR e grafos de tríades com acordes aumentados de ligação.
- Retículas de afinação: distinguir razões justas de temperamento igual e erro em cents.

Não confundir métricas geométricas com percepção universal de consonância ou regras de rearmonização. Validar cada visualização com invariantes, casos conhecidos e teste interativo no Android.

## LAB 0.2.3 — Transformações, conjuntos e fase
- PLR: P(r)=r, L(major r)=minor r+4, R(major r)=minor r−3; inversas para menor. BFS no grafo de 24 tríades minimiza número de operações, não semitons ou preferência musical. Fonte: https://viva.pressbooks.pub/openmusictheory/chapter/neo-riemannian-triadic-progressions/
- Conjuntos: representante lexicográfico de toda a órbita T/I (não denominado forma prima de Forte ou Rahn). Exibe complemento, cardinalidade da órbita, estabilizadores T/I e classes Z-relacionadas entre cardinalidades 4–8, computadas por enumeração dos 4096 subconjuntos. As alternativas são tocáveis. Fonte: https://viva.pressbooks.pub/openmusictheory/chapter/set-class-and-prime-form/
- Fourier: seis planos complexos normalizados, fase em graus com convenção exp(-iθ). Fase não definida para coeficiente nulo. Fonte: https://open.bu.edu/items/80fd52de-5afa-4657-845a-57e5ad504d2c
- O áudio do atlas possui identificador próprio, de modo que silenciar o atlas não interrompe diretamente fontes distintas.

## LAB 0.2.4 — Geometria de progressões
- Matriz simétrica para sequência atual ou original (até 24 acordes), com três métricas: distância circular por atribuição de classes (mesma cardinalidade, até seis classes), custo MIDI absoluto por pareamento ordenado (mesmo número de notas), e distância de Jaccard (1 - |A∩B|/|A∪B|, inclusive cardinalidades diferentes). Escala de cor independente por matriz; comparar valores numéricos, não intensidade entre matrizes.
- Trajetória complexa de Fourier: F_k normalizado para cada acorde, k=1..6; segmentos temporais conectam coeficientes. Pontos coincidentes agrupados, toque alterna exemplos. Não é uma representação de duração, tensão ou trajetória acústica.
- Condução por registro MIDI: correspondência ordenada em uma dimensão minimiza custo L1 entre listas de mesma cardinalidade. O pareamento não prova identidade de voz, não aplica restrições contrapontísticas; não atribui vozes para cardinalidades diferentes.
- Fonte das visualizações: cópia das progressões existentes, sem alterar a sequência original ao ouvir gráficos. Nenhum modelo externo ou dependência adicional.

## LAB 0.2.5 — Cube Dance e toro harmônico
- Cube Dance: 28 vértices (24 tríades maiores/menores + 4 classes aumentadas), 48 arestas de distância circular L1 unitária, quatro ciclos hexatônicos P/L e ligações por aumentadas. BFS calcula caminho mínimo em arestas. Disposição plana própria de quatro hexágonos, não reprodução da figura histórica. Fonte: https://mtosmt.org/issues/mto.10.16.1/mto.10.16.1.tymoczko.html
- Toro harmônico: Z4 × Z3 com p = 3u + 4v mod 12; geradores (1,0), (0,1), (1,1) representam terças menores, maiores e quintas. Projeção ortográfica de superfície toroidal parametrizada, rotação/inclinação, seleção de notas e arestas destacadas. A geometria visual não representa uma métrica acústica; cruzamentos na projeção não são vértices. Faixa de botões permite acessar notas sobrepostas. Fonte: https://pmc.ncbi.nlm.nih.gov/articles/PMC6524979/
- Os dois modelos são sincronizados com a seleção do piano e possuem áudio de exploração, sem alterar a progressão armazenada. A profundidade do toro usa ordenação aproximada e não um renderizador 3D de superfícies.

## LAB 0.3.0
O Atlas passa a focar a música: acorde selecionado da sequência ou exploração livre explícita; timeline harmonia/melodia e visualizações de sequência em janelas de 16 acordes (sem truncar a música). Matriz compara pares dentro da janela; o eixo temporal usa batidas absolutas. A cobertura melódica é duração de notas integrantes do acorde, não julgamento de consonância, acento, preparação ou resolução. As preparações dividem a duração do acorde-alvo sem deslocar os eventos melódicos. Os gráficos ainda não incluem todas as métricas melódicas diretamente.

## LAB 0.3.2
Mapa de compatibilidade melódica por trecho (índice contextual e cobertura direta, escala fixa 0–100), com inspeção dos eventos. Linha do tempo colore fragmentos de nota por papel local; uma nota sustentada pode mudar de classificação em uma fronteira harmônica. A comparação original/atual usa a mesma melodia, janelas de 16 segmentos e métrica heurística, não uma medida objetiva de qualidade musical.

## LAB 0.3.3
Trajetória tonal local no eixo de quintas, janela real de até 8 batidas por acorde, hipóteses maiores/menores e ambiguidade (correlação <0,4 ou margem <0,08). Seleção por trecho e comparação original/atual. Não constitui confirmação de modulação ou função tonal.
