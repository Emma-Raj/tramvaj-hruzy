# RC7.0 – Galerie hotových figurek

[Otevřít galerii 33 modelů a osmi variant rekvizit](galerie.html)

Čtyři původní mimozemské karty převzaly kartografie a charitativní běh. Při načtení staré partie se nahradí jejich texty a modely podle původních ID. Pořadí balíčků, zahrané modifikátory a skóre se zachovají.

Při srovnání stejné šestice ID na pražské desce (980 × 510, standardní režim, SwiftShader) klesl počet vykreslovacích volání z 334 na 156, počet trojúhelníků z 354 576 na 332 268 a medián pěti zahřátých snímků z 1 038 na 986 ms. Fyzický telefon nebyl součástí tohoto měření.

## Archiv původního výtvarného checkpointu


[![Portréty původních a nových figurek](figurky.jpg)](figurky.jpg)

| Pohled | RC6.9 | RC7.0 |
| --- | --- | --- |
| Tým A | [Původní figurky](old70-team-a.jpg) | [Lékař, vědkyně a babička](new-team-a.jpg) |
| Tým B | [Původní figurky](old70-team-b.jpg) | [Hudebník, sportovec a mimozemšťan](new-team-b.jpg) |

Snímky pocházejí z WebGL. Porovnání používá stejnou kameru a portrétní osvětlení pro každou dvojici. Herní záběry ukazují sestavenou ukázkovou šestici v pražské scéně. V databázi schází běžná karta sportovce, proto je na původní desce jedno místo volné.

## Přiřazení ke kartám

| Karta | Model | Rozlišovací prvky |
| --- | --- | --- |
| positive_003 – Geniální lékař | doctor | Prošedivělé skráně, delší nos, kapsa pláště, stetoskop |
| positive_021 – Geniální vědkyně | scientist | Kudrnatý drdol, kulaté brýle, lahvička s objevem |
| positive_011 – Obětavá babička | grandmother | Široké tváře, nízko posazené brýle, vyšívaný šál a medailon |
| positive_027 – Hudebník pro každého | musician | Baret, knír, šátek a kytara v hráčské pozici |
| Samostatný vzorek | athlete | Čelenka, široká ramena, startovní číslo 71 a šněrované boty |
| positive_018 – Mimozemský překladatel | alien | Velké oči, tykadla a přenosný hlasový překladač |

Audit pokryl 80 karet postav, 40 modifikátorů a 11 hostů. Současné přiřazení podle profese mnohdy spojuje různé příběhy. Například babička programátorka a obětavá babička sdílejí identifikátor grandmother. Nová podoba se proto vybírá podle dvojice ID karty a modelu. Ve vysouvací ruce se pro těchto pět karet vykreslí stejná figurka jako na desce. Hromadná aktualizace statických portrétů kolekce patří do další etapy.

## Ověření

Prošlo 25 regresních testů. Kontrola v Chromiu načetla 131 položek, zkontrolovala výběr variant a návrat hlavy do klidové polohy při omezeném pohybu. Šest figurek bylo vykresleno ze všech tří herních perspektiv ve všech pěti prostředích.

Při stejných pěti kartách v Praze, standardní kvalitě a rozlišení 980 × 510 klesl počet vykreslovacích volání celé scény z 313 na 149 a počet trojúhelníků z 337 736 na 296 928. Medián pěti zahřátých synchronizovaných snímků klesl z 1 103 na 907 ms na softwarovém rendereru SwiftShader. Výkon na fyzickém telefonu a školním počítači zbývá změřit.
