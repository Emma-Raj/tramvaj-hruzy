# Průběh vývoje

## C2 a D1 · Kompletní partie

Individuální tahy, rotace, trestné body, konečné výsledky, pevné týmy, místní uložení a pauza. Tajná volba zůstává skrytá do společného odhalení. Rozšířená plocha používá popisy při najetí, detail kliknutím a ikony modifikátorů. Pravidla jsou dostupná z menu i partie. D2–D5 čekají na schválení.

## C1 · První celé kolo

Tři zamíchané balíčky, soukromé trojice, náhodné počáteční postavy, modifikátory podle velikosti týmu, odhazování, debata a rozhodnutí. Nabídky používají náhledy stávajících modelů. Načítání původního JSONu ověřuje aktuálnost cache, má časový limit a umožňuje opakování. Dalším schvalovaným krokem je C2.

## Milník B · Integrace

Hlavní stránka po založení hry a potvrzení profilu otevírá veřejnou Clay Cartoon plochu. Dodaný balíček se kontroluje při načtení. Potvrzené karty, pozice a modifikátory jsou součástí rozehraného kola v paměti. Při předání zůstávají soukromé karty skryté.

Demonstrační pravidla dávají každému týmu po jedné kartě každého běžného typu. Nevinná postava patří k vlastní koleji a vinná k soupeřově. Majitel může měnit volné pozice na povoleném stanovišti. Rozhodčí může uzavřít ukázku, jakmile jsou obsazené obě koleje. Nezpracované modelové identifikátory využívají univerzální barevnou postavu.

Milník C zahrnuje úplné rozdávání a fáze kola, individuální hráče, rotaci rozhodčího, bodování, ukládání partie, samostatné modely a případné bonusové události.

## Milník A · Clay Cartoon

Samostatný prototyp dostal zaoblenou tramvaj, rozdvojku se stanovišti, tři upravené postavy a procedurální přírodu s animovanými květinami a ptáky. Kamera zachovává otáčení, zoom i návrat k výchozímu pohledu. Vizuální schválení otevře milník B.

## Etapa 1 – základ aplikace (dokončeno 1. 12. 2026)

- Vytvořena dokumentace projektu a zaznamenána ověřená pravidla i nejasnosti.
- Připraven modulární statický projekt pro GitHub Pages.
- Vytvořeno responzivní hlavní menu a dialog nové hry.
- Přidáno základní nastavení názvů týmů, rozhodčího a režimu.
- Implementovány prototypové obrazovky týmu A, týmu B a rozhodčího.
- Každému přepnutí předchází neutrální předávací obrazovka s potvrzením.
- Model výslovně neposkytuje soukromé karty cizí roli.
- Přidána malá ukázková sada původních českých karet.
- Přidány automatické testy validační a soukromé herní logiky.

## Následuje

Etapa 2: nahradit tři demonstrační role skutečnými hráčskými profily, implementovat klasickou rotaci rozhodčího a navrhnout hot-seat průchod pro různé počty hráčů. Poté lze bezpečně přidat celé herní kolo.

## Známá omezení

- Prototyp ještě nehraje plné kolo a nerozdává karty podle všech rolí originálu.
- Týmový režim je zatím pouze označená vlastní varianta.
- Uložen je jen koncept nastavení, nikoli rozběhnutá partie.
- Finální ilustrace, zvuky, statistiky a administrační ovládání nejsou součástí této etapy.

## Milník 2.0 – samostatný 3D vizuální prototyp (dokončeno 9. 12. 2026)

- Proveden audit architektury; původní herní logika a hot-seat obrazovky zůstaly beze změny.
- Přidána samostatná stránka `prototype-3d.html`, která není napojena na hlavní hru.
- Vytvořena louka, procedurální les, dvě koleje a stylizovaná tramvaj.
- Přidány tři procedurální postavy: vědkyně, hasič a robot.
- Přidány plovoucí názvy, výběr kliknutím a panel s popisem a ukázkovým modifikátorem.
- Přidána otočná kamera s tlumením, omezeným náklonem a zoomem.
- Postavy mají nástupní a jemnou klidovou animaci; respektuje se `prefers-reduced-motion`.
- Přidány testy integrity ukázkových 3D dat.

