# Original engines — experimental Android host

Branch android-original-runtime. Main remains stable. No original source, trained idiom or corpus is included in the APK or republished. The catalog and adapters are HarmonyPE files. Download originals from the pinned upstream revisions only after explicit user request. Cached files are validated before execution. Pickle and upstream Python are executable; the pin is an integrity check, not a security audit. This experimental bridge runs in the application process and is not a security sandbox.

## Stage
- Chaquopy/Python 3.10, arm64-v8a and x86_64, Android API 24+.
- Native menu: install Jazzify or CHAMELEON, run an original engine on the built-in fixture or current song.
- Current song: actual notes and durations, detected global key, existing tempo, fixed 4/4 (meter UI unavailable). Result is displayed without automatic editing.
- Dependencies use versions with Android wheels rather than the Ubuntu CI versions. Native wheels may not support 16 KiB page devices; validate separately.
- Continuator remains in the desktop CI until vo-regular-bp dependency and melody constraints are integrated. CHAMELEON cadence, blending and BBVL remain separate tasks.
- No APK is considered validated until build and on-device execution pass. Runtime dependencies add APK size; the downloaded originals do not.
