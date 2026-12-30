# Plán vývoje

## Milníky 3D verze

- **A · Clay Cartoon** — samostatná scéna se třemi postavami a rozdvojkou ke schválení.
- **B · Integrace** — veřejná plocha, dodané karty, profily a interaktivní figurky.
- **C · Hratelnost** — průběh partie, bodování, další modely a ukládání.
- **D · Doladění** — zvuk, optimalizace a závěrečné testy.

1. **Základ aplikace** – dokumentace, menu, založení hry, tři role, bezpečné předávání obrazovky, základní testy.
2. **Hráči a hot-seat** – libovolný počet hráčů, individuální profily, rozdělení rolí a důsledné skrytí rukou.
3. **Klasické kolo** – balíčky, rozdání, fáze, veřejná plocha, rozhodnutí, trestné žetony a rotace.
4. **Obsah karet** – nejméně 40 původních karet každého typu, kontrola tónu a opakování.
5. **Ilustrovaná plocha** – koleje, tramvaj a sada opakovaně použitelných postav.
6. **Pohyb a zvuk** – jemné přechody, symbolické vyhodnocení kola, přístupné ovládání zvuku a animací.
7. **Správa hry** – ukládání, obnovení, historie, statistiky, časovač a administrace rozhodčího.
8. **Dokončení** – responzivní a přístupnostní testy, opravy a nasazení na GitHub Pages.

## Vizuální větev 3D prototypu

1. **Audit repozitáře** – ověřit oddělení herní logiky, UI a dat. *(dokončeno)*
2. **3D architektura** – samostatná stránka a moduly scény, modelů, animací a dat. *(dokončeno)*
3. **Minimální prostředí** – louka, les, dvě koleje a procedurální tramvaj. *(dokončeno)*
4. **Tři vzorové postavy** – vědkyně, hasič a robot. *(dokončeno)*
5. **Interakce** – omezená otočná kamera, zoom, štítky, výběr a základní animace. *(dokončeno)*
6. **Napojení karet** – až po schválení vzhledu a výkonu.
7. **Další modely a zvuky** – až po schválení prototypu.
8. **Integrace a testování** – postupné napojení na veřejnou herní plochu bez narušení hot-seat soukromí.

## Po integraci 3D plochy

- **C1** — rozdávání, soukromé nabídky, fáze, debata a rozhodnutí jednoho kola.
- **C2** — po schválení C1 přidat profily hráčů, rotaci, skóre, ukládání a výsledky celé partie. Pevné týmy a bonusy budou volitelné varianty.
- **D** — detailnější Clay Cartoon postavy, přibližně 20 modelů, odpovídající ilustrace, animovaný příchod figurek, plastelínové menu a další obrazovky, zvuky a efekty.

## Po etapě C2 a D1

- D2 · Přibližně 20 modulárních plastelínových modelů, jejich náhledy, bohatší krajina a jednotná stylizace aplikace.
- D3 · Filmové odhalení za 8–10 sekund s kamerou, symbolickým přechodem, trofejí, konfetami a tancem. Přeskočení a vypnutí zvuku.
- D4 · Obměna 15–20 karet při zachování 140 položek a volitelné bonusové osobnosti bez vlivu na bodování.
- D5 · Originální či licencované zvuky, hudba a nastavení hlasitosti. Realizace těchto etap následuje po schválení.

Tři vzorové modely D2, jejich kartičky a první úpravy krajiny čekají na vizuální schválení. Poté naváže rozšíření sady figur a jednotný vzhled menu, předávacích obrazovek a výsledků.

## D2 dokončeno k posouzení

Automatické umísťování, dvacet figur, náhledy, obal hry i obrazovka s trofejí jsou součástí hlavní aplikace. D3 čeká na schválení této verze.

## D3 · Připraveno ke schválení

Společné odhalení výsledku nyní přehrává film a oslavu. Schvalování zahrnuje také nový portrét mimozemšťana, čitelnost vítězných figurek a zvuk obou částí sekvence.

## D4 · Obsah karet a hosté

Nahrazeno deset pozitivních a deset negativních karet podle schváleného zadání. Náhodné bonusové osobnosti lze zapnout v Nastavení.