## Rozhodnutí před další prací

Je potřeba schválit barevnost, čitelnost štítků, styl procedurálních postav a výkon na cílovém školním zařízení. Do schválení se nevytvářejí další modely, zvuky ani kompletní databáze.

## Technická poznámka k ověření

Automatické testy, syntaxe modulů, dostupnost CDN a chování při chybě byly ověřeny v cloudovém prostředí. Jeho spravovaný Chrome má WebGL vypnuté na úrovni rendereru, proto v něm nebylo možné vizuálně ověřit samotný 3D obraz. Prototyp je nutné před schválením otevřít také v běžném Chrome, Firefoxu nebo Edge s aktivním WebGL.

## D2 · První výtvarná kontrola

V hlavní hře se lékař, vědkyně a pes zobrazují na stanovištích i na rozdaných kartách. Přibyly pohyblivé nohy, psí ocas, detaily tramvaje a porost na okraji louky. Databáze 140 karet i pravidla zůstávají kompatibilní s uloženými partiemi.

Regresní sada pokrývá také přiřazení všech tří modelů na kartě a na stanovišti. Skutečné vykreslení jsme ověřili v Chromiu se softwarovým WebGL 2 přes obnovení partie, převzetí obrazovky a otevření balíčku. [Srovnávací snímky](docs/d2/README.md) ukazují obě verze ve stejné testovací pozici. Plynulost na školním počítači zbývá posoudit při vizuálním schválení.

## D2 · Dokončení

Hráč vybere kartu a potvrdí ji. Figurka zamíří na první volné místo na správném stanovišti. Souřadnice jsou odvozené od původních interních identifikátorů, takže rozehrané partie fungují dále. U modifikátoru se vybírá konkrétní veřejná postava. Po předání se při nejbližším zobrazení plochy přehraje příchod nové figurky.

Dokončeno dvacet modelů, vlastní úvodní ilustrace, sjednocení obrazovek, volba omezeného pohybu a přehled trestných bodů s trofejí. Statistiky ukazují poslední uloženou partii. Výsledky respektují rozdíl mezi zachráněnou kolejí kola a konečným vítězem podle minima trestných bodů.

Ověření zahrnuje automatické testy herní logiky, vykreslení všech dvaceti náhledů ve WebGL 2 a jedno celé kolo pevných týmů přes hlavní aplikaci v Chromiu. Při střídání byla zkontrolována předávací obrazovka, po vyhodnocení skóre a obnova výsledku po načtení stránky. Výkon na konkrétním školním počítači zbývá vyzkoušet. Následuje vizuální schválení před D3.

## Výtvarná zkouška po D2 · retro robot

Model `robot` má nové tělo, kloubové nohy, žebrované rukávy a ladicí panel. Všechny robotí karty používají stejný model v portrétu i na koleji. V Chromiu se softwarovým WebGL 2 jsme ověřili vykreslení portrétu a figurky v obnovené testovací partii. Srovnání původního a nového robota je v [obrazové příloze](docs/d2/retro-robot.md). Další použití techniky čeká na schválení.

## D3 · Filmové výsledky

Dokončena návaznost mezi potvrzenou tajnou volbou, neutrálním předáním, devítisekundovým záběrem tramvaje a výsledky. Společný klik nejprve uloží vyhodnocené kolo se skóre. Film už do herního stavu nezapisuje. Při obnovení uložené partie se otevřou výsledky. Oslava použije skutečné postavy zachráněné koleje, jejich názvy a aktuální pořadí hráčů či týmů.

