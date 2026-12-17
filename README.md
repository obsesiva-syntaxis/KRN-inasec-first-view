# Tour 3D planta INASEC

Vite + three.js, sin framework.

```bash
yarn            # instala dependencias (o: npm install)
yarn vite       # desarrollo en http://localhost:5173
yarn build      # genera dist/
yarn preview    # prueba el build
```

## Qué editar
- `src/content.js`: textos y colores de cada punto.
- `public/pcc.html`: app de Control de PCC que se abre en el monitor del jefe de turno. Puede reemplazarla por una versión nueva con el mismo nombre.
- `src/models.js`: geometría de cada equipo (una función por estación).
- `src/main.js`: cámara, hotspots, transición a la pantalla, líneas animadas.
- `src/style.css`: tokens de color (claro y oscuro), cards y app de la pantalla.

## Deploy
Sitio estático: publique la carpeta `dist/` en Cloudflare Pages, Netlify o GitHub Pages
(comando de build `yarn build`, carpeta de salida `dist`).

Detalle del proyecto en `CONTEXT.md`.
