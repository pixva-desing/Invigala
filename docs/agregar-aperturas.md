# Cómo agregar las nuevas aperturas en video (37$) al catálogo

Cada apertura nueva es una tarjeta más en el catálogo. Si la tarjeta lleva `data-tier="video"`:
- muestra el precio **37$** en dorado,
- aparece el filtro **«Apertura cinematográfica · 37$»** (se muestra solo cuando hay al menos una).

## 1. Archivos de cada diseño

Nombre del diseño: `<evento>-<modelo>-<color>`, por ejemplo `boda-imperial-champan` o `xv-princesa-rosa`.

| Qué | Dónde |
|---|---|
| Demo web completa | `sitio/demos/<id>/index.html` (y su carpeta `media/`) |
| Captura de portada (600×1298, webp) | `sitio/img/<id>-intro.webp` |
| Video de apertura corto para la tarjeta (mp4, vertical, sin sonido, ≤ 2 MB) | `sitio/img/<id>-apertura.mp4` |

## 2. Tarjeta para pegar

Pégala dentro de `<section class="grid" aria-label="Diseños">`, **en los 6 archivos** del catálogo
(`sitio/catalogo/index.html` y `sitio/catalogo/{boda,xv,bautizo,baby-shower,cumpleanos}/index.html`).

Rutas: en `sitio/catalogo/index.html` usa `../`; en las subcarpetas usa `../../`.

```html
<article class="card" id="ID" data-ev="boda" data-tier="video" data-demo="../demos/ID/" data-name="NOMBRE" data-wa="https://wa.me/584241646158?text=Hola%2C%20quiero%20la%20invitaci%C3%B3n%20con%20apertura%20en%20video%20%C2%ABNOMBRE%C2%BB%20(37%24)" style="--t:#F3E9DC">
  <button class="shot" type="button" data-open aria-label="Abrir la demo del diseño NOMBRE">
    <span class="ptag">37$</span><span class="phone"><video src="../img/ID-apertura.mp4" poster="../img/ID-intro.webp" muted loop playsinline autoplay preload="metadata"></video><img src="../img/ID-intro.webp" alt="" loading="lazy" decoding="async" width="600" height="1298" hidden></span>
    <span class="play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>Toca y ábrela</span>
  </button>
  <div class="info">
    <p class="ev">Bodas</p><h2>NOMBRE</h2>
    <p class="cost"><b>37$</b><span>Apertura cinematográfica</span></p>
    <p class="d">UNA FRASE: cómo se abre la apertura.</p>
    <ul class="tags"><li>Apertura en video</li><li>Música</li><li>Cuenta regresiva</li><li>Confirmación por WhatsApp</li></ul>
    <p class="pal"><i style="background:#COLOR1"></i><i style="background:#COLOR2"></i><i style="background:#COLOR3"></i><span>5 colores</span></p>
    <div class="acts"><button class="btn line sm" type="button" data-open>Ver demo</button><a class="btn plum sm" href="(mismo enlace de data-wa)" target="_blank" rel="noopener">La quiero</a></div>
  </div>
</article>
```

- `data-ev`: `boda` o `xv`.
- La `<img hidden>` es obligatoria: el visor del catálogo la usa como portada mientras carga la demo.
- Pon las tarjetas de video **al principio** de la grilla para que se vean primero.

## 3. Instrucción para Claude

> En el repo pixva-desing/invigala, rama nueva: agrega estas N aperturas al catálogo siguiendo `docs/agregar-aperturas.md`
> (tarjeta con `data-tier="video"`, 37$, en los 6 archivos del catálogo, rutas `../` en la raíz y `../../` en subcarpetas).
> Archivos: [lista]. Revisa que todas las rutas existan y abre un PR; no publiques en main sin mi visto bueno.