Regresní sada zahrnuje opakované odhalení, obnovení po odhalení a přechod do dalšího kola. V Chromiu jsme prověřili tajnost předání, přehrání, přeskočení, obnovení během filmu a omezení pohybu. Obě skladby jsme navíc vykreslili do zvukového bufferu a ověřili nulový signál při ztlumení. Snímky pro vizuální schválení jsou v [příloze D3](docs/d3/README.md).

## D4 · Dokončeno

Aktualizováno přesně dvacet zadaných ID. Zbývajících 120 položek je shodných s předchozí verzí, databáze má 140 unikátních položek. Modely byly přiřazeny existujícím profesím a siluetám, miminko používá stávající model dítěte. Rozdávání nadále používá běžně zamíchané kategorie.

Bonusové osobnosti dříve byly jen daty. Nyní lze v Nastavení zapnout náhodného fiktivního hosta mezi koly. Host je doprovodný text podle původní databáze, ukládá se s výsledkem kola a nepřidává body ani karty. Při dalším kole se uvolní pro nový výběr. Při nedostupnosti bonusových dat se zobrazí běžné výsledky.

Ověřeno přesných dvacet změn proti původnímu JSON, zachování ostatních položek, integrita databáze a regresní testy celé partie. Přidán test výběru hostů včetně dostupnosti Ewy Farné a Petra Pavla.

## Release Candidate 1 · D5 a E

Doplněna syntéza hudby menu, přírodních tónů, kroků a ovládacích efektů. Nastavení tří hlasitostí přetrvává mezi návštěvami. Debata má volitelný časovač, pauza uchovává jeho zbytek. Rozhodčí může potvrzením opravit trestné body. Výsledky mají historii kol a místní archiv dokončených partií s identifikátorem proti duplicitám. Ukončení přes pauzu vyžaduje potvrzení.

Automatická sada ověřuje i archiv. Prohlížečové testy zahrnují WebGL film, přeskakování, obnovu výsledků, omezený pohyb a přechod kola. Samostatně ověřena persistence hlasitostí a časovače a šířka Nastavení při 390 px. Subjektivní kvalita zvuku na reproduktorech, fyzické dotykové zařízení a výkon školního počítače čekají na přejímku. RC1 čeká na schválení, rozsáhlý redesign je odložen.

## Release Candidate 2

Doplněny čtyři původní instrumentální skladby a syntézy potlesku a ptáků, komprimované do Ogg. Původní hlasitosti a ztlumení zůstávají propojené s přehráváním. Přibyly reakce figurek, model baby a portrét Filipa podle aktuálního textového zadání. Pět mírnějších karet nahradila dodaná dilemata, původní ID zůstala zachována.

Hosté jsou novým hráčům zapnutí a losují se bez opakování do vyčerpání sady 21 osobností. Přeskočení události se ukládá. Všechna roční období používají společnou scénu, mají vlastní dekorace a zachovávají hru. Úsporná grafika omezuje dekorace a stíny.

Testy zahrnují integritu 141 položek, výběr hostů bez opakování, volbu sezon a dosavadní regresní sadu. WebGL ověření zahrnuje všechny čtyři sezony, miminko a Filipův portrét. Přetrvávají praktická omezení přejímky na fyzickém telefonu, školním počítači a reproduktorech.

## Release Candidate 3

Přidány společné plastelínové styly ovládání, podrobnější tramvaj, prodloužené filmové odhalení, přepínání ročních období bez obnovy scény a Kolekce všech 141 kartiček. Kolekce používá 22 předem vykreslených náhledů sdílených modelů. Bonusoví hosté mají vlastní filtr. Plochu lze v podporovaných prohlížečích otevřít na celou obrazovku.

Kontrola zahrnuje automatickou regresní sadu a prohlížečové scénáře výsledků, hledání v Kolekci, mobilní šířku, změnu všech sezon v jedné scéně a obnovení partie. Rychlost vykreslování na konkrétním školním zařízení zbývá posoudit.

