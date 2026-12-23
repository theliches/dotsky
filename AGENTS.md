# DotSky: instruktioner til AI-agenten

Appen hedder DotSky: en stjernekigger til mobil og web.

## Regler
- Svar på dansk. Al tekst i appen findes på dansk og engelsk (`tr(da, en)` og `www/js/i18n.js`).
- Ret som udgangspunkt i `www/`; opgaver, der specifikt kræver ændringer i Android, projektmetadata eller butiksmateriale, må også ændre de relevante kilder. Kør `npx cap sync android` bagefter. Ret ikke i `android/app/src/main/assets`.
- Almindelig HTML, CSS og JavaScript uden byggetrin. Filerne i `www/js` indlæses i fast rækkefølge og deler globale navne.
- Appen skal virke uden internet: ingen CDN-links.
- Lav én opgave ad gangen, test i browseren (`npm run web`), og vis mig resultatet, før du går videre.
- Hæv versionsnavnet i `www/sw.js`, når filer i `www/` ændres.

## Opgaver: mere app-agtigt
1. Omdøb til DotSky: titel, `manifest.webmanifest`, `capacitor.config.json`, Android app-id `dk.dotsky.app` (også Java-mappen og `strings.xml`), butikstekster og ikoner. Skal ske før første udgivelse. (implementeret)
2. Fanelinje nederst: Himlen, Solsystemet, Søg, Indstillinger. Flyt sprog, by og dagslys til Indstillinger, så toppen kun viser navn og tid. (implementeret)
3. Gør kategorifiltrene til en skuffe, der kan åbnes og lukkes. (implementeret)
4. Gør info-boksen til et "bottom sheet" på mobil, som kan trækkes op og ned. (implementeret)
5. Kort velkomst første gang: vælg sprog og by, og forklar kompasset. (implementeret)
6. Diskret vibration, når kompasset rammer objektet (`@capacitor/haptics`). (implementeret)
7. "I aften": liste over det bedste at se efter solnedgang. (implementeret)
