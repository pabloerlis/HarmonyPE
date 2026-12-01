# Estúdio HarmonyPE — LAB 0.3.4

## Referências
- Android Developers: https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns — navegação primária e secundária, adaptação à largura.
- BandLab Studio: https://help.bandlab.com/hc/en-us/articles/115002945153-Getting-Started-with-the-BandLab-Studio — organização por tarefas e transporte musical.
- Flat: https://help.flat.io/en/music-notation-software/discover-the-interface/ — ferramentas de edição contextual.

## Decisões
Música é a entrada padrão. Rearmonizar reúne propostas locais e globais, com seletor de acorde. Analisar agrupa atalhos relevantes à música real e catálogo completo em grupos. Acordes reúne piano e mapa expandido. Transporte A/B/play/stop permanece disponível; edição de duração, melodia textual e referência ficam recolhidas. Menu de laboratório separado. Paleta escura com acento turquesa, controles ≥48px salvo widgets especializados, rótulos legíveis, foco visível, navegação por aria-current e alvos sem emojis. Scroll independente por destino durante a sessão. Compatibilidade com protocolo host 4 e dados existentes. Nenhuma alteração de algoritmo nesta etapa. Teste estático de contrato DOM e testes musicais no CI. Ainda não é uma validação visual em WebView real; testar em retrato, paisagem, teclado aberto, modo inspeção e importação.
