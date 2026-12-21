# RC6.8 – Praha ke schválení

[![Pražská maketa v sedmi pohledech](prazska-maketa.jpg)](prazska-maketa.jpg)

[Panorama](panorama.jpg) · [Hradčany a katedrála](hradcany.jpg) · [Karlův most přes Vltavu](most.jpg) · [Detail ulice](ulice.jpg)

| Tým A | Tým B | Rozhodčí |
| --- | --- | --- |
| [![Pohled týmu A](tym-a.jpg)](tym-a.jpg) | [![Pohled týmu B](tym-b.jpg)](tym-b.jpg) | [![Pohled rozhodčího](rozhodci.jpg)](rozhodci.jpg) |

[Pohled při výběru modifikátoru se soukromou rukou](ruka.jpg) · [Stejná scéna před úpravou a po ní](srovnani.jpg)

Herní záběry vznikly při obnovení rozehrané partie se šesti veřejnými figurkami v Chromiu. Pro architektonické detaily byla kamera ve stejné WebGL scéně umístěna blíž k budovám.

## Srovnání výkonu

RC6.7 na revizi `5967bbf` a rozpracovaná RC6.8. Obě verze vykreslily stejných šest figurek v rozlišení 840 × 460. Časy jsou mediány z pěti zahřátých snímků se synchronním odečtením pixelu. SwiftShader používá procesor. Čísla proto popisují pouze tento testovací počítač.

| Režim a pohled | Čas RC6.7 → RC6.8 (ms) | Trojúhelníky RC6.7 → RC6.8 |
| --- | ---: | ---: |
| Úsporný, A | 365 → 600 | 278 758 → 293 988 |
| Úsporný, B | 390 → 498 | 255 590 → 257 952 |
| Úsporný, rozhodčí | 396 → 596 | 293 886 → 297 796 |
| Standardní, A | 746 → 1 179 | 346 126 → 343 828 |
| Standardní, B | 863 → 893 | 324 494 → 303 740 |
| Standardní, rozhodčí | 882 → 1 066 | 361 446 → 354 116 |

Město sdílí formy a materiály podle částí ulice, aby šlo mimo záběr vynechat celé skupiny detailů. Úsporná varianta omezuje počet tašek, vikýřů a odlesků na řece. Zachovává celý most, hrad i chrámové věže. Plynulost na fyzickém telefonu a školním počítači zbývá změřit.
