# Recursos y personalización

La base se compila solo con los archivos de este proyecto. Edita las fuentes y vuelve a ejecutar `npm run build`. Para personalizar el juego, conserva los datos fuera del repositorio y sigue la [guía de ediciones](EDICIONES.md).

| Qué cambiar | Dónde | Qué conservar |
| --- | --- | --- |
| Tapa y botones del álbum | [tapa.json](../content/tapa.json) | Las claves de la portada |
| Relato del paseo | [book.json](../content/book.json) | Las imágenes path, home, mei, meowl y room |
| Carta del regalo | [letter.json](../content/letter.json) | El título y el arreglo de líneas |
| Respuestas y personajes | [messages.json](../content/messages.json), [characters.json](../content/characters.json) | Identificadores y orden de los saludos |
| Nombre del disco | [vinyls.json](../content/vinyls.json) | El identificador song |
| Sonido del plato y los personajes | [audio.json](../src/config/audio.json) | Las claves song, mei y meowl |

## Imágenes y modelos

Las cinco fotografías del libro son capturas del juego en `assets/images/book/`. [El lector](../src/ui/lectura.js) registra sus claves. La cabaña utiliza sus paisajes de reserva. Las imágenes de `docs/media/` ilustran el README y el proceso de creación.

Los GLB de `assets/models/personajes/` aparecen en el juego. Los cinco de `assets/models/estudios/early-ps2/` alimentan el [visor](../tools/visor.cjs) con las texturas y medidas de `tools/models/`. El script de Blender `tools/revisar.py` sirve para preparar estos estudios.

### Actualizar las fotos al cambiar la escena

Ejecuta `npm run album:shots`. El navegador abre la escena de Navidad sin la colección personal, espera a los personajes y captura cuatro planos en formato 5:4 y una panorámica en 16:9. Revisa `dist/qa/album-navidad/` antes de sustituir las copias en `assets/images/book/`. Actualiza las huellas de los JPG aprobados en `tools/exportacion.json` y ejecuta `npm run test:all`. Las pruebas normales no sobrescriben las fotografías del libro.

## Sonido

En la compilación sin biblioteca local, el disco Viento entre abetos reproduce el ambiente de viento. Ambos saludos aprovechan el crepitar de la chimenea y su duración de 15 segundos. Las caricias comparten un efecto breve. El canal espacial del plato, los pasos y el fuego se mezclan por separado. Para añadir un MP3 a la base, revisa su contenido y registra su ruta y huella en [la selección de recursos](PRIVACIDAD.md) antes de compilar. Al sustituir una pista, comprobar su duración, el final del gesto y el paso por la puerta.

## Procedencia

La textura Wood049 procede de [ambientCG](https://ambientcg.com/view?id=Wood049) bajo [CC0](https://docs.ambientcg.com/license/). El registro de desarrollo atribuye los nuevos pasos y efectos del vinilo a Sound. La demo usa una caricia sintetizada. Si se configura la clave `pet` en el archivo externo de audio, las versiones locales usan ese efecto. Falta documentar los permisos de distribución de todos los efectos, modelos y texturas derivados. El inventario técnico no concede permisos de uso.
