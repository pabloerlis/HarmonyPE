# Protótipo 0.1.0

Fundação do hospedeiro Android: Activity Java, WebView local sem acesso à rede, seletor de duas oitavas, identificação limitada de acordes, polígono e audição por síntese. Java foi escolhido para evitar dependência do plugin Kotlin neste primeiro host; pode ser revisto. O laboratório inicial está em JS estático, antes da migração ao TypeScript e ao bundle distribuível.

Ainda não inclui atualização dinâmica, assinatura, feedback contextual funcional, Tonnetz, rearmonização, persistência ou validação em dispositivo. Os IDs data-component iniciam a identificação contextual. A compilação e teste são marcos separados.

Build: JDK 17, Gradle 8.10.2, Android SDK 35. Executar `gradle -p android-host :app:assembleDebug`. O APK de debug é para uso experimental. A assinatura de distribuição e a continuidade de instalação entre builds precisam ser definidas antes da primeira versão de distribuição regular.
