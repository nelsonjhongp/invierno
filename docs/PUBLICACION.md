# Distribución de Invierno

| Destino | Qué se entrega |
| --- | --- |
| Rama `main` | Fuentes seleccionadas, imágenes del juego, documentación y pruebas. |
| GitHub Releases | EXE y ZIP portable de Navidad, HTML autónomo y sumas SHA-256 de la versión. |
| GitHub Pages o Vercel | Navidad usa la carga progresiva generada desde el HTML verificado. Para la demo básica se usa `dist/web/`. |
| Equipo personal | La colección, los recuerdos y todos los archivos obtenidos con las variantes locales. |

[Jugar en GitHub Pages](https://nelsonjhongp.github.io/invierno/) · [Descargar versiones](https://github.com/nelsonjhongp/invierno/releases)

## Navidad con música

En el equipo con la biblioteca autorizada, ejecuta `npm run navidad`. Si falla la verificación, detén la entrega y revisa los cambios. El paquete en `dist/navidad/` incluye el HTML y el EXE. Ejecuta `npm run test:pages`. Para Pages publica solo los archivos de `dist/pages/` enumerados en `dist/pages-files.json` junto con `.nojekyll`. Incluye el icono, la portada, el juego, las quince pistas adicionales y la carpeta galeria con sus capturas. Ejecuta también `npm run test:all` y verifica el EXE con `--prueba`. La cabecera social está en `tools/portada.html` y usa la captura real de la fachada. Conserva los datos personales y las fuentes de la biblioteca fuera de la rama principal.

## Preparar la demo básica

Trabaja en una copia limpia. Con Node.js 24 y Chrome, ejecuta `npm ci`, `npm run check:privacy`, `npm run test:all` y `npm run build:web`. En Windows x64, genera además la demo con `npm run portable`. Comprueba el ZIP extraído y verifica que el HTML de la web sea idéntico al del paquete. Usa una etiqueta que coincida con la versión de package.json. Marca los candidatos como versiones preliminares.

## Web

El juego es estático y abre directamente en el navegador. GitHub Pages sirve `index.html` desde la raíz de la rama `gh-pages`. Al actualizar la demo, publica solo `dist/web/index.html` en esa rama. Los cambios de `main` no se despliegan automáticamente. En Vercel selecciona Other, comando `npm run build:web` y salida `dist/web`. Evita servir `dist/`, que contiene resultados de pruebas y otros artefactos.

Revisa primero [los avisos y permisos](../AVISOS.md). Los archivos de una web pública pueden descargarse. No uses archivos de compilaciones personales para publicar ni para crear capturas públicas.

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) · [Configuración de Vercel](https://vercel.com/docs/builds/configure-a-build)
