# Rendimiento

Tras compilar, ejecutar `node experiments/geometria/medir.cjs` para comparar el mismo fotograma con y sin descarte en once vistas de la base F. El informe local `dist/qa/geometria.json` contiene triángulos enviados, llamadas base, píxeles RGB distintos y diferencia máxima por canal. La prueba comprueba que bajen los triángulos y que la diferencia por canal no supere tres niveles sobre 255.

[visibility.js](../src/world/visibility.js) conserva las matrices originales de las copas. Antes de dibujar, compacta las visibles según sus cajas en coordenadas de mundo. El suelo y la nieve se dividen en sectores de 24 × 24 celdas. Solo cambian los índices enviados al variar los sectores visibles. Se mantienen las normales y las alturas originales. Si la cámara y su proyección no cambian, se reutiliza la selección anterior.

`npm run benchmark` compila el HTML, abre Chrome sin conexión en una ventana de 960 × 540 y registra intervalos de requestAnimationFrame en la vista inicial. Descarta diez intervalos y calcula mediana y percentil 95 de los cuarenta siguientes. El resultado local queda en dist/qa/benchmark.json.

Esta prueba usa Chrome sin interfaz con soporte de renderizado por software. No representa los FPS de una partida con GPU ni mide el recorrido completo. Para comparar versiones, conserva navegador, resolución, variante visual, cámara y equipo. Registra por separado los tiempos de carga y los intervalos al caminar, abrir la puerta y alternar las luces.

La comprobación de sonido se puede repetir con `npm test` seguido de `node tests/audio.cjs`. El archivo de escucha queda en dist/qa/review.webm y permite escuchar la transición de exterior a interior.

## Recursos del paseo

La compilación usa sharp en tools/optimizar.cjs. Para las texturas de los peluches solo admite WebP sin pérdida si se conserva el búfer RGBA completo. Mantiene la geometría. El manifiesto de audio se integra en el HTML.

El disco se decodifica pista por pista al seleccionarlo. Se conservan los búferes del disco anterior hasta tener listo el nuevo. En pausa se suspende el contexto y se omiten las pasadas de renderizado salvo al redimensionar. El ajuste de resolución modifica únicamente el lienzo 3D y mantiene el perfil original al 100 %.

## Carga de Navidad en Pages

La portada cuenta bytes descomprimidos hasta el 80 %. El resto indica hitos de preparación de la escena, materiales y vistas previas. El botón se habilita al finalizar. Las descargas se validan con SHA-256. Un fallo permite reintentar sin reutilizar la respuesta de caché.

La pista inicial y los efectos se mantienen integrados. Tras comenzar se anticipa una pista de baja prioridad salvo si el navegador solicita ahorrar datos. Tras 350 ms sobre una selección se anticipa esa pista. Confirmar requiere únicamente la pista elegida. Al reproducirla se prepara la siguiente. La primera espera del disco de cuatro pistas puede bajar de 18,09 a 4,09 MB para su primera canción. La latencia real depende de la red y la caché. Los nombres incluyen una huella del contenido y el navegador gestiona la caché. El HTML y Windows se mantienen autónomos.

## Evaluación de Opus

Se convirtieron en memoria las quince pistas diferidas con FFmpeg y libopus. MP3 a 128 kbps ocupó 63,59 MB, Opus a 96 kbps 48,83 MB y Opus a 128 kbps 65,14 MB. Se midió tamaño, sin prueba auditiva ciega. La distribución conserva los bytes MP3 originales para evitar una segunda codificación con pérdida. Estas pistas no forman parte de la descarga inicial.
