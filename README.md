# Portfolio — David Román González

Portfolio personal de un **QA Software Engineer Analyst / QA Automation Engineer**.
Sitio estático, bilingüe (ES/EN), sin frameworks, sin dependencias y sin paso de compilación.

> **Demo:** _pendiente de desplegar_ · **Contacto:** dromang5@gmail.com

---

## Qué incluye

- **Bilingüe ES/EN** con conmutador. El español está escrito en el HTML, así que la página se lee entera aunque JavaScript falle; el inglés se aplica desde el diccionario.
- **Dos temas**: papel (claro) y tinta invertida (oscuro), con detección de `prefers-color-scheme` y persistencia en `localStorage`.
- **Dirección visual de lector electrónico**: textura de pantalla e-ink, indicador de posición de lectura y un destello de refresco de tinta en cada cambio de estado. El neón queda reservado a los estados de interacción.
- **Accesibilidad**: HTML semántico, enlace de salto al contenido, foco visible por teclado, `aria-*` en todos los controles y `prefers-reduced-motion` respetado.
- **CV imprimible**: hoja `print.css` aparte que convierte la página en un CV de una sola columna listo para guardar en PDF.
- **Sin rastreadores** ni peticiones a terceros. Las tipografías son las del sistema, así que no hay descargas de fuentes.

---

## Estructura del proyecto

```
.
├── index.html                 Documento único, marcado con BEM
├── assets/
│   ├── favicon.svg
│   ├── css/
│   │   ├── 01-tokens.css      Variables de color, tipografía y ritmo · temas
│   │   ├── 02-base.css        Reset, tipografía de documento, textura, accesibilidad
│   │   ├── 03-layout.css      Cabecera, rejilla de capítulos, portada, pie
│   │   ├── 04-components.css  Botones, chips, tarjetas, línea de tiempo, contacto
│   │   ├── 05-motion.css      Refresco e-ink, revelado al scroll, movimiento reducido
│   │   └── print.css          Se carga con media="print"
│   └── js/
│       ├── i18n.js            Diccionario de contenidos ES/EN
│       └── main.js            Comportamiento (idioma, tema, scroll, copiar, imprimir)
├── .editorconfig
├── .gitignore
└── README.md
```

**El número del nombre es el orden de la cascada.** Los ficheros se enlazan en `index.html` de menor a mayor, así que la especificidad se resuelve por orden de carga y no hace falta forzarla. Los únicos `!important` del proyecto están en `05-motion.css` (el reseteo universal de `prefers-reduced-motion`, que debe ganar a cualquier transición) y en `print.css`; ambos son usos deliberados. Si añades una regla, colócala en el fichero que le corresponde por responsabilidad, no en el último.

---

## Ejecutar en local

Al no haber compilación, basta con abrir el archivo:

```bash
open index.html          # macOS
xdg-open index.html      # Linux
```

Para servirlo por HTTP, que es lo más parecido a producción:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

---

## Convenciones de código

**HTML** — Metodología **BEM** (`bloque__elemento--modificador`) y etiquetas semánticas: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, con `aria-labelledby` en cada capítulo. Sin `div` decorativos donde exista una etiqueta con significado.

**CSS** — Propiedades personalizadas para todos los colores y escalas; ninguna cifra suelta repetida. Escala tipográfica fluida con `clamp()`. Un único selector por bloque BEM y anidamiento cero.

**JavaScript** — ES5 dentro de una IIFE, sin variables globales salvo `window.DRG_I18N`. Mejora progresiva: cada bloque comprueba que su elemento existe antes de asociar el evento, y los accesos a `localStorage` van dentro de `try/catch` para no romper en modo privado.

---

## Cómo editar el contenido

### Añadir o completar un proyecto

Las cuatro tarjetas de la sección `#proyectos` son plantillas. Para publicar una:

1. En `index.html`, sustituye el título y el texto de la tarjeta.
2. Cambia los `<li class="chip">` por tu stack real.
3. Pon la URL en los dos `.project-link` y **borra el atributo `aria-disabled="true"`** de cada uno.
4. Elimina el `<p class="project__badge">` («Por completar»).
5. En `assets/js/i18n.js`, traduce las claves `p1.title` y `p1.text` (o las que corresponda) en `es` y en `en`.

Para añadir una quinta tarjeta, duplica un bloque `<article class="project">` completo y usa claves nuevas (`p5.title`, `p5.text`).

### Cambiar un texto

Cada texto traducible lleva un atributo `data-i18n="clave"` en el HTML. Cámbialo en dos sitios:

1. El texto visible en `index.html` (es la versión en español y la que se ve sin JavaScript).
2. Las dos entradas de esa clave en `assets/js/i18n.js`, dentro de `es` y de `en`.

Los atributos traducibles usan `data-i18n-attr="atributo:clave"`, por ejemplo `data-i18n-attr="aria-label:ui.navLabel"`.

### Cambiar la paleta o la tipografía

Todo está en `assets/css/01-tokens.css`. El tema claro se define en `:root` y el oscuro en `[data-theme="dark"]`; si cambias un token, cámbialo en los dos bloques. El acento violeta (`--plasma`) se usa **solo** en la sección de IA, para que el color signifique algo.

---

## Desplegar en GitHub Pages

```bash
git init
git add .
git commit -m "feat: portfolio inicial"
git branch -M main
git remote add origin git@github.com:<usuario>/<repositorio>.git
git push -u origin main
```

En **Settings → Pages**, elige `Deploy from a branch`, rama `main` y carpeta `/ (root)`. No hace falta acción de build: son ficheros estáticos.

Antes de publicar, actualiza en `index.html` la etiqueta `og:url` y añade `og:image` si quieres una previsualización al compartir el enlace.

---

## Licencia

El código es libre de reutilizar. Los contenidos del CV (textos, trayectoria y datos personales) son propiedad de su autor.