## Release Candidate 4 – Ultimate Clay Design

V první etapě vznikl společný povrch a ikony rozhraní, potvrzovací dialog, plastelínové odhalení a rozšíření na 32 herních modelů. Databáze má 131 aktivních položek. Jedenáct hostů má vlastní figurku, portrét a krátkou animaci. Příchody respektují volbu v Nastavení.

Při dokončení se sjednotilo načítání a kontrola databáze pro novou partii, Kolekci i hosty obnovené partie. Po chybě lze požadavek opakovat. Obnova převezme aktuální portrét hosta a doplní scházející záznam v historii losování. Aktivní barvy tlačítek používají společnou texturu s odpovídajícím podkladem.

Kontrola zahrnovala 22 automatických testů a čtyřkolovou partii přes rozhraní v Chromiu. První tři přestávky zobrazily celou úvodní trojici. Obnovení zachovalo hosta i skóre. Prohlížečové scénáře pokryly film s WebGL, přeskočení, omezený pohyb, přechod do dalšího kola, mobilní šířku, Kolekci a čtyři sezony. Přiložené snímky zachycují skutečné rozhraní a portréty. Výkon na fyzickém školním počítači a poslech v učebně zůstávají k praktické přejímce.

[Vizuální srovnání RC3 a RC4](docs/rc4/README.md)

## Interaktivní tramvaj

Kliknutí nebo klepnutí na model na herní ploše spustí dvojité zazvonění, krátké rozsvícení světel a zhoupnutí vozu. Zvuk používá hlasitost efektů a hlavní ztlumení. Při omezení pohybu zůstávají světla a zvuk. Tažení kamery a vícedotykové přiblížení jsou oddělené od klepnutí. Film má vlastní ovládání tramvaje.

Interakci sdílejí všechna čtyři dostupná roční období. Volba náhodného prostředí vybírá jedno z nich. Samostatné páté prostředí zatím v hlavní větvi není.

## Release Candidate 5 – Prague Clay City & Audio Polish

1. Všech 40 modifikátorů má podle významu přidělený jeden z deseti původních reliéfů. Nabídka, Kolekce i detail figurky čtou stejné přiřazení podle ID. Funguje také pro dříve uložené karty.
2. Změna vybrané karty přehraje krátké lupnutí. Další klepnutí na stejnou kartu zvuk neopakuje. Výsledková skladba má 13 sekund, gradaci s bubnem a podkres pod otázkou. Začíná při společném odhalení. Vítězná skladba a potlesk navazují po krátké pauze.
3. Praha je pátým prostředím v nastavení partie, v obecném Nastavení i na herní ploše. Používá sdílené figurky, koleje a interaktivní tramvaj. Přepnutí kulisy zachová kameru i herní stav. Zvonění a holubí vrkání patří k hlasitosti prostředí.

Prošlo 23 automatických testů. V Chromiu jsme ověřili všech 40 obrázků, výběr karty, aplikování modifikátoru, detail postavy, střídání všech pěti prostředí, obnovu partie a výsledkovou sekvenci včetně bodování. Emulované mobilní zobrazení pokrylo i dotykové otáčení kamery. V prohlížečovém jádře WebKit s profilem iPhonu se při výběru naplánoval právě jeden zvuk i při opakovaném klepnutí na tutéž kartu.

Pro srovnatelný záběr Prahy bez figurek vykázal Three.js přibližně 209 tisíc trojúhelníků ve standardním režimu a 139 tisíc v úsporném režimu. Plynulost a poslech na fyzickém iPhonu a školním počítači zbývá posoudit na skutečném zařízení.

[Skutečné snímky RC5](docs/rc5/README.md)

## RC6.1 – Character Layout

