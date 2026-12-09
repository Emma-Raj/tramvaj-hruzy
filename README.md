# Tramvaj hrůzy

Česká hot-seat digitální adaptace společenské hry založené na tramvajovém dilematu. Projekt vzniká jako školní práce a používá pouze HTML, CSS a JavaScript s knihovnou Three.js pro vykreslení herní plochy.

## Aktuální stav

Hlavní hra obsahuje klasickou partii a režim pevných týmů, soukromé předávací obrazovky, průběžné ukládání a výsledky. Vyberte kartu a potvrďte ji. Hra umístí figurku podle pravidel, u modifikátoru vyberte cílovou postavu. Na kartách i na kolejích se používá stejných dvacet modelů.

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
