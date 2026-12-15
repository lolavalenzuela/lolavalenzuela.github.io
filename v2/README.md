# Portfolio v2 — Lola Valenzuela

Sitio estático (HTML + CSS + JS, sin frameworks ni build). Cada página es un HTML común que se puede editar directo.

## Verlo en la compu

```bash
cd ~/Desktop/PORTFOLIO2-sitio-v2/site
python3 -m http.server 8000   # y abrí http://localhost:8000
```

(Con doble clic en `index.html` también abre, pero algunos navegadores no reproducen los videos desde archivos locales.)

## Estructura

```
site/
├── index.html                    Home: titular, collage → foto completa con frases, índice
├── trabajos/index.html           Grilla editorial de los 6 proyectos
├── trabajos/<proyecto>/index.html  Una página por proyecto (hero, ficha, galería)
├── sobre-mi/index.html           Bio, educación, herramientas, idiomas, CV
├── contacto/index.html           Mail grande con botón para copiar
├── css/style.css                 Todo el diseño. Colores y tipografías en :root
├── js/main.js                    Animaciones (respetan "reducir movimiento")
├── fonts/                        Inter Tight + Inter (licencia OFL)
├── assets/<proyecto>/            Imágenes WebP (800/1600/2400 px) y videos MP4
├── assets/cv/                    CV en PDF
└── vercel.json                   Caché larga para assets y fuentes
```

## Cosas para completar

- **Redes:** en el pie de cada página hay links comentados (Instagram, LinkedIn, Behance). Reemplazá el `#` por el link y sacá el comentario.
- **Material pendiente:** los recuadros rayados (clase `pendiente`) marcan lo que falta: proceso de Frakto, renders en alta de Moluscos, investigación, marketing mix y logo en alta de Conex. Para ocultarlos todos de una, descomentá la línea `.pendiente { display: none; }` en `css/style.css`.
- **Frases de la home:** están en `index.html`, dentro de `.phrases__track`.

## Regenerar las páginas

`_build/build.py` arma los HTML a partir de los textos y la lista de imágenes. Solo hace falta si querés cambiar muchos proyectos de una vez; para cambios chicos, editá el HTML directo. Ojo: correrlo pisa los HTML.

```bash
python3 _build/build.py site
```
