# DotSky

Live stjernehimmel over Danmark og et interaktivt solsystem, som webside og Android-app.

## Arbejd med en AI-agent i VS Code
Åbn mappen i VS Code. Agenten skal følge `AGENTS.md`, som har regler og opgaver for et mere app-agtigt udtryk.

## Mapper
| Mappe | Indhold |
|---|---|
| `www/` | Selve siden. Ret her; både web og app bruger den |
| `www/js/data.js` | Objekterne og deres tekster (engelsk i `i18n.js`) |
| `www/js/stars.js` | Lokalt HYG-udvalg af stjerner til og med størrelsesklasse 6,5 |
| `www/js/state.js` | Delt tilstand og fælles tegnegrundlag |
| `www/js/i18n.js` | Dansk/engelsk tekst |
| `www/js/astro.js` | Beregning af positioner |
| `www/js/views.js`, `draw.js` | Tegning af himmel og solsystem |
| `www/js/compass.js` | Kompas og "Led mig derhen" |
| `www/js/sheet.js` | Infoarkets indhold, fokus og trækbevægelser |
| `www/js/main.js` | Appens opstart og indledende tilstand |
| `www/css/tokens.css`, `layout.css`, `components.css` | Farve-/typografitokens, layout og komponenter (`style.css` samler dem) |
| `android/` | Android-projektet (Capacitor) |
| `store/` | Ikon, banner, skærmbilleder og tekster til Google Play |

## Web
Se siden lokalt: `npm run web`, og åbn http://localhost:8080.
Læg den på nettet: læg projektet på GitHub, vælg *Settings → Pages → Source: GitHub Actions*, og kør *Udgiv webversionen* under *Actions*.
Infoarket åbner under topbjælken på mobil og går til bunden; på større skærme vises det som sidepanel. På mobil åbner knappen "Kategorier og værktøjer" et rullende panel nederst med fulde, lokaliserede navne og himlen synlig ovenover. Appmenuen samler appindstillinger (sprog og by), hjælp, Om, privatliv, deling og feedback. Tid og dagslys ligger under Kortindstillinger. Objektets opdagelsesår vises før afstand, når det er kendt; fun facts vises kun, når de findes. Navne kan delvist forsvinde ud over skærmkanten, mens objektet stadig er synligt. Paneler og menuer har en synlig luk-knap. Feedback åbner systemets delingsmenu, så brugeren selv vælger modtager. Himmelvisningen tegnes ved ændringer og højst én gang i sekundet i ro; solsystem og kompas er begrænset til 30 billeder i sekundet. Tegning og sensorer sættes på pause, når siden er skjult eller mobilarket dækker hele skærmen. Canvas-opløsningen bruger højst 1,5 gange skærmens pixeltæthed.

Stjernerne er lokale HYG-katalogdata med koordinater for J2000. Større prikker angiver klarere stjerner, og farven viser deres omtrentlige farve. Zoom ind for egennavne og infokort; ved yderligere zoom vises også katalognumre i en mere dæmpet farve. Ukendte eller usikre afstande udelades.

Solsystemet starter ved den valgte dato og animeres som standard med én simuleret dag pr. sekund; hastigheden kan ændres eller sættes på pause. Den faste, vandret rullende oversigt viser navne og symboler, som svarer til mærkerne på objekterne. Planeternes retning beregnes med astronomy-engine, mens baner, afstande og størrelser er forenklede og tilpasset skærmen. Datoen i solsystemvisningen er simulationens dato.

Når du retter filer, så skift cacheversionen i `www/sw.js`, ellers viser browseren den gamle udgave. Synkronisér Android-projektet bagefter med `npx cap sync android`.

## App
**Uden at installere noget:** push til GitHub. *Byg Android-app* laver en test-APK, som du kan hente under *Actions* og installere på din telefon.

**På din computer:** installér Node 22+ og Android Studio, og kør `npm install` og `npm run android`.

## Udgivelse på Google Play
1. App-id'et er `dk.dotsky.app` i `capacitor.config.json`, `android/app/build.gradle` (`namespace` og `applicationId`), `res/values/strings.xml` og Java-mappen under `android/app/src/main/java`. Det kan ikke ændres efter første udgivelse.
2. Test på en rigtig telefon, især kompasset.
3. Lav en nøgle, og gem den og kodeordene et sikkert sted:
   `keytool -genkeypair -v -keystore dotsky.jks -alias dotsky -keyalg RSA -keysize 2048 -validity 10000`
4. Læg disse *secrets* på GitHub: `KEYSTORE_B64` (indholdet af `base64 -w0 dotsky.jks`), `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`. Næste bygning laver en `.aab` til Play.
5. Opret en udviklerkonto i Play Console. En ny personlig konto skal have en lukket test med mindst 12 testere i 14 dage i træk, før du kan søge om udgivelse.
6. Skriv din e-mail i `www/privacy.html`, læg siden på nettet, og indsæt linket i Play Console.
7. Udfyld butiksoplysningerne med filerne i `store/`.
8. Ved hver opdatering: hæv `versionCode` i `android/app/build.gradle`.

## Kendte begrænsninger
- Kompasset bruger en fast misvisning på 5° (Danmark) og er ikke testet på en rigtig telefon.
- Faktateksterne bør kontrolleres, før appen udgives.
- Objekternes billeder er tegninger.

## Licenser
astronomy-engine (MIT). Skrifttyperne Atkinson Hyperlegible og Fraunces (SIL OFL, se `www/fonts/`).

Stjernedata: [HYG Database v4.1](https://github.com/astronexus/HYG-Database), David Nash / Astronexus, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). DotSky bruger et filtreret udvalg af felter og omregner afstande fra parsec til lysår.