## Release Candidate 1 · D5 a E

RC1 doplňuje zvuk aplikace, správu skóre, časovač a místní archiv. Následuje ruční přejímka podle README a schválení uživatelkou.

## Release Candidate 2

Hudební skladby, reakce figurek, sedící miminko, 21 bonusových hostů a čtyři modulární roční období. RC2 čeká na praktické schválení.

Budoucí pátý motiv může být retro plastelínové evropské městečko s historickými domy, lampami, chodníky a tramvají. Realizace naváže až na posouzení výkonu čtyř sezon.

## Release Candidate 3

Vizuální doladění ovládání a tramvaje, třináctisekundové odhalení, přepínání sezony přímo na ploše a Kolekce. RC3 je určený k přejímce. Plastelínové městečko zůstává v plánu jako budoucí motiv.

## Release Candidate 4 – Ultimate Clay Design

Společné plastelínové ovládání, stop-motion odhalení, kontrola přiřazení modelů a finální sada hostů jsou připravené k vizuálnímu schválení. Přejímka na školním počítači zahrnuje čitelnost ovládání, plynulost filmové sekvence a hlasitost výsledku.

## Release Candidate 5 – Praha a zvuk

Dokončeny tři etapy: reliéfní symboly, zvuk výběru a delší výsledková gradace, integrace Prahy. Praktická přejímka na školním počítači a na iPhonu se zaměří na plynulost při otáčení kamery a slyšitelnost efektů ve třídě.

## RC6.1 – Rozmístění figurek a pohledy rolí

Předání profilu propojuje stejnou veřejnou desku se třemi kompozicemi. Oba týmy se dívají čelně na vlastní stanoviště, rozhodčí porovnává koleje z výšky od tramvaje. [Srovnávací snímky](docs/rc61-camera/README.md)

## RC6.5 – Čelnější kamera a detail figurky

Upravené záběry rolí, volný prostor před kulisami, souvislé kolejové lože a připínatelný detail postav. [Porovnání pohledů před úpravou a po ní](docs/rc65/README.md)

## RC6.6 – Obnova přírody a kolejových pozic

Obnovený sezonní les, průhledy pro automatickou kameru a figurky na kolejových pražcích. Automatické návštěvy hostů jsou dočasně vypnuté. Přepracování hostů a nové podoby Prahy patří do samostatných zadání.

## RC6.7 – Soukromá ruka na herní desce

Dokončeno propojení nabídky s deskou, automatické rozdání, vratný výběr a přiřazení modifikátoru přímo ve scéně. [Ukázky desktopového a mobilního rozhraní](docs/rc67/README.md)

## RC6.8 a RC6.9 – Historická Praha

Schválena kompozice Hradčan, Karlova mostu a Malé Strany. RC6.9 dokončuje přiblížení stávajících budov, úpravu průhledů pro kameru a optimalizaci vykreslení reliéfů. [Schválená maketa](docs/rc68/README.md) · [Konečné herní pohledy](docs/rc69/README.md)

## RC7.0 – Ručně modelované figurky

Dokončeny herní figurky, oblejší běžkyně, kartografka, portréty v kolekci i převod starých partií. Známé osobnosti mají vlastní budoucí etapu. [Galerie vydání](docs/rc70/galerie.html)

## RC7.1 – Integrace postav a přiřazení ke kartám

Dokončen audit od rozdání po výsledkové pódium. Všechna obsazení, rekvizity, hosté a symboly jsou v [přehledu 131 karet](docs/rc71/README.md).

## RC7.2 – Speciální hosté

Dokončeno po výtvarném schválení všech osmi modelů. Příchody se řídí veřejnou debatou, respektují volbu omezeného pohybu a nemají vliv na bodování.

## Dokončené rozhraní Handcrafted Clay

Schválená varianta B je zapojená od hlavního menu přes nastavení, předávání rolí, herní ruku a rozhodování až po výsledky a historii. Stejné materiály používá také kolekce, pravidla a pauza. Při dalších úpravách využívejte sdílené styly a reliéfy. Výchozí podobu před změnou rozhraní uchovává značka `vychozi-kompozice-handcrafted`.
