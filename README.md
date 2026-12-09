# Tramvaj hrůzy

Česká hot-seat digitální adaptace společenské hry založené na tramvajovém dilematu. Projekt vzniká jako školní práce a používá pouze HTML, CSS a JavaScript bez externích závislostí.

## Aktuální stav

První prototyp obsahuje hlavní menu, nastavení nové hry a bezpečné přepínání mezi obrazovkami týmu A, týmu B a rozhodčího. Samostatná stránka `prototype-3d.html` slouží k posouzení nového 3D vizuálního směru. Kompletní pravidla a herní kolo zatím implementovány nejsou.

## Spuštění

Otevřete `index.html` v prohlížeči nebo spusťte jednoduchý lokální server:

```sh
python3 -m http.server 3000
```

Poté otevřete `http://localhost:3000`.

3D prototyp je na adrese `http://localhost:3000/prototype-3d.html`. Na GitHub Pages použijte cestu `/tramvaj-hruzy/prototype-3d.html`.

3D scéna používá Three.js 0.170.0 z CDN jsDelivr. Pro její první načtení je proto potřeba internetové připojení. Původní 2D prototyp tuto závislost nemá.

## Testy

```sh
npm test
```

Projekt je statický a lze jej nasadit přes GitHub Pages přímo z hlavní větve.

Podrobnosti jsou v souborech [PLAN.md](PLAN.md), [RULES.md](RULES.md), [DESIGN.md](DESIGN.md) a [PROGRESS.md](PROGRESS.md).
