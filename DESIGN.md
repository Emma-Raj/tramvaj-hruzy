# Vizuální a UX návrh

## Clay Cartoon

Matná plastelínová stylizace staví na oblých siluetách, tlumené paletě a malých očích. Vědkyně a hasič sdílejí základ postavy, odlišuje je účes, oděv a výbava. Robot má oblé tělo a končetiny bez viditelných mechanických kloubů. Příjezdová kolej vede od tramvaje k rozdvojce a barevně označeným stanovištím A a B. Květiny a ptáci mají jemný pohyb, který se vypíná při systémovém omezení animací.

## Směr

Původní hravá kreslená atmosféra, ale bez kopírování komerčních ilustrací. Prototyp používá teplé krémové pozadí, výrazné inkoustové obrysy, modrou pro tým A, malinovou pro tým B a žlutou pro rozhodčího.

## Zásady rozhraní

- Aktivní obrazovka vždy jasně uvádí roli a další krok.
- Soukromý obsah se ukáže až po potvrzení neutrální předávací obrazovky.
- Veřejná plocha používá dvě barevně odlišené koleje.
- Ovládací prvky mají minimální výšku 44 px a viditelný stav klávesového fokusu.
- Rozvržení se skládá do jednoho sloupce na mobilu.
- Animace respektují systémové nastavení omezení pohybu.

## Schvalovaný 3D směr

- Scéna je samostatná od hlavního UI, dokud nebude schválen vzhled a výkon.
- Three.js vykresluje barevnou louku, procedurální les, koleje, tramvaj a postavy bez placených assetů.
- Karty zůstávají obyčejná datová pole. Renderer dostává pouze identifikátor modelu a vizuální parametry.
- `scene.js` skládá svět a interakce, `characters.js` vytváří opakovaně použitelné modely a `animations.js` řídí pohyb.
- Kamera má omezený zoom i náklon, aby hráč neztratil herní plochu.
- Plovoucí HTML štítky zůstávají čitelné nezávisle na vzdálenosti kamery.
- Prototyp používá měkké tvary, výrazné barvy, jednoduché obličeje a abstraktní humor.
- Při systémovém omezení pohybu se vypne nástup a pohupování postav.

## Technická omezení prototypu

- Three.js 0.170.0 a jeho doplňky se načítají z bezplatného CDN jsDelivr; verze je pevně připnutá.
- Procedurální modely nevyžadují externí textury ani 3D soubory.
- Maximální pixel ratio je 2 a stíny jsou omezené na jednu hlavní lampu kvůli výkonu.
- WebGL a první načtení CDN jsou nutné pouze pro samostatnou 3D stránku; původní aplikace zůstává funkční bez nich.

## Budoucí grafika

Přibližně 20 původních opakovaně použitelných procedurálních 3D modelů. Karty budou odkazovat na identifikátor modelu, nikoli obsahovat geometrii. V hlavní 2D aplikaci zatím zůstávají symbolické emoji a CSS tvary.

## Herní plocha a budoucí vizuální etapy

Plocha dominuje obrazovce. Týmy označují dvě barevná stanoviště, názvy postav zůstávají nad figurkami a symbol ✦ označuje modifikátory. Myš ukazuje krátký popis. Kliknutí nebo dotyk otevírá detail. Sbalený přehled umožňuje ovládání klávesnicí i bez WebGL.

D2 rozvine modely, materiály, animace, náhledy a plastelínový vzhled všech obrazovek. D3 doplní přeskočitelnou výsledkovou sekvenci s tramvají, trofejí a tancem. D4 rozšíří motivy karet a přidá volitelné hosty. D5 doplní zvuky, hudbu a hlasitost.

## Tři vzory D2 v hlavní hře

Lékaře rozlišuje světlý plášť a stetoskop, vědkyni drdol, obroučky a baňka. Pes má čtyřnohou siluetu, převislé uši a obojek. Modul sculpts.js skládá díly ze sdíleného nepravidelného oválu, křivek a matných materiálů s procedurálním reliéfem. Karta používá stejnou figurku s portrétním osvětlením. Drobné rostliny a kameny na okraji louky sdílejí jednu instancovanou síť.

## Dokončený vzhled D2

Úvodní obrazovka používá vlastní ilustraci vytvořenou pro projekt pomocí generátoru obrázků. Soubor WebP se načítá lokálně. Papírové plochy, petrolejová tlačítka, teplé terakotové akcenty a výrazné patkové titulky propojují nabídku, předávání, karty a výsledky. Trofej i zámek jsou tvořené CSS.

