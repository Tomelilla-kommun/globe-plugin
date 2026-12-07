# Origo Globe 2.0.0 – releaseanteckningar

## För befintliga användare

Detta är en säkerhetsrelease utan nya GIS-funktioner. Den uppdaterar beroenden och byggverktyg, rättar Tersers source-map-hantering och gör resurs-URL:erna oberoende av byggdatorns sökvägar. Byt hela pluginpaketet och behåll befintlig kartkonfiguration. De separat utvecklade GIS-förbättringarna ingår inte.

Cesium **1.141.0**, OpenLayers **10.7.0** och Ol-Cesium **2.23.0** samt befintlig Ol-Cesium-patch är bevarade. Origos kärna och pluginets GIS-källkod har inte ändrats.

## Säkerhet och verifiering

- Riktade säkerhetsuppdateringar av beroenden och byggverktyg, inklusive Terser **5.51.3** för GHSA-6jpm-p5cq-9q44 / CVE-2026-140012.
- Både `npm audit` och `npm audit --omit=dev` rapporterar **noll sårbarheter den 7 december 2026** för den verifierade låsfilen.
- Ren `npm ci`, Ol-Cesium-patch, `npm ls --all` och samtliga åtta automatiserade regressionstester är verifierade.
- Den ordinarie manuella acceptanstestningen av föregående kandidat är avslutad. Produktionsfilerna för 2.0.0 är byteidentiska med den kandidaten; endast versionsmetadata och dokumentation ändras i slutberedningen.
- Produktionsbygget är reproducerat med Node.js 22.15.0/npm 10.9.2 och Node.js 24.22.1/npm 11.19.1.
- Inga JavaScript-source maps, inbakade lokala byggsökvägar eller lokala autentiseringsuppgifter har hittats i det kontrollerade paketet. CSS-kartan saknar inbäddad källtext och absoluta källsökvägar.

Noll auditposter är inte en garanti för all inbakad kod eller framtida säkerhetsläge. Terser Webpack Plugin har fortfarande en separat dokumenterad begränsning i inbakad serialiseringskod vid HTML-inbäddning av påverkbara funktionsobjekt. Den användningen ingår inte i det avsedda byggflödet, som använder betrodd lokal konfiguration och Node-arbetstrådar/cache. Begränsningen är skild från den rättade Terser-sårbarheten.

## Krav och ändrat utvecklingsflöde

Färdigbyggt plugin kräver **inte Node.js eller npm för serveringen**. En kompatibel Origo-värd med befintlig delad OpenLayers-/Ol-Cesium-integration, en webbläsare med WebGL2 och korrekt servering av matchande resurser behövs.

Utveckling och egna byggen kräver **Node.js 22.15.0 eller senare**. Miniminivån är verifierad i en separat portabel miljö. Använd en underhållen Node-version med aktuella säkerhetsrättningar för löpande arbete och `npm ci` för låst installation. Behåll `postinstall` så att patch-package applicerar Ol-Cesium-patchen.

Version 2.0.0 markerar brytande ändringar för utvecklingsmiljön:

- Copy Webpack Plugin 14, Compression Webpack Plugin 12, Webpack CLI 7 och Webpack Dev Server 6 ingår i den uppdaterade verktygskedjan.
- Produktionsutmatning stannar i projektets `build`. Utvecklingsutmatning ligger normalt i `build/dev/plugins/globe`.
- Utvecklingsservern lyssnar på `127.0.0.1:9009`. Live reload använder vanlig WebSocket; HMR är avstängt.
- Extern Origo-integration kräver både `ORIGO_GLOBE_DEV_ROOT` och `ORIGO_GLOBE_ALLOW_EXTERNAL_WRITE=1`. Tidigare start- och kopieringsrutiner behöver ses över.

Se [README_SV.md](README_SV.md) för kommandon och konfiguration. En befintlig kompatibel Origo-installation behöver ingen ändring av kärnan för pluginbytet.

## Installation, uppgradering och återställning

1. Hämta hela `origo-globe-2.0.0.zip` och den separata SHA-256-kontrollsumman. Verifiera arkivet före uppackning.
2. Säkerhetskopiera hela befintliga `plugins/globe` utanför den aktiva pluginroten. Spara filernas hashvärden och bevara kartkonfigurationen.
3. Verifiera distributionens `SHA256SUMS.txt` och `production-manifest.json`. Manifestet anger samtliga **504 pluginfiler** med filstorlek och SHA-256; `build-info.json` innehåller sanitiserad bygginformation.
4. Ersätt hela pluginets katalog med distributionens `plugins/globe`, inklusive matchande Cesium Workers, Widgets, Assets och ThirdParty/WASM. Blanda inte generationer och lämna inga gamla filer kvar. WASM ska serveras som `application/wasm`.
5. Behåll kartkonfiguration och befintliga plugin-URL:er, töm berörda cachar och kontrollera serverade filer, kartstart och representativa lager.

Vid problem tas det nya paketets katalog bort och hela den verifierade säkerhetskopian återställs. Kontrollera återställda hashvärden och töm berörda cachar. Ändra inte värdapplikationens kärna eller kartkonfiguration som en del av paketbytet.

## Kända kvarvarande begränsningar

Följande är befintliga begränsningar eller fortsatt utredning och har **inte rättats** i säkerhetsreleasen:

- Attributklick kan flytta kameran, WMS-attributinformation kan saknas och vissa stilar eller symboler skiljer sig mellan 2D och 3D.
- DXF-alternativet EPSG:4326 kan ge projicerade koordinater och fel enheter. Använd inte det alternativet. GeoJSON EPSG:4326 är en separat export; verifiera även andra DXF-projektioner och enheter för avsedd användning.
- Ritverktygets areaetiketter är sfäriska approximationer och kan avvika från ellipsoidiska eller projicerade beräkningar.
- Modellmasker kan aktiveras för sent under laddning och kan bli kvar efter vissa lagerväxlingar.
- Siktanalys fungerar vid normal användning. Visuella störningar vid fortsatt interaktion och möjliga problem med skuggresurser/shader utreds vidare. Orsak, omfattning och koppling mellan dessa observationer är inte fastställda.
- Origos ordinarie kartdelning kräver en fungerande tjänst för karttillstånd i värdapplikationen. Globes delning och återöppning av ritade 3D-objekt är en separat, verifierad funktion.

Inga nya funktionella säkerhetsregressioner har observerats i den genomförda acceptanstestningen. Kända begränsningar och kvarvarande osäkerhet är accepterade för denna release.
