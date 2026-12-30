# Tramvaj hrůzy

[Hra na GitHub Pages](https://emma-raj.github.io/tramvaj-hruzy/) · [Galerie rozhraní před a po úpravě](https://emma-raj.github.io/tramvaj-hruzy/docs/handcrafted/)

Česká hot-seat digitální adaptace společenské hry založené na tramvajovém dilematu. Projekt vzniká jako školní práce a používá pouze HTML, CSS a JavaScript s knihovnou Three.js pro vykreslení herní plochy.

## Bonusové karty podpory

V partii se zapnutými osobnostmi obsahuje společný balíček pro vlastní tým 40 nevinných postav a osm osobností. Hráč si vybere jednu ze tří náhodných karet. Zvolená osobnost vystoupí na bezpečném týmovém stanovišti. Pokud rozhodčí zachrání soupeře, tým i každý jeho člen v tomto kole získají nula trestných bodů.

Volby **Známé osobnosti** a **Modifikátory** jsou výchozím nastavením zapnuté. Najdete je v Nastavení i při založení partie. Každá partie si uloží vlastní dvojici voleb. Bez modifikátorů pokračuje hra od vinných postav přímo ke společné debatě. Všech osm osobností si můžete prohlédnout v **Kolekci → Podpora týmu** při jakémkoli nastavení.

[Galerie postav a gest](docs/rc72/galerie.html) · [Ewa a Ester ze tří pohledů](docs/rc72/zkouska/Ewa-a-Ester.pdf)

## RC7.1 – Postavy a jejich karty

[Kompletní přiřazení postav, rekvizit, modifikátorů a hostů](docs/rc71/README.md). Portrét konkrétní varianty otevřete klepnutím na veřejnou figurku.

## RC7.0 – Ručně modelované figurky

[Galerie vydání](https://emma-raj.github.io/tramvaj-hruzy/docs/rc70/galerie.html) obsahuje 33 herních modelů a osm variant rekvizit. Kartičky najdete v hlavním menu v **Kolekci**.

## RC6.9 – Historická Praha

V nastavení nové hry zvolte **Praha**. Během partie se do města přepnete tlačítkem s věží v horním rohu desky. Za kolejemi uvidíte podle své role Hradčany a Karlův most, kupoli svatého Mikuláše nebo ulici vedoucí na náměstí. [Herní pohledy a srovnání výkonu](docs/rc69/README.md)

## RC6.7 – Soukromá ruka na desce

Po převzetí profilu se nabídka otevře pod 3D scénou. Kliknutím kartu vyberete, dalším kliknutím volbu zrušíte. U modifikátoru klepněte na veřejnou figurku nebo vyberte její jméno ze seznamu. Tah dokončíte tlačítkem **Potvrdit výběr**. Ruku lze sbalit do balíčku a znovu otevřít. Na telefonu můžete kartami posouvat do stran. [Snímky ze hry](docs/rc67/README.md)

## RC6.6 – Obnovený les a kolejová stanoviště

Ve všech čtyřech sezonách obklopuje desku blízký les. Každá figurka stojí mezi kolejnicemi na vlastním pražci. Bonusové osobnosti najdete v Kolekci, automatické návštěvy mezi koly jsou dočasně vypnuté. [Srovnání tří verzí a všechny pohledy na sezony](docs/rc66/README.md)

## RC6.5 – Kamera a detail figurky

Každý tým vidí vlastní postavy čelně z mírného nadhledu. Najetím na figurku zobrazíte kartu a všechny její schopnosti. Kliknutím nebo klepnutím detail připnete a křížkem jej zavřete. Stejný detail je přístupný také přes **Přehled postav**. [Srovnávací snímky všech tří rolí](docs/rc65/README.md)

## RC6.1 – Rozmístění figurek a pohledy rolí

Barevné konce pražců spojují figurky s jejich kolejí. Po potvrzení převzetí počítače vidí každý tým své postavy zepředu. Tramvajista má od tramvaje nadhled na obě stanoviště. Pohled můžete otáčet a přibližovat. Tlačítko **Výchozí pohled role** obnoví záběr pro aktivní roli.

[Snímky všech tří pohledů](docs/rc61-camera/README.md) · [Původní srovnání rozmístění s RC5](docs/rc61/README.md)

## Release Candidate 5 – Prague Clay City & Audio Polish

V **Nová hra → Prostředí** vyberte **Praha**. Na ploše ji zapíná také tlačítko s věží vedle čtyř sezon. Město má původní zvukovou smyčku vzdálených zvonů a holubů, hlasitost se řídí posuvníkem **Prostředí**.

Všech 40 modifikátorů používá jeden z deseti původních plastelínových symbolů. Stejný symbol uvidíte v Kolekci, při rozdání i po klepnutí na upravenou figurku. Výběr karty krátce lupne, potvrzení má vlastní tón. Hudba výsledku graduje i pod plastelínovou otázkou.

[Snímky Prahy a kartiček v RC5](docs/rc5/README.md)

## Hratelnost

Hlavní hra obsahuje klasickou partii a režim pevných týmů, soukromé předávací obrazovky, průběžné ukládání a výsledky. Vyberte kartu a potvrďte ji. Hra umístí figurku podle pravidel, u modifikátoru vyberte cílovou postavu. Na kartách i na kolejích se používá stejných 32 herních modelů. Kolekce obsahuje 40 pozitivních karet, 40 negativních, 40 modifikátorů a osm osobností. Každý host má vlastní portrét a krátké gesto.

Na herní ploše klepněte na červenou tramvaj. Dvakrát zazvoní, rozsvítí světla a zhoupne se. Hlasitost upravíte v Nastavení posuvníkem **Efekty**.

[Srovnávací snímky RC3 a RC4](docs/rc4/README.md)

## Spuštění

[Hrát na GitHub Pages](https://emma-raj.github.io/tramvaj-hruzy/)

Pro místní spuštění z kořene repozitáře:

```sh
python3 -m http.server 3000
```

Poté otevřete `http://localhost:3000`. Scéna a portréty používají WebGL 2 a Three.js 0.170.0 z CDN jsDelivr. Při nedostupném 3D lze hrát prostřednictvím textových karet a přehledu postav.

## Testy

```sh
npm test
```

Projekt je statický a lze jej nasadit přes GitHub Pages přímo z hlavní větve.

Podrobnosti jsou v souborech [PLAN.md](PLAN.md), [RULES.md](RULES.md), [DESIGN.md](DESIGN.md) a [PROGRESS.md](PROGRESS.md).

## Release Candidate 1

RC1 spojuje D5 a E a čeká na praktické schválení. Hudba menu, přírodní atmosféra, kroky, výběr karty a výsledková sekvence využívají původní syntézu Web Audio. První kliknutí povolí zvuk podle pravidel prohlížeče. V Nastavení se ukládají samostatné hlasitosti hudby, prostředí a efektů, volitelní hosté, omezený pohyb a délka debaty.

Rozhodčí má při svém tahu rozbalovací správu pro potvrzenou opravu skóre. Pauza nabízí potvrzené ukončení partie. Výsledky obsahují historii kol a Statistiky místní archiv nejvýše 40 dokončených partií. Nová hra vyžaduje potvrzení při nahrazení uložené partie.

### Rozdíly a omezení

Karty i výtvarné modely jsou původní. Digitální hra vede tahy postupně na sdíleném zařízení. Týmový režim a fiktivní hosté jsou vlastní volitelné varianty. Zvolená osobnost poskytuje týmu bodovou ochranu. Prostor na stanovišti nemá vliv na výsledek. Soukromí zajišťují předávací obrazovky, nikoli ochrana proti čtení místního úložiště v nástrojích pro vývojáře.

Uložené starší partie zachovávají tehdejší texty karet. Archiv obsahuje partie dokončené touto verzí. Starší kola bez historie nelze zpětně rekonstruovat. Pro 3D je potřeba WebGL 2 a dostupné CDN. Výkon závisí na zařízení. Při chybě vykreslení zůstávají textové informace a ovládání. Hudba je jednoduchá procedurální instrumentální smyčka, nikoli nahraná skladba.

### AI a licence prostředků

AI pomáhala s programováním, návrhem obsahu, procedurálních modelů, testováním a dokumentací. Úvodní ilustrace vznikla generováním obrázku. Hudba i efekty jsou procedurální a používají Web Audio. Three.js 0.170.0 a jeho doplňky používají licenci MIT (https://github.com/mrdoob/three.js/blob/r170/LICENSE). Rozhraní používá místně uložené písmo Nunito se [svobodnou licencí OFL](assets/handcrafted/OFL.txt). Projekt neobsahuje komerční databázi ani grafické podklady původní hry. Pravidla vycházejí z citované příručky v RULES.md.

### Ruční přejímka RC1

- [ ] Odehrát celou klasickou partii a ověřit rotaci a konečné pořadí.
- [ ] Vyzkoušet pevné týmy, hosty, časovač a opravu skóre.
- [ ] Obnovit stránku uprostřed tahu i filmu a porovnat body.
- [ ] Vyzkoušet zvuk a všechny hlasitosti na skutečných reproduktorech.
- [ ] Ověřit plynulost 3D a názvy postav na školním počítači.
- [ ] Odehrát kolo na telefonu dotykem.

## Release Candidate 2

RC2 přidává sedící miminko, stylizovanou bonusovou figurku Filipa Kalety, reakce figurek, pět dilemat a čtyři sezony. Databáze má 141 položek. Novým hráčům se zapnou fiktivní hosté, dosavadní nastavení zůstává platné. Hráči mohou událost přeskočit. Náhodná sezona se vybere jednou a uloží s partií.

Nastavení nabízí sezony a úspornou grafiku. Změna sezony upraví i uloženou partii, kterou lze následně obnovit. Hudba využívá původní instrumentální kompozice, potlesk a příroda vlastní syntézu. Všechny nové zvukové prostředky mají CC0 a jejich zdrojový výrobní skript je přiložen. [Zvukové licence](assets/sounds/LICENCE.md) · [Vizuální přehled a přejímka RC2](docs/rc2/README.md).

Zvuky a modely jsou stylizované. Subjektivní hodnocení hudby a přirozenosti syntetizovaného potlesku vyžaduje praktický poslech. Čtyři sezony používají společné prostředí, městečko zůstává budoucím motivem.

## Release Candidate 3

Kolekce v hlavním menu nabízí vyhledávání podle názvu i popisu a filtr kategorií. Každá stránka přidá až 18 kartiček. Portréty vznikly ze stávajících modelů, takže Kolekce funguje i bez WebGL.

Roční období lze přepnout v pravém horním rohu herní plochy. Volba se ukládá do partie i Nastavení a při přepnutí zůstane kamera ve stejné poloze. V podporovaných prohlížečích lze plochu otevřít na celou obrazovku. Odhalení trvá přibližně 13 sekund a lze je přeskočit.

[Hrát aktuální verzi na GitHub Pages](https://emma-raj.github.io/tramvaj-hruzy/)