Obě skupiny stojí na terénu podél vnější strany své koleje. Každé místo označuje barevný konec pražce, na konci větve stojí sloupek A nebo B. Figurka hledí k protější skupině i při omezeném pohybu. Při příchodu s chůzí vykročí od vnějšího okraje stanoviště. Popisky figurek i týmů sdílejí kontrolu překryvů s přepínačem prostředí.

Rozmístění a natočení se odvozují při vykreslení z původního ID stanoviště. Pět různě rozehraných stavů RC5 se 2 až 6 figurkami jsme obnovili v hlavní hře. Všech 25 kombinací počtu figurek a prostředí prošlo kontrolou v Chromiu na šířce 390 px. Ve stavu se šesti figurkami jsme ověřili také dotykové otočení kamery a hranice všech osmi popisků. Vyložené karty, skóre, dobírací balíčky, fáze a číslo kola odpovídaly původnímu uložení. Prošlo všech 24 automatických testů.

[Srovnání stejné partie v RC5 a RC6.1](docs/rc61/README.md)

## RC6.1 – Perspektivy týmů a tramvajisty

Po potvrzení převzetí se veřejná deska během 1,25 sekundy otočí k aktivnímu týmu nebo k tramvajistovi. Figurky stojí podél barevně označených pražců a čelem ke své týmové kameře. Obě větve mají společný rozhodcovský pohled od tramvaje. Ruční otočení přeruší přelet a tlačítko **Výchozí pohled role** obnoví příslušný záběr. Při omezeném pohybu je přechod okamžitý.

Předávací obrazovka odpojí veřejnou plochu a skryje soukromé rozhraní. Po potvrzení se připojí stejná 3D scéna. Rozmístění i pohled vycházejí z existujících údajů o stanovišti a roli.

V Chromiu jsme ověřili předání A → B → rozhodčí, skrytí plochy a soukromých karet při předávání, všech pět prostředí, ruční otočení a návrat kamery. Mobilní ověření proběhlo v emulaci s dotykem, omezeným pohybem a uloženými stavy RC5 se dvěma až šesti figurkami. Regresní sada obsahuje 24 testů.

[Srovnání výchozích perspektiv stejné partie](docs/rc61-camera/README.md)

## RC6.5 – Kamera a detail figurky

Týmové kamery sestoupily z výšky 11,3 na 4,35 jednotky scény. Snížil se i pohled tramvajisty. Souvislé barevné lože sleduje křivku větve od výhybky a nese její figurky. Domy, lampy a les lemují volný prostor kolem desky. Výchozí úhly, ruční oběh a zoom sdílejí stejné hranice ve všech prostředích.

Příčinou neúplného náhledu bylo zobrazení. Uložená figurka už obsahovala všechny aplikované modifikátory. Původní popisek přidával hvězdu a náhled při najetí četl jen popis základní karty. Nyní je nad figurkou počet modifikátorů. Dočasný i připnutý detail na desce sdílejí původní popis, názvy, symboly a úplné texty všech přidaných schopností. Delší seznam lze po připnutí posouvat.

Prošlo 25 regresních testů. V Chromiu jsme ověřili předávání A → B → rozhodčí, skrytí soukromých karet, ruční otočení a návrat ke zvolené roli, všech pět prostředí a obnovu stavů RC5 se dvěma až šesti figurkami. Myší a emulovaným dotykem jsme otevřeli a zavřeli detail téže figurky se dvěma modifikátory. Mobilní test použil šířku 390 px a omezený pohyb.

V každém prostředí jsme porovnali polohu kamery s objemy statických kulis při všech šesti směrech předání v krocích po 25 ms. Prověřili jsme také 24 směrů ručního oběhu při třech vzdálenostech a přímé výhledy ke stanovištím ze tří rolí. Praktické ověření rychlosti na fyzickém telefonu a školním počítači zůstává otevřené.

[Snímky stejné partie v RC6.1 a RC6.5](docs/rc65/README.md)

## RC6.6 – Obnova přírody a kolejových stanovišť

