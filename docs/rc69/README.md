# RC6.9 – Kompaktnější Praha

| Tým A | Tým B | Rozhodčí |
| --- | --- | --- |
| [![Nábřeží za týmem A](tym-a.jpg)](tym-a.jpg) | [![Malá Strana za týmem B](tym-b.jpg)](tym-b.jpg) | [![Náměstí od tramvaje](rozhodci.jpg)](rozhodci.jpg) |

[Otevřená soukromá ruka](ruka.jpg) · [Panorama](panorama.jpg) · [Hradčany](hradcany.jpg) · [Karlův most a Vltava](most.jpg) · [Detail ulice](ulice.jpg) · [Původní Praha a konečná verze ve stejném záběru](srovnani.jpg) · [Standardní a úsporný režim](kvalita.jpg)

## Výkon

V obou verzích vykreslil Chromium se SwiftShaderem stejnou uloženou šestici figurek na ploše 840 × 460. Hodnota pro každou roli je medián pěti zahřátých snímků se synchronním odečtením pixelu. Snímky pro porovnání kvality pocházejí ze stejného měření.

| Režim | Role | RC6.8 v ms | RC6.9 v ms |
| --- | --- | ---: | ---: |
| Úsporný | Tým A | 611 | 507 |
| Úsporný | Tým B | 546 | 414 |
| Úsporný | Rozhodčí | 571 | 512 |
| Standardní | Tým A | 1 175 | 923 |
| Standardní | Tým B | 900 | 790 |
| Standardní | Rozhodčí | 1 219 | 901 |

Čas snímku klesl ve všech šesti záběrech. Kvůli bližší zástavbě vidí například rozhodčí ve standardním režimu přibližně o 7 % více trojúhelníků. Hrubé povrchy budov nadále používají plastelínový materiál. U drobných reliéfů se zjednodušil výpočet osvětlení, vržené stíny zajišťují hlavní objemy a profilované díly sdílejí vrcholy. Jde o softwarové měření na CPU. Výkon na fyzickém telefonu a školním počítači zbývá ověřit.