Všech dvacet identifikátorů databáze vede ke konkrétní figurce. Lidské modely sdílejí části obličeje a těla, kostým doplňují účes, pokrývka hlavy, oděv nebo nástroj. Zvířata mají čtyři pohyblivé nohy, robot mechanické končetiny a mimozemšťan tykadla. Portréty vznikají stejnou funkcí jako figurky na kolejích. Scéna sdílí jeden WebGL renderer s náhledy a vykresluje nejvýše třicet snímků za sekundu. Při omezeném pohybu se statický záběr znovu vykreslí až při změně kamery nebo rozměrů.

## Zkouška ručně tvarované plastelíny · retro robot

Robot vychází z tvaru stolního rádia. Šalvějový plášť, krémový obličej, meruňkové boty a tmavá spára mezi díly pomáhají číst siluetu i v malém náhledu. Tlačítka, ručička ladění a krátké oblouky v rohu obličejové destičky jsou součástí geometrie.

Modul `hand-clay.js` generuje za běhu dvě dlaždice 192 × 192 ze společného periodického vzoru. Jedna mění jas pigmentu, druhá směr odrazu světla na drobných rýhách. Materiály podle barvy sdílejí obě mapy. Při vzdálení kamery se používají menší úrovně textury, aby jemné proužky neblikaly. Větší otlaky mění samotný obrys zaoblených dílů.

Portrét robota má teplé boční světlo, chladné protisvětlo a rozptýlené vyplnění stínů. Na kolejích materiál reaguje na dosavadní denní osvětlení. O použití textur a světel u dalších figur rozhodne vizuální posouzení robota.

## D3 · Výhybka a vítězné pódium

Po tajné volbě rozhodčího oba týmy společně spustí odhalení. Kamera devět sekund sleduje tramvaj na společném příjezdu k výhybce. Dvě cinknutí, zrychlující puls a stmívání vedou k odhalení zachráněné koleje. Během záběru jsou k dispozici pouze ovládání zvuku a přeskočení.

Na pódiu stojí modelovaná trofej vedle postav zahraných na zachráněnou kolej. Figurky přešlapují za krátké původní vítězné melodie. V posledním kole titulek zobrazuje celkové vítěze podle trestných bodů, zatímco popisek označuje zachráněnou kolej posledního kola. Při omezeném pohybu hra přejde rovnou ke statickému pódiu. Hudbu a zvonek vytváří místní syntéza Web Audio. Volbu ztlumení si prohlížeč pamatuje.

Mimozemšťan používá stejnou procedurální strukturu plastelíny jako retro robot. Má prstencový límec, dvojici nádrží a odznak s hvězdnou mapou. Kartička používá stejný model s portrétním nasvícením.

## D4 · Textoví hosté

Volitelní hosté se zobrazují na výsledcích mezi koly jako fiktivní komentátoři s textem ze stávající databáze. Výchozí volba je vypnutá. Nové motivy karet využívají dosavadní modely a portrétní systém.

## RC1 · Atmosféra a ovládání

Tři hlasitosti oddělují hudbu, přírodu a efekty. Zvuk vzniká po uživatelském gestu. Přechody obrazovek ukončují atmosféru a výsledková hudba přebírá jedinou hudební stopu. Jemně zvýšený reliéf stávajících matných materiálů zachovává modely a kompozici. Rozsáhlé úpravy krajiny a výměna všech materiálů jsou odložené do posouzení výkonu na školním počítači.

## RC2 · Sezony, modely a zvuk

Konfigurace sezon obarvuje společnou geometrii a přidává podle období květiny, motýly, houby, listy nebo sníh. Úsporná kvalita snižuje pixel ratio a počet dekorací a vypíná stíny. Omezený pohyb zastavuje částice i reakce figurek. Karty a kamera používají stejné modely. Miminko je samostatná sedící postava s pohybem ručiček. Filipův portrét je stylizovaný podle dodaného popisu.

Hudba používá původní předem syntetizované instrumentální skladby se stereo prostorem. Přehrává se jedna hudební stopa, v prostředí navíc ptáci a při oslavě potlesk. Reakce figur mají společné kategorie a časovou ochranu proti opakování. Zvukové prostředky mají dohromady přibližně 440 kB.

## RC3 · Vizuální doladění

Tlačítka používají společný CSS reliéf, teplé stíny a stav stisku. Tramvaj sdílí s robotem matný materiál s reliéfem plastelíny a lehce deformovanou geometrii. Okna, rámy, dveře, světla, náboje a střešní díly tvoří vrstvený model použitý na ploše i ve filmu.

Přepínač ročních období mění výhradně materiály krajiny a výzdobu v existující scéně. Kolekce načítá malé obrázky ze stejných 3D modelů po dávkách. Karty bez 3D modelu mají symbol kategorie. Výsledkový film přechází přes tmavě červenou do černé, po krátkém tichu zobrazí otázku a otevře původní oslavu.

## Release Candidate 4

