# Arquitectura

El punto de entrada es [main.js](../src/main.js). Crea la escena, conecta los sistemas y dirige la presentación, el ciclo de fotogramas y los eventos de teclado y ratón. La generación de instancias conserva el orden y las semillas de la versión original. El código se divide por responsabilidades al trabajar en cada sistema.

| Carpeta de src | Responsabilidad |
|---|---|
| inicio | Portada, preparación del bosque y transición al paseo |
| core | Renderer WebGL, cámara y tamaño del lienzo |
| config | Parámetros de movimiento y resolución, manifiesto de audio |
| player | Desplazamiento, colisiones, altura y sincronía de los pasos |
| world | Terreno, recorrido, lago, iluminación y nieve en suspensión |
| casa | Estructura, carpintería, jardín, porche, nieve de contacto y leñero |
| objetos | Mobiliario, materiales, decoración, regalos y tocadiscos |
| visual | Penumbra sobre Pigmento y Matices F, atmósfera, sombras, rocas, vegetación, llama y vapor |
| personajes | Carga de GLB, materiales y animación de los saludos |
| interactions | Selección del objeto, puerta, acciones y transiciones de cámara |
| audio | Decodificación Web Audio, efectos, mezcla espacial y control del disco |
| ui | Mensajes, lectura, colección de vinilos y estilos |

## Flujo de una interacción

El jugador se mueve si el paseo está activo y no hay una vista de objeto. El gestor proyecta los candidatos cercanos y prioriza la puerta cuando hay impacto sobre su hoja. E activa la acción y R acaricia a un personaje. Las vistas conservan la posición y orientación de origen. El tocadiscos usa el tiempo del AudioContext, también al volver de pausa.

## Construcción

[build.cjs](../tools/build.cjs) combina el manifiesto de audio con el paquete de esbuild. Las importaciones JPG pasan a URL de datos, GLB a binario y CSS a texto. Los JSON se integran en la compilación. El HTML final se abre desde disco. La recarga automática solo se inyecta desde el servidor local.

[edicion.cjs](../tools/edicion.cjs) selecciona el destino. Solo los modos locales cargan el catálogo con [vinilos.cjs](../tools/vinilos.cjs). El modo local permite activar los cuadros. Solo el personal prepara las fotos del libro, vídeos y carta con [recuerdos.cjs](../tools/recuerdos.cjs). Cada ejecutable utiliza un perfil independiente.

El menú de src/ui/pausa.js usa un diálogo modal. La escena conserva su estado en memoria y se reanuda desde src/main.js. La versión de Windows se compila con tools/windows.cjs y windows/Invierno.cs. Usa el compilador de .NET Framework, el SDK WebView2 fijado por versión y suma SHA-256, y el HTML comprimido dentro del ejecutable. El host responde en memoria a una dirección virtual y bloquea la navegación externa. El perfil y la biblioteca de carga se guardan en %LOCALAPPDATA%\InviernoBase.

Invierno.exe --prueba usa un perfil de prueba y desactiva la red del navegador integrado para comprobar el inicio, la pausa y la reanudación. Deja el diagnóstico en %LOCALAPPDATA%\InviernoBase\prueba.txt. Invierno.exe --licencias muestra los avisos de terceros.

## Comprobación

Las pruebas del recorrido instrumentan main.js al compilar una copia temporal en dist/qa/qa.html. Si cambia el nombre de una variable de escena, revisa también tests/ y los dos revisores de experiments/. El contenido de docs/ es documental. Las capturas de prueba se regeneran en dist/qa/ sin alterar el libro.

## Entrada, idioma y reproducción en 1.1.0

Esc vuelve una vista atrás o pausa el paseo. En la pausa principal se requiere P o Continuar. La pérdida de captura se escucha en main.js. Un rechazo del navegador muestra un botón para recuperar la cámara con un gesto nuevo.

El selector de portada cambia `invierno.lang` y recarga el documento. El español es el idioma inicial. [El catálogo en inglés](../content/en.json) mantiene los mismos identificadores de fotos y el orden del álbum. Cada texto se elige antes de crear la vista.

[El gestor de discos](../src/audio/discos.js) prepara la pista seleccionada, comparte solicitudes en curso y descarta las más antiguas conservando hasta tres pistas adicionales decodificadas. El tocadiscos anticipa la siguiente al empezar la actual. La descarga puede cancelarse antes de colocar el disco. La versión web conserva hasta 16 MB de audio comprimido reciente y verifica el SHA-256. La galería funciona por separado en `galeria/` y usa solo las capturas del inventario.
