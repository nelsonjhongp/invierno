# Un juego, dos ediciones

La escena, los personajes, el lector, el sonido y la aplicación de Windows se mantienen aquí. Navidad usa el relato de `content/` y las tres ilustraciones generadas por el juego. La edición personal añade la dedicatoria, el álbum y los cuadros de una carpeta de datos externa. La biblioteca de audio puede usarse con cualquiera de las dos.

| Qué quieres abrir | Servidor | HTML | Windows |
| --- | --- | --- | --- |
| Navidad sin archivos externos | `npm run dev` | `npm run build` | `npm run windows` |
| Navidad con tu audio | `npm run dev:local` | `npm run build:local` | `npm run windows:local` |
| Edición personal con tu audio | `npm run dev:personal` | `npm run build:personal` | `npm run windows:personal` |

Los servidores escuchan en 127.0.0.1 y usan los puertos 5173, 5174 y 5175 respectivamente. Una recarga reinicia el paseo. Las salidas normales se escriben en `dist/`. Las otras dos quedan dentro de la carpeta externa, en `dist/local/` y `dist/personal/`. Ambos HTML se llaman `Invierno.html` y funcionan sin conexión.

## Llevar el juego en un USB

En Windows, `npm run portable` genera el ZIP de demostración en `dist/`. Los comandos `npm run portable:local` y `npm run portable:personal` guardan paquetes privados en la carpeta de datos externa. Extrae el ZIP antes de abrir el HTML o el EXE. Los archivos son autónomos y no necesitan Node.js en el equipo de destino. El EXE requiere WebView2 y .NET Framework 4.8. Guarda el perfil y las preferencias en el equipo.

## Configurar la biblioteca

La carpeta externa predeterminada es `../invierno-private/`. Se puede indicar otra mediante `INVIERNO_DATOS`. En esa carpeta crea `audio.json` con rutas relativas y los datos de la pista inicial. Ejemplo con nombres ficticios

```json
{
  "song": "audio/disco.mp3",
  "mei": "audio/saludo-a.mp3",
  "meowl": "audio/saludo-b.mp3",
  "record": {"artist": "Invierno", "album": "Nieve", "title": "Porche"}
}
```

En `content/seleccion-vinilos.json` guarda una lista de discos como `[["Invierno", "Nieve", ["Porche"]]]`. La primera pista del primer disco debe coincidir con `record`. Usa grabaciones propias o autorizadas. Para preparar una biblioteca nueva, instala FFmpeg y ffprobe, indica la carpeta de MP3 con la variable `INVIERNO_MUSICA` y ejecuta `npm run vinilos`. También se admite un `biblioteca.json` externo con la clave `library`.

El preparador consulta los metadatos, copia las pistas seleccionadas y genera `var/vinilos/inventario.json` e `index.html`. Revisa el índice y recompila. Si ya tienes inventario no hace falta volver a prepararlo.

## Configurar la edición personal

En la misma carpeta externa, `personal.json` define `title`, `icon` y `pictures`. Los tres nombres de imagen corresponden al marco izquierdo, al derecho y al hogar. Para conservar esos tres cuadros también en Navidad con música local, añade `"localPictures": true` al mismo archivo. Si omites la opción se usan los paisajes del juego. El álbum y la carta personales siguen reservados a la edición personal. El icono reside en `assets/private/` y los cuadros en `assets/private/cuadros/`.

El documento `content/private/lectura.json` reúne las claves de fotos, los pliegos y la carta. El lector carga archivos de `assets/private/` por clave. Usa JPG o PNG para fotos. Las claves de `frames` extraen un fotograma de un MP4 en el segundo 1,5 mediante FFmpeg. Las de `clips` también incluyen el vídeo. Los estilos específicos se guardan en `content/private/album.css`.

## Comprobar una versión

- Desde el proyecto, `npm run test:all` comprueba la edición que se puede construir sin datos externos.
- Con los datos locales disponibles, `npm run test:editions` recompila las tres salidas y contrasta los audios, el orden de pistas, los cuadros y el álbum. Este comando solo debe ejecutarse en el equipo privado.
- `npm run check:privacy` y `npm run export:source` utilizan una selección explícita de fuentes. Lee [Privacidad y distribución](PRIVACIDAD.md) antes de compartirla.

## Versiones

Una versión identifica el código común. La entrega estable se identifica con `v1.1.0`. Los candidatos anteriores conservan sus etiquetas con sufijo `-rc`. Aumenta el último número para correcciones, el segundo para nuevas funciones compatibles y el primero para cambios incompatibles. Mantén sincronizados `package.json`, el archivo de bloqueo y el historial de cambios.

Para reproducir una entrega personal, guarda en privado el contenido externo junto a la versión del código y la huella de la compilación. Nunca uses una rama pública para guardar esos datos. La publicación inicial debe partir de una exportación revisada en un repositorio nuevo.