Jemná opakovatelná textura povrchu propojuje hlavní nabídku, dialogy a ovládání. Ikony používají malé SVG masky. Stisk mění výšku okraje a vnitřní stín. Výsledkový přechod rozvine přes obraz texturovaný plát terakotové barvy a vysadí otázku po písmenech v krátkých krocích.

Ve scéně i na kartách vycházejí figurky z modulárních kostýmů a rekvizit. Mezi novými znaky profesí jsou soudcovský talár, mechanikův klíč a hudebníkova kytara. Portréty hostů používají čtyři vykreslené pózy v jediném souboru WebP na hosta. Kolekce si tento soubor vyžádá při spuštění gesta. Při omezení pohybu ponechá statický portrét.

[Srovnání obrazovek, modelů a hostů](docs/rc4/README.md)

## Release Candidate 5

Historická Praha používá společnou kolejovou plochu. Domy skládáme z opakovaných omítek, oblouků, říms, střech, vikýřů a květinových truhlíků. Okenní díly a ozdoby stejné barvy vykresluje Three.js ve skupinách instancí. V pozadí stojí palác, katedrální věže a měděná kupole. Úsporná varianta omezuje zaoblení, vikýře, květiny, holuby a stíny.

Symboly na modifikátorech jsou předem vykreslené reliéfy. Světlo a kontaktní stínování se počítají z výšky jednotlivých vrstev. Zdroj obrázků je v `assets/modifiers/sculpt.py`, přiřazení podle stabilních ID v `js/modifiers.js`. Na telefonu se načítají malé obrázky WebP.

## RC6.1 – Kamera při předání

Figurky každé větve jsou mírně natočené k výchozímu místu své týmové kamery. Delší barevně zakončené pražce navazují na kolej u každé figurky. Kamera rozhodčího stojí na straně příjezdové koleje a míří mezi týmy.

Přechod trvá 1,25 sekundy. Kamera opisuje kratší oblouk kolem plynule posouvaného cíle, se zpomalením na obou koncích. Ruční gesto převezme ovládání. Při předání se veřejné plátno odpojí od obrazovky a jeho vykreslování se pozastaví. Soukromá nabídka vzniká znovu až pro potvrzenou roli. Při změně profilu se ponechá WebGL kontext, kamera i existující figurky.

## RC6.5 – Kamera v úrovni postav a výtvarný standard

Výtvarnou předlohou je fyzická plastelínová maketa pro stop-motion film. Jeden objekt může kombinovat několik odstínů téže barvy, třeba tmavší lem rukávu a světlejší šev. Švy, přehyby, knoflíky a promáčknutí mají vlastní objem a mírně nepravidelnou siluetu. Matné materiály a měkké boční světlo pomáhají těmto detailům vyniknout. Otisk prstu je místní detail povrchu. Tento standard platí pro další tvorbu modelů.

Oba týmy sledují obličeje přibližně ze 17° nad vodorovnou rovinou. Rozhodčí stojí výš u příjezdové koleje a vidí rozvětvení. Souvislý probarvený okraj kolejového lože propojuje pražce a figurky po celé délce větve. Převzetí kamery, ruční oběh a zoom se pohybují uvnitř volného prostoru před kulisami.

Popisek nad figurkou uvádí počet aplikovaných modifikátorů. Detail v rohu plochy ukazuje původní kartu a jednotlivé schopnosti s jejich symboly. Najetí otevře dočasný náhled, klepnutí jej připne. Během předávání počítače se panel odstraní.

## RC6.6 – Lesní okraj a dřevěné pražce

Sezonní les navazuje na původní nepravidelný okruh 32 stromů. Mezi kolejištěm a korunami leží ostrůvky nižších rostlin a kamenů. Při změně pohledu se podle vzdálenosti koruny od spojnic kamery se stanovišti dočasně skrývají jednotlivé stromy. Ostatní udržují hloubku záběru. Trsy a drobné detaily využívají jednu společnou geometrii s barvami jednotlivých otisků.

Šest rozšířených dřevěných pražců leží ve středu pevných kolejových větví. Polohu figurky i kolejové křivky určuje stejný bod. Tým rozlišuje sloupek u konce větve. Tramvaj se ve výsledkové animaci pohybuje po samostatném společném příjezdu před výhybkou.

## RC6.7 – Ruka na spodním okraji desky

Spodní lišta má vlastní prostor pod 3D záběrem. Nese plastelínový balíček s počtem karet, pokyn k aktuální fázi a vysouvací nabídku. Na širším displeji leží tři karty vedle sebe. Na telefonu část sousední karty naznačuje možnost vodorovného posunu. Stejné modely poskytují ilustrace v ruce i figurky na koleji.

Nové karty ukážou rub a otočí se postupně s odstupem 180 ms. V režimu omezeného pohybu je líc čitelný ihned. Výběr označuje zelená plocha, vystouplý okraj a fajfka. Při cílení modifikátoru svítí u veřejných figurek kroužky. Vybraný cíl má zlatý kroužek, označený název a jméno u potvrzovacího tlačítka. Připnutý detail ukazuje původní popis i předchozí modifikátory.