Srovnání s RC6.1 odhalilo příčinu prázdné louky. RC6.5 přesunula celý les na elipsu s poloosami 30 a 25 jednotek. Stromy opět rostou v nepravidelném pásu ve vzdálenosti 12,5–15,4 jednotky od středu. Kamera používá stejné pohledy a přechody jako v RC6.5. V blízkém porostu se podle pohledu skrývají jednotlivé překážející koruny se svými kmeny. Jarní a letní květy, podzimní houby a listí, zasněžené keře a větvičky propojují herní prostor s lesem.

Obě statické větve vedou středem šesti původních herních pozic v novém rozmístění. Figurka stojí mezi kolejnicemi na širším pražci s kresbou dřeva. Identifikátory pozic zůstaly stejné i pro dříve uložené partie. Automatické návštěvy hostů jsou vypnuté. Ověřili jsme přímý přechod z obnoveného výsledku do dalšího kola i se starší zapnutou předvolbou hostů.

Prošlo 25 regresních testů. V hlavní aplikaci jsme obnovili partii se šesti figurkami, předali ji oběma týmům i rozhodčímu a vyfotili všechny čtyři přírodní sezony. Samostatná kontrola ve WebGL ověřila pražce pod všemi šesti figurkami a kolejnice po obou stranách. Ve 624 vzorcích ze všech směrů předání zůstal výhled na stanoviště průchozí a většina lesa viditelná.

Ve srovnatelném jarním záběru týmu A v úsporném režimu klesl počet vykreslovacích volání z 498 na 470. Počet trojúhelníků vzrostl z 272 796 na 288 668. Ve standardní kvalitě se počet volání změnil z 550 na 522 a počet trojúhelníků z 279 036 na 322 508. Měření proběhlo v Chromiu se softwarovým WebGL při rozměru 640 × 340 a se šesti stejnými figurkami. Plynulost na fyzickém školním zařízení zbývá ověřit.

[Srovnání verzí a dvanáct pohledů na sezonní desku](docs/rc66/README.md)

## RC6.7 – Soukromá ruka u spodního okraje desky

Po převzetí profilu a dokončení kamerového přeletu se otevře nabídka příslušného týmu. Nové karty se automaticky otočí s rozestupem 180 ms. Sbalení nabídky uchová výběr. Dalším kliknutím na kartu lze výběr zrušit. Potvrzení modifikátoru vyžaduje kartu i platnou veřejnou figurku. Cíl lze vybrat přímo ve scéně, přes přehled postav nebo jmenný seznam. Při dalším předání se soukromá ruka odstraní a animace veřejné figurky používá původní systém příchodu.

Prošlo 25 regresních testů. V Chromiu jsme odehráli dvě úplná kola na desktopu a jedno při dotykové emulaci o šířce 390 px. Průchod zahrnoval všechny tři druhy karet, debatu, tajnou volbu, společné odhalení výsledku, všech pět prostředí, obnovu nabídky po pauze i po načtení uložené partie. Ověřili jsme výběr i zrušení, skutečné klepnutí na třetí kartu po vodorovném posunu, cílení na model, alternativní jmenný výběr a omezený pohyb. Při nedostupném WebGL šlo modifikátor zahrát pomocí seznamu.

Kontrola soukromí zahrnovala přerušení načítání scény pauzou, návrat z pravidel a zakrytí ruky při návratu kamery do výchozího pohledu. Zvukový test ověřil vytvoření tónů rozdání, otočení a výběru a jejich potlačení při nulové hlasitosti efektů či ztlumení. Poslech a plynulost na fyzickém telefonu zbývá ověřit.

[Skutečné snímky nabídky a cílení](docs/rc67/README.md)

## RC6.8 – Výtvarný checkpoint Prahy

