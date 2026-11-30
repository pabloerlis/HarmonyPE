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