Soukromá nabídka vzniká až po potvrzení profilu a dokončení kamerového přeletu. Na předávací obrazovce je odstraněná z DOM. Ruční sbalení uchová rozehraný výběr a změna prostředí jej zachová.

## RC6.8 – Pražská maketa, návrh kompozice

Pohled přes koleje týmu A vede přes kamenné oblouky Karlova mostu a barevné tahy Vltavy k terasám Hradčan. Chrám svatého Víta má dvojici štíhlých věží a měděnou báň jižní věže. Protilehlý pohled týmu B uzavírá kupole svatého Mikuláše. Rozhodčí sleduje obě větve z nároží náměstí. Výšku zástavby a průchody určuje již schválená dráha kamery.

Paleta vychází z terakotových střech, světlých omítek a patinované mědi v ilustraci hlavního menu. Na vzorových domech mají tašky, vikýře, rámy výloh, okenice a truhlíky vlastní reliéf. Jemnější kresbu dlažby nese opakovatelná textura vějířové mozaiky. Na opačném břehu se se vzdáleností zjednodušují střechy a fasády.

### RC6.9 – Měřítko pražského náměstí

Dvě nepravidelné řady domů lemují přístup na náměstí. Směrem ke Karlovu mostu se ulice stáčí podél nábřeží. Hradní svah, arkády a katedrála tvoří kratší sled vrstev za řekou. Před jižní frontou je pás lamp, laviček a květináčů. V místech přeletu kamery ustupují jen konkrétní nárožní domy.

## RC7.0 – Výtvarný checkpoint postav

Vzorové postavy odlišují profily hlavy a trupu, proporce, tvar očí, barevné prameny vlasů a rekvizity. Tvarované části nesou mírnou odchylku pigmentu přímo ve vrcholech. Hlava, trup a dvě nohy používají sloučenou geometrii jednotlivých pohyblivých částí. Více instancí sdílí formu a materiál, každá má vlastní pózu. Drobná gesta hlavy používají dvanáct poloh za sekundu. [Galerie a příslušné karty](docs/rc70/README.md)

### Finální obsazení

Zaoblený běžecký dres spojuje ramena s pažemi v protiběžném pohybu. Kartografka drží mapu a kompas. Základní model určuje profesi, pro konkrétní karty se přidává rekvizita podle ID. Stejnou variantu používá deska, živý náhled ruky i portrét v kolekci.

## RC7.1 – Podoba konkrétní karty

Identifikátor modelu určuje původní siluetu. ID karty určuje rekvizitu a u lidských variant také pigment oděvu. Robot a zvířata mohou nést samostatnou modelovanou rekvizitu při zachování původní kostry. Veřejný detail ukazuje stejný portrét jako kolekce a pod původním popisem uvádí přidané modifikátory.

## RC7.2 – Speciální hosté

Ewa má dva modelované copy, šeříkový koncertní oděv s květy a mikrofon u úst. Ester stojí v pokrčeném postoji na snowboardu a nosí tvarovanou helmu, zakřivené brýle a bílo-modro-korálovou kombinézu. Sdílená geometrie umožňuje vykreslit stejné modely na stanovišti i pro obrázky v kolekci.

## Bonusové karty podpory

Osobnost stojí na volné týmové pozici a používá orientaci své řady. U staršího uložení s plnou řadou se umístí vedle střední figurky. Kliknutí otevře stejný detail jako u běžné postavy.

## Schválené rozhraní Handcrafted Clay

Hlavní menu používá přímo dvoubarevný nápis z plastelínových válečků a šest reliéfních tlačítek varianty B. Obrázky přepínačů, povrchy karet a potvrzovací tlačítko sdílí hra s výtvarným ateliérem. Kompozici menu na úzkých displejích nadále určuje původní responzivní rozvržení.

Šalvějová označuje hlavní akci, terakota rámuje běžné karty a krémová nese delší texty. Výběr pozná hráč podle zelené vrstvy i vystouplé fajfky. České názvy pevných obrazovek mají předem nasvícený reliéf. Jména hráčů, skóre a popisy karet se vykreslují místním písmem Nunito.

Sdílená vrstva `css/handcrafted.css` skládá pružné rámečky z devíti částí. Tlačítka a přepínače mají běžnou sémantiku HTML, dostupný název a viditelné klávesnicové zaměření. Při omezeném pohybu se nadzvednutí a stlačení vynechá. Grafiku rozšíření lze znovu vyrobit skriptem `docs/atelier/herni-prvky.py`.

[Srovnávací galerie skutečných obrazovek](docs/handcrafted/index.html)