V hlavní hře je připravená městská kompozice ke schválení. Hradčany tvoří kopec, terasy paláců a tři věže katedrály. Karlův most má sedm otevřených oblouků, řady soch a dvě mostecké věže. Zástavba zahrnuje protilehlou kupoli svatého Mikuláše, vzorové domy s jednotlivými taškami a výlohami a vzdálenější řadu domů na svahu. Vltavu oživují jemně se pohybující tahy na hladině.

Prošlo 25 regresních testů. V Chromiu byla ověřena obnova pražské partie se šesti veřejnými figurkami, nabídky obou týmů, zahrání dvou modifikátorů a předání rozhodčímu. Kontrola přírody pokryla 624 vzorků kamerových přeletů přes čtyři sezony. Samostatná kontrola Prahy zahrnuje 306 vzorků na šesti směrech přeletu a průhledy z výchozích rolí. Dalších 396 paprsků mířilo na obličeje během přeletů. Podle této zkoušky jsme zvedli dráhu holubů nad ulici. Snímky i srovnání výkonu byly pořízeny před finálním laděním. Další dekorace čekají na výtvarné schválení, commit a nasazení na schválení finální verze.

[Galerie a měření výkonu](docs/rc68/README.md)

## RC6.9 – Dokončení schválené Prahy

Domy tvoří kratší ulice po stranách náměstí. Hradní svah, paláce, katedrála a kupole svatého Mikuláše jsou blíže ke kolejím. Lampy a lavičky ohraničují dlažbu blíž k hernímu centru. Podle testu přeletů ustoupila tři problematická místa zástavby. Úprava využívá původní modely a instancované díly.

Prošlo 25 regresních testů, 624 vzorků přeletů ve čtyřech přírodních sezonách a 306 vzorků v Praze. V Praze prošlo i 396 průhledů na figurky během přeletů. Herní záběry zachycují obnovení partie, vysunutí a sbalení ruky, uplatnění modifikátoru obou týmů a předání rozhodčímu. Průměr časů tří pohledů při softwarovém vykreslení klesl v úsporném režimu z 576 na 478 ms a ve standardním z 1 098 na 871 ms.

[Herní záběry, srovnání režimů a měření](docs/rc69/README.md)

## RC7.0 – Šest vzorků ke schválení

Pět konkrétních karet získalo novou figurku i živý náhled v ruce. Sportovec se startovním číslem je šestý výtvarný vzorek mimo balíček. Byly ověřeny všechny tři role ve všech pěti prostředích, původní přiřazení ostatních karet a omezený pohyb. Prošlo 25 regresních testů. Snímky RC6.9 a RC7.0 ukazují stejné úhly. Další krok závisí na schválení vzhledu. [Galerie, audit a měření](docs/rc70/README.md)

## RC7.0 – Dokončené vydání

Schválená modelovací technika pokrývá všechny herní postavy. Běžkyně má zaoblený dres, pokrčené paže a protilehlý krok. Kartografku charakterizuje skládaná mapa a kompas. Kolekce používá portréty z herních modelů včetně osmi specifických rekvizit. Zachováno všech 131 ID, retro robot i 11 hostů.

Prošlo 26 regresních testů včetně obnovy čtyř nahrazených karet. WebGL kontrola vykreslila šest figurek v patnácti kombinacích prostředí a role. [Galerie a výkon](docs/rc70/README.md)

## RC7.1 – Integrace postav a audit přiřazení

Zkontrolováno všech 131 karet. Všech 33 základních modelů bylo už dostupných na kolejích. Doplněno 39 variant ke stávajícím osmi a portrét veřejné figurky v detailu. Každá z 80 hratelných postav má vlastní podobu ve 3D a odpovídající snímek v kolekci.

Prošlo 27 regresních testů. Chromium odehrálo dvě kola myší a jedno kolo při dotykové emulaci. Kontrola zahrnovala příchod postav, výběr cíle ve 3D, obnovu partie, zobrazení aplikovaného modifikátoru a vyhodnocení kola. Plná deska se vykreslila ve všech pěti prostředích ze všech tří rolí. [Přiřazení, skutečné záběry a měření výkonu](docs/rc71/README.md)

