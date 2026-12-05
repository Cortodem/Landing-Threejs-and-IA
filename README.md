# Ejecutar el proyecto con PHP

El proyecto es una web estática de HTML, CSS y JavaScript; no necesita una compilación de PHP. `index.php` sirve la página principal existente y deja que el navegador cargue sus scripts, estilos y recursos.

## Servidor local

Con PHP instalado, abre una terminal en la carpeta del proyecto y ejecuta:

```bash
php -S localhost:8000
```

Después visita <http://localhost:8000/>. También puedes abrir <http://localhost:8000/index.php>.

## Hosting PHP

Sube la carpeta del proyecto a la raíz pública del hosting (por ejemplo, `public_html`) y accede al dominio. Conserva `secciones.json` junto a `index.html` e `index.php`, además de `main.js`, `ui.js`, `style.css` y la estructura de `assets/`; la página carga el JSON mediante una solicitud HTTP relativa.

Three.js y GSAP se cargan desde CDN, así que el navegador necesita acceso a Internet para mostrar la experiencia 3D.
