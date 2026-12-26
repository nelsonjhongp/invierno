# Cómo se hizo Invierno

[Explorar la galería interactiva](https://nelsonjhongp.github.io/invierno/galeria/) · [Volver al juego](https://nelsonjhongp.github.io/invierno/)

## Una carta al final del paseo

Invierno empezó con una pregunta. ¿Cómo sería entrar en una postal de Navidad y encontrar una carta bajo el árbol? La respuesta fue construir primero el camino. La ventana encendida, la música y el calor de la sala debían bastar para invitar a entrar. El álbum y el regalo se pueden abrir en cualquier orden.

## Del sendero a la chimenea

El recorrido se diseñó alrededor de dos puntos de referencia. Desde el bosque, la valla describe la curva hacia la casa. Al abrir la puerta, el fuego orienta al jugador dentro de la sala. El inicio sigue un copo entre los abetos y entrega el control sin cambiar de escenario.

Las pruebas de arquitectura compararon proporciones, espesor de paredes, carpintería y paletas. Se conservaron la madera verde Abeto y la opción B de los sillones. Sus dos marcos pequeños dejan espacio para la lámpara y la manta. El [comparador del porche](../experiments/porche/README.md) y el [del rincón](../experiments/rincon/README.md) permiten repetir la inspección en Chrome.

## De la silueta a la expresión

| [Mei Mei](MEI-MEI.md) | [Meowl](MEOWL.md) |
| --- | --- |
| ![Cachorra sobre la butaca](media/Mei.jpg) | ![Gato búho sobre la mesa](media/Meowl.jpg) |

En Blender se revisaron el apoyo, la silueta y la mirada desde varios ángulos. Los materiales de arcilla permitieron comprobar qué detalles sobrevivían sin textura. Tras exportar a GLB se probaron la escala y la pose en la escena real. El contacto con la butaca y el plato se comprueba en [las pruebas de la casa](../tests/casa.cjs).

### Mei Mei y la pata levantada

El primer reto fue que se reconociera a la cachorra de leopardo desde la puerta. En Blender se ajustaron el hocico, la forma de sentarse y el arco de la cola. Los dedos se colocaron antes de unir los volúmenes en una malla continua mediante vóxeles. Al suavizar y reducir la malla, se revisó la silueta desde varios lados.

| Superficie sin textura | Hocico y almohadillas con textura |
| --- | --- |
| ![Cuatro ensayos con material de arcilla](media/mei-arcilla.jpg) | ![Comparación de detalles de Mei Mei](media/mei-detalle.jpg) |

Cada fila corresponde a una prueba del mismo visor. De arriba abajo se comparan la primera versión, el detalle pintado, el relieve añadido a la malla y el acabado final con oclusión ambiental. Las orejas y la palma tenían que leerse a distancia. La nariz ganó relieve desplazando vértices, mientras que la línea de la boca se mantuvo pintada. La última prueba oscureció suavemente los huecos entre el brazo y el pecho. La sombra sobre el asiento se resolvió en la escena.

### Meowl y el equilibrio sobre la mesa

Las vistas de referencia guiaron las proporciones del pecho, las alas y la cola. Un script de Python para Blender unió el cuerpo, las orejas y las patas en una superficie continua. Se ajustaron ambas patas al mismo plano. Se comprobó que las alas y la cola no apoyaran en la mesa.

![Volumen de Meowl antes de aplicar el color](media/meowl-arcilla.jpg)
![Proyección de color sobre cuerpo, alas y cola](media/meowl-color.jpg)

Las coordenadas UV indican qué parte de la imagen recibe cada punto de la superficie. En las orejas hubo que ajustar la zona de muestreo para evitar que apareciera el fondo de la referencia. Los reflejos de los ojos están pintados y los bigotes tienen geometría.

![Comparación histórica de las orejas desde tres ángulos](media/meowl-orejas.jpg)

La segunda fila muestra las orejas cortas. Se eligieron después de comparar ambos contornos desde el mismo punto. Las imágenes de esta sección son capturas históricas de modelos 3D en un visor de Three.js, no ilustraciones conceptuales.

### De Blender al juego

| Modelo GLB integrado | Mallas | Triángulos | Escala en la escena |
| --- | ---: | ---: | ---: |
| [Mei Mei](../assets/models/personajes/MeiMei.glb) | 8 | 26 739 | 0,64 |
| [Meowl](../assets/models/personajes/Meowl.glb) | 6 | 35 096 | 0,65 |

[La carga de los modelos](../src/personajes/modelos.js) y [la animación](../src/personajes/animaciones.js) se resuelven por separado. El reloj de audio marca el inicio y el final de cada saludo. Para Meowl, el shader inclina la cabeza gradualmente a partir del cuello y eleva las patas por turnos. Las alas giran alrededor de sus propios puntos de apoyo.

El repositorio incluye los GLB que carga el juego, el código de animación y estas comparaciones. Los archivos de trabajo de Blender y las variantes descartadas se conservan en el archivo de desarrollo.

## Una imagen de principios de los 2000

Matices fijó la base del sendero y las pisadas. Diciembre aportó la luz, Pigmento el tratamiento de superficie y Penumbra el acabado final. El [shader de salida](../src/visual/penumbra.js) calcula el brillo por píxel y suaviza los saltos entre niveles en las sombras. Las luces intensas conservan más del color inicial.

Para comparar una variante se fija la cámara, se mantiene el resto de la escena y se observa el mismo detalle con y sin la intervención. Las imágenes de esta página son capturas reales. Las referencias conceptuales y las alternativas descartadas se conservan en el archivo de desarrollo.

## Una puerta que también se oye

Las pisadas combinan seis tomas de nieve y ocho de madera. La mezcla responde a la posición, el giro y la apertura de la puerta. El tocadiscos usa el reloj de Web Audio para mantener el brazo y la reproducción sincronizados. La prueba de escucha recorre el umbral y pausa el disco junto al plato.

## Una hoja que se puede tocar

El lector prepara fuera de pantalla el pliego vecino. Divide la hoja en franjas para curvarla durante el arrastre y conserva el índice al cerrar la vista. La tapa se dibuja en un lienzo que también sirve de textura para el libro 3D.

## Entrega y comprobación

esbuild reúne módulos, estilos y recursos. Sharp compara los píxeles de las texturas de los personajes antes de aceptar su conversión sin pérdida. El HTML abre desde disco. En Windows, una aplicación C# aloja ese mismo HTML comprimido en WebView2. Playwright ejecuta Chrome sin conexión para comprobar escenas, controles e interacciones.