## RC7.2 – Speciální hosté

Osm schválených osobností je součástí společné debaty i kolekce. Zamíchaný balíček hostů přetrvává mezi partiemi ve stejném prohlížeči. Uložený průběh návštěvy umožňuje pokračovat po obnovení stránky. Databáze uchovává také původní záznamy pro starší partie.

Ověření vydání zahrnuje 25 automatických testů, samostatné zobrazení Ewy a Ester v živé debatě, pět prostředí, neutrální předání, vypnutí hostů a načtení všech osmi portrétů a gest v Chromium. Mobilní kontrola proběhla pomocí emulace dotyku.

## Bonusové karty podpory

Automatické návštěvy v debatě nahradila volitelná čtvrtá karta první nabídky. Každý tým může potvrdit vlastní podporu. Starší rozehrané kolo si ponechá svou nabídku a bonusový balíček použije při příštím rozdání.

Prošlo 26 automatických testů. V Chromium byly v jedné partii potvrzeny podpory obou týmů, obnoven stav po načtení stránky a dokončen přechod přes modifikátory a debatu k rozhodčímu. Modifikátory nabízely pouze šest postav na kolejích.

Filipova karta popisuje jeho hudební roli ve hře. V přehledu vítězů Česko Slovenské SuperStar jsme jeho vítězství nedoložili. [Přehled ročníků soutěže](https://cs.wikipedia.org/wiki/Česko_Slovenská_SuperStar)

## Společné losování a volitelná pravidla

Nové partie ukládají obě volby při založení. Osm osobností může vstoupit do balíčku pro vlastní tým a potvrzení jedné karty ukončuje tah. Bodová ochrana se vyhodnotí jednou při společném odhalení výsledku. Automatické testy sledují všechny čtyři kombinace přes 20 kol včetně obnovy rozehrané ruky a opětovného zamíchání.

## Výtvarná zkouška rozhraní

Osobnost v týmové řadě používá polohu a natočení volného statického kolejového stanoviště. Nevytváří se samostatný podstavec. Dříve uložené partie se třemi obsazenými pozicemi používají místo vedle střední figurky. V nových partiích se karta osobnosti může losovat ve 45 % kol, podle obsahu společného balíčku. Starším uloženým partiím zůstává dřívější četnost. V simulaci 10 000 nových rozdání se alespoň jedna osobnost nabídla ve 3 635 kolech.

Desktopová úprava obálky platí od šířky 721 px. Srovnávací studie v docs/ui-studie obsahuje šest prvků, tři palety a snímky z hlavního menu a rozehrané partie. Po této zkoušce vznikl samostatný ateliér tří variant.

## Handcrafted Clay v hlavní hře

Schválené prvky B nyní používá hlavní aplikace. Vznikly doplňující reliéfy pro nadpisy, ovládání prostředí, týmová označení a soukromé předání. Popisek volby osobností obsahuje větu „V některých kolech se může objevit známá osobnost.“ Ve vzorku 5 000 prvních rozdání se zapnutými osobnostmi dostal alespoň jeden tým osobnost do nabídky v 1 780 případech (35,6 %).

Prošlo 29 testů včetně všech čtyř kombinací pravidel. V Chromiu prošla celá jednokolová týmová partie od nastavení po archiv, včetně obnovy, pauzy, výběru všech kategorií, pěti prostředí, soukromého předání a rozhodnutí. Menu bylo zkontrolováno při šířkách 390, 768, 1024 a 1440 px. Dotyková emulace iPhonu 13 ověřila přepínače, výběr, potvrzení a předání při omezeném pohybu. Fyzický telefon nebyl součástí tohoto testu.

[Snímky původní a nové verze](docs/handcrafted/index.html)
