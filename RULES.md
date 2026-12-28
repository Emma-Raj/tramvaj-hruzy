# Pravidla a stav ověření

Tento dokument odděluje ověřená pravidla originálu od návrhů vlastní týmové varianty. Zdrojem pro první průzkum byl veřejný anglický rulebook Trial by Trolley v1 a oficiální demonstrace na PlayingCards.io. Text je pouze shrnutí pravidel, nikoli kopie karet nebo grafiky.

## Ověřený klasický režim

- Hra je určena pro 3–13 hráčů. Jeden hráč je v každém kole průvodčí (rozhodčí), ostatní vytvoří dva přibližně stejně velké týmy.
- Na začátku kola jeden člen každého týmu dostane tři nevinné karty, jiný tři vinné karty a další tři modifikátory. Při menším týmu může jeden hráč zastávat více rolí.
- Každá kolej nejprve dostane jednu náhodnou nevinnou kartu z balíčku.
- Každý tým vybere ze své ruky jednu nevinnou kartu na vlastní kolej.
- Každý tým vybere jednu vinnou kartu na soupeřovu kolej.
- Každý tým zahraje jeden modifikátor na libovolnou postavu na libovolné koleji. Při více než třech hráčích v týmu dostává každý další hráč tři modifikátory a jeden zahraje.
- Po argumentaci průvodčí vybere kolej. Každý hráč týmu na zvolené koleji získá jeden trestný žeton.
- Všechny zahrané karty se odhodí; dojde-li balíček, zamíchá se odhazovací hromádka.
- Průvodčím dalšího kola je hráč nalevo od současného průvodčího. Ostatní se posunou tak, aby vznikly nové, přibližně stejně velké týmy.
- Hra končí, jakmile byl každý hráč průvodčím. U 3–4 hráčů musí být každý průvodčím dvakrát. Vyhrává hráč s nejmenším počtem trestných žetonů; shoda zůstává shodou.

## Volitelný vlastní týmový režim

Stálé týmy A a B a stálý rozhodčí nejsou základním pravidlem originálu. Budou označeny jako vlastní varianta. Před implementací je potřeba definitivně určit délku partie, týmové bodování a způsob střídání rolí uvnitř týmů.

## Otevřené otázky

- Přesná hot-seat interpretace rolí u 3–5 hráčů, aby každý soukromě viděl jen své karty a ovládání nebylo zdlouhavé.
- Zda nabídnout volitelnou variantu „Spolupachatelé“, ve které hraje modifikátor každý účastník.
- Jak řešit pořadí modifikátorů v digitální verzi, protože originál umožňuje týmovou domluvu a fyzické hraní je volnější.
- Konečná pravidla vlastního týmového režimu.
- České názvosloví: v prototypu používáme „rozhodčí“, v tematických textech lze později přejít na „průvodčí“.

## Zdroje

- Trial by Trolley Rulebook v1, Explosm / Skybound (veřejně dostupné PDF)
- Oficiální ukázka Trial by Trolley na PlayingCards.io

## Digitální průchod C1

Oba týmy dostanou předem trojici nevinných, vinných a modifikačních karet. Každý člen týmu nad tři přidává další samostatnou trojici modifikátorů. Po rozdání se na každou kolej odhalí jedna náhodná nevinná postava. Týmy v každé fázi vybírají postupně na sdíleném zařízení. Po modifikátorech se odděluje debata a rozhodnutí. Rozhraní vybírá zachráněnou kolej. Pozice v rámci stanoviště nemá herní dopad. C1 končí po jednom kole.

[Referenční příručka Trial by Trolley](https://cdn.1j1ju.com/medias/9a/da/dc-trial-by-trolley-rulebook.pdf)

## Kompletní digitální partie

V klasickém režimu jména určují kruhové pořadí. Po každém kole přebírá roli další osoba. Zbývající osoby se v tomto pořadí rozdělí přibližně napůl. Po společném odhalení dostane každý člen nezachráněného týmu jeden trestný bod. Konečné pořadí určuje nejnižší počet bodů. Při shodě hráči sdílejí výhru. Se třemi nebo čtyřmi hráči rozhoduje každý dvakrát.

Vlastní režim pevných týmů ponechává prvního hráče jako rozhodčího. Následují členové A a poté B. Partie trvá 1–20 kol a nezachráněný tým dostává jeden týmový trestný bod za kolo.

## Správa RC1

Časovač debaty pouze upozorní na uplynutí času. Rozhodčí ukončuje debatu tlačítkem. Pozastavení uchová zbývající čas. Potvrzená ruční oprava trestných bodů je administrativní zásah. Historie kol uchovává vítěznou kolej a rozhodčího, aktuální pořadí vychází z aktuálních bodů.

## Obsah RC2

Databáze obsahuje 40 pozitivních, 40 negativních, 40 modifikačních karet a 21 fiktivních bonusových hostů. Novým hráčům se hosté zapínají. Starší explicitní volba se respektuje. Hosté se neopakují do vyčerpání sady a lze je přeskočit. Roční období má výhradně vizuální význam.

## RC6.6 – Přestávka mezi koly

Po výsledku lze přejít přímo do dalšího kola. Všech osm aktivních osobností je dostupných v Kolekci. Automatické návštěvy jsou dočasně vypnuté i při obnovení starší partie.

## Bonusové karty podpory

V nových partiích se při zapnuté volbě Známé osobnosti losují nevinné postavy a osobnosti ze společného zamíchaného balíčku. Počáteční figurky na kolejích jsou vždy nevinné postavy. Z každé nabídky tří karet tým potvrzuje jednu. Pokud zvolí osobnost, stojí mimo koleje, nepřijímá modifikátory a v tomto kole chrání tým i jeho členy před jedním trestným bodem. Při vítězství se ochrana neukládá na později.

Osobnosti i modifikátory se dají samostatně vypnout před začátkem partie. Při vypnutých modifikátorech se jejich karty nerozdávají a po vinných postavách následuje debata. Dříve uložené partie se dohrávají podle původního způsobu rozdávání a bodování.
